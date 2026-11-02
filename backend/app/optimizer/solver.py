import uuid
import time
from typing import List, Dict, Any, Tuple
import numpy as np
from scipy.optimize import linprog

from .objective import build_objective_weights
from .constraints import build_bounds_and_constraints
from ..services.fairness import evaluate_fairness_metrics


def solve_optimal_allocation(
    feeders: List[Dict[str, Any]],
    available_supply_mw: float,
    criticality_weight: float = 0.50,
    fairness_weight: float = 0.30,
    essential_weight: float = 0.20,
    strict_critical_protection: bool = True,
) -> Dict[str, Any]:
    """Runs high-performance mathematical optimization (HiGHS) to allocate power

    fairly and protect critical rural infrastructure.
    """
    start_time = time.time()
    n = len(feeders)
    total_demand = sum(float(f["demand_mw"]) for f in feeders)
    shortage_mw = max(0.0, total_demand - available_supply_mw)

    # 1. Weights for maximization (linprog minimizes, so c = -weights)
    weights = build_objective_weights(feeders)
    c = -np.array(weights, dtype=float)

    # 2. Constraints and bounds
    bounds, A_ub, b_ub, warnings = build_bounds_and_constraints(
        feeders, available_supply_mw, strict_critical_protection
    )

    # 3. Solve using HiGHS
    res = linprog(c=c, A_ub=A_ub, b_ub=b_ub, bounds=bounds, method="highs")

    allocations = []
    critical_protected = 0
    critical_at_risk = 0

    if not res.success:
        # Fallback proportional allocation if constraint solver fails
        warnings.append(f"Solver status: {res.message}. Applied emergency proportional fall-back.")
        ratio = min(1.0, available_supply_mw / total_demand) if total_demand > 0 else 0.0
        allocated_powers = [float(f["demand_mw"]) * ratio for f in feeders]
    else:
        allocated_powers = [max(0.0, float(val)) for val in res.x]

    # Post-process allocations with explainability
    for i, f in enumerate(feeders):
        req = float(f["demand_mw"])
        alloc = min(req, round(allocated_powers[i], 3))
        curtailed = round(req - alloc, 3)
        min_sup = float(f.get("min_supply_mw", 0.0))
        is_crit = bool(f.get("is_critical", False))
        p_score = f.get("priority_score", 0.5)
        f_score = f.get("fairness_score", 0.0)

        is_shed = alloc <= 0.05

        # Decision reasoning
        if is_crit:
            if alloc >= min_sup:
                critical_protected += 1
                if alloc >= req:
                    reason = f"Protected: Essential {f['feeder_type']} fully powered (Priority: {p_score:.2f})."
                else:
                    reason = f"Essential service protected with minimum required power of {min_sup:.2f} MW."
            else:
                critical_at_risk += 1
                reason = f"WARNING: Severe shortage prevents meeting minimum supply ({min_sup:.2f} MW)."
        elif is_shed:
            if f_score < 0.3:
                reason = f"Shed to protect critical loads. Feeder had low historical outage burden ({f.get('historical_minutes', 0)} mins)."
            else:
                reason = "Shed due to extreme overall system deficit."
        elif curtailed > 0:
            reason = f"Partially supplied ({alloc:.2f}/{req:.2f} MW) balancing regional rural equity."
        else:
            reason = f"Fully supplied at requested {req:.2f} MW (Score: {p_score:.2f})."

        allocations.append({
            "feeder_id": f["feeder_id"],
            "feeder_code": f["feeder_code"],
            "feeder_name": f["name"],
            "village_name": f.get("village_name", ""),
            "feeder_type": f["feeder_type"],
            "is_critical": is_crit,
            "requested_mw": req,
            "allocated_mw": alloc,
            "curtailed_mw": curtailed,
            "min_supply_mw": min_sup,
            "is_shed": is_shed,
            "priority_score": p_score,
            "fairness_penalty": round(f_score, 4),
            "decision_reason": reason,
        })

    # Fairness analysis
    fairness_metrics = evaluate_fairness_metrics(allocations)
    total_allocated = sum(a["allocated_mw"] for a in allocations)
    unserved_mw = max(0.0, total_demand - total_allocated)
    elapsed_ms = round((time.time() - start_time) * 1000, 2)

    return {
        "result_id": f"OPT_{uuid.uuid4().hex[:8].upper()}",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "available_supply_mw": round(available_supply_mw, 2),
        "total_demand_mw": round(total_demand, 2),
        "shortage_mw": round(shortage_mw, 2),
        "unserved_mw": round(unserved_mw, 2),
        "total_allocated_mw": round(total_allocated, 2),
        "fairness_index": fairness_metrics["fairness_index"],
        "gini_inequity": fairness_metrics["gini_inequity"],
        "burden_std_dev": fairness_metrics["burden_std_dev"],
        "village_breakdown": fairness_metrics["village_breakdown"],
        "critical_protected_count": critical_protected,
        "critical_at_risk_count": critical_at_risk,
        "approval_status": "PENDING",
        "algorithm_used": "SCIPY_HIGHS_MILP",
        "solve_time_ms": elapsed_ms,
        "allocations": allocations,
        "infeasible_warning": " | ".join(warnings) if warnings else None,
    }


def solve_rotational_baseline(
    feeders: List[Dict[str, Any]],
    available_supply_mw: float,
) -> Dict[str, Any]:
    """Simulates standard status-quo Fixed Rotational Load Shedding for comparison.

    Disconnects feeders in static round-robin sequential order until supply >= demand,
    disregarding critical facility guarantees or historical burden!
    """
    start_time = time.time()
    total_demand = sum(float(f["demand_mw"]) for f in feeders)
    shortage_mw = max(0.0, total_demand - available_supply_mw)

    current_supply = available_supply_mw
    allocations = []
    critical_protected = 0
    critical_at_risk = 0

    for f in feeders:
        req = float(f["demand_mw"])
        is_crit = bool(f.get("is_critical", False))
        min_sup = float(f.get("min_supply_mw", 0.0))

        if current_supply >= req:
            alloc = req
            current_supply -= req
            curtailed = 0.0
            is_shed = False
            reason = "Supplied under standard rotation order."
            if is_crit:
                critical_protected += 1
        elif current_supply > 0.1:
            alloc = round(current_supply, 3)
            current_supply = 0.0
            curtailed = round(req - alloc, 3)
            is_shed = False
            reason = "Curtailed at cutoff boundary of rotational group."
            if is_crit:
                if alloc >= min_sup:
                    critical_protected += 1
                else:
                    critical_at_risk += 1
        else:
            alloc = 0.0
            curtailed = req
            is_shed = True
            reason = "Shed by fixed rotational schedule (blind to hospital/water criticality)."
            if is_crit:
                critical_at_risk += 1

        allocations.append({
            "feeder_id": f["feeder_id"],
            "feeder_code": f["feeder_code"],
            "feeder_name": f["name"],
            "village_name": f.get("village_name", ""),
            "feeder_type": f["feeder_type"],
            "is_critical": is_crit,
            "requested_mw": req,
            "allocated_mw": alloc,
            "curtailed_mw": curtailed,
            "min_supply_mw": min_sup,
            "is_shed": is_shed,
            "priority_score": 0.0,
            "fairness_penalty": 0.0,
            "decision_reason": reason,
        })

    fairness_metrics = evaluate_fairness_metrics(allocations)
    total_allocated = sum(a["allocated_mw"] for a in allocations)
    unserved_mw = max(0.0, total_demand - total_allocated)
    elapsed_ms = round((time.time() - start_time) * 1000, 2)

    return {
        "result_id": f"ROT_{uuid.uuid4().hex[:8].upper()}",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "available_supply_mw": round(available_supply_mw, 2),
        "total_demand_mw": round(total_demand, 2),
        "shortage_mw": round(shortage_mw, 2),
        "unserved_mw": round(unserved_mw, 2),
        "total_allocated_mw": round(total_allocated, 2),
        "fairness_index": fairness_metrics["fairness_index"],
        "gini_inequity": fairness_metrics["gini_inequity"],
        "burden_std_dev": fairness_metrics["burden_std_dev"],
        "village_breakdown": fairness_metrics["village_breakdown"],
        "critical_protected_count": critical_protected,
        "critical_at_risk_count": critical_at_risk,
        "approval_status": "BASELINE_BENCHMARK",
        "algorithm_used": "ROTATIONAL_FIXED_BASELINE",
        "solve_time_ms": elapsed_ms,
        "allocations": allocations,
        "infeasible_warning": "Fixed rotational baseline does not respect essential infrastructure priority." if critical_at_risk > 0 else None,
    }
