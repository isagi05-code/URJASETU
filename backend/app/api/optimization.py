from fastapi import APIRouter, HTTPException
from typing import Dict, Any, Optional
from ..database.repositories import (
    FeederRepository,
    SupplyRepository,
    OutageRepository,
    AllocationRepository,
    AuditRepository,
)
from ..schemas.allocation import (
    OptimizationRequest,
    OptimizationResultResponse,
    ApprovalRequest,
    OverrideRequest,
)
from ..services.priority import calculate_feeder_priority
from ..optimizer.solver import solve_optimal_allocation, solve_rotational_baseline

router = APIRouter(prefix="/api", tags=["optimization"])


def get_prepared_feeders(criticality_w: float, fairness_w: float, essential_w: float):
    feeders = FeederRepository.get_all()
    burden_summary = OutageRepository.get_feeder_burden_summary()
    max_minutes = max([b["total_minutes"] for b in burden_summary.values()], default=1)

    prepared = []
    for f in feeders:
        f_dict = dict(f)
        scores = calculate_feeder_priority(
            f_dict, burden_summary, max_minutes,
            criticality_weight=criticality_w,
            fairness_weight=fairness_w,
            essential_weight=essential_w,
        )
        f_dict.update(scores)
        prepared.append(f_dict)
    return prepared


@router.post("/optimization/run")
def run_optimization(payload: OptimizationRequest):
    supply_reading = SupplyRepository.get_latest()
    supply_mw = payload.available_supply_mw if payload.available_supply_mw is not None else float(supply_reading["available_supply_mw"])

    feeders = get_prepared_feeders(
        payload.criticality_weight,
        payload.fairness_weight,
        payload.essential_demand_weight,
    )

    if payload.algorithm == "ROTATIONAL_BASELINE":
        result = solve_rotational_baseline(feeders, supply_mw)
    else:
        result = solve_optimal_allocation(
            feeders,
            supply_mw,
            criticality_weight=payload.criticality_weight,
            fairness_weight=payload.fairness_weight,
            essential_weight=payload.essential_demand_weight,
            strict_critical_protection=payload.strict_critical_protection,
        )

    # Persist run in database
    AllocationRepository.save_run(
        result_id=result["result_id"],
        available_supply_mw=result["available_supply_mw"],
        total_demand_mw=result["total_demand_mw"],
        shortage_mw=result["shortage_mw"],
        unserved_mw=result["unserved_mw"],
        fairness_index=result["fairness_index"],
        critical_protected_count=result["critical_protected_count"],
        critical_at_risk_count=result["critical_at_risk_count"],
        algorithm_used=result["algorithm_used"],
        feeder_allocations=result["allocations"],
        operator_notes=result.get("infeasible_warning") or "",
    )

    return result


@router.post("/optimization/compare")
def compare_optimization_with_baseline(payload: OptimizationRequest):
    """Executes both the Fair Priority Optimizer and the Fixed Rotational Baseline

    under the exact same supply and demand conditions, providing a direct side-by-side
    comparison of critical protection, unserved energy, and equity.
    """
    supply_reading = SupplyRepository.get_latest()
    supply_mw = payload.available_supply_mw if payload.available_supply_mw is not None else float(supply_reading["available_supply_mw"])

    feeders = get_prepared_feeders(
        payload.criticality_weight,
        payload.fairness_weight,
        payload.essential_demand_weight,
    )

    # 1. Run Fair Optimizer
    optimized = solve_optimal_allocation(
        feeders,
        supply_mw,
        criticality_weight=payload.criticality_weight,
        fairness_weight=payload.fairness_weight,
        essential_weight=payload.essential_demand_weight,
        strict_critical_protection=payload.strict_critical_protection,
    )

    # 2. Run Rotational Baseline
    baseline = solve_rotational_baseline(feeders, supply_mw)

    # 3. Compute relative improvements
    critical_improvement = optimized["critical_protected_count"] - baseline["critical_protected_count"]
    fairness_improvement = round(optimized["fairness_index"] - baseline["fairness_index"], 4)
    gini_reduction = round(baseline["gini_inequity"] - optimized["gini_inequity"], 4)

    return {
        "supply_mw": supply_mw,
        "total_demand_mw": optimized["total_demand_mw"],
        "shortage_mw": optimized["shortage_mw"],
        "optimized": optimized,
        "baseline": baseline,
        "comparison_summary": {
            "critical_facilities_saved": max(0, critical_improvement),
            "fairness_index_boost": fairness_improvement,
            "inequity_gini_reduction": gini_reduction,
            "optimized_time_ms": optimized["solve_time_ms"],
            "conclusion": (
                f"The optimizer protected {optimized['critical_protected_count']}/{optimized['critical_protected_count'] + optimized['critical_at_risk_count']} "
                f"critical facilities (vs {baseline['critical_protected_count']} in baseline) while reducing regional burden inequality."
            )
        }
    }


@router.get("/optimization/{result_id}")
def get_optimization_result(result_id: str):
    res = AllocationRepository.get_by_id(result_id)
    if not res:
        raise HTTPException(status_code=404, detail="Optimization result not found")
    return res


@router.post("/allocations/{result_id}/approve")
def approve_allocation(result_id: str, payload: ApprovalRequest):
    success = AllocationRepository.update_status(
        result_id=result_id,
        status="APPROVED",
        operator_name=payload.operator_name,
        notes=payload.notes or "Schedule approved for execution.",
    )
    if not success:
        raise HTTPException(status_code=404, detail="Allocation not found")
    return {"result_id": result_id, "status": "APPROVED", "operator": payload.operator_name}


@router.post("/allocations/{result_id}/override")
def override_allocation(result_id: str, payload: OverrideRequest):
    note = f"Operator override on feeder {payload.feeder_id}: set to {payload.override_mw:.2f} MW. Reason: {payload.reason}"
    success = AllocationRepository.update_status(
        result_id=result_id,
        status="OVERRIDDEN",
        operator_name=payload.operator_name,
        notes=note,
    )
    if not success:
        raise HTTPException(status_code=404, detail="Allocation not found")
    return {"result_id": result_id, "status": "OVERRIDDEN", "override": payload.dict()}
