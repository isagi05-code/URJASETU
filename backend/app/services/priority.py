from typing import Dict, List, Any


def calculate_feeder_priority(
    feeder: Dict[str, Any],
    burden_summary: Dict[str, Dict[str, Any]],
    max_burden_minutes: float,
    criticality_weight: float = 0.50,
    fairness_weight: float = 0.30,
    essential_weight: float = 0.20,
) -> Dict[str, float]:
    """Calculates normalized criticality, fairness, and priority score for a feeder.

    Priority_i = w_c * C_i + w_f * F_i + w_e * E_i
    Where:
      - C_i is base criticality (0.0 to 1.0)
      - F_i is normalized historical outage burden (0.0 to 1.0)
        Feeders that suffered more outages have higher F_i, protecting them from repeat shedding.
      - E_i is essential demand ratio (min_supply_mw / demand_mw)
    """
    c_i = float(feeder.get("criticality", 0.5))

    feeder_id = feeder["feeder_id"]
    burden = burden_summary.get(feeder_id, {"total_minutes": 0, "count": 0})
    total_minutes = burden.get("total_minutes", 0)

    # Normalize historical burden: higher past outage = higher priority for power now
    if max_burden_minutes > 0:
        f_i = min(1.0, total_minutes / max_burden_minutes)
    else:
        f_i = 0.0

    demand_mw = max(0.01, float(feeder.get("demand_mw", 1.0)))
    min_supply_mw = float(feeder.get("min_supply_mw", 0.0))
    e_i = min(1.0, min_supply_mw / demand_mw)

    # Composite priority score
    score = (criticality_weight * c_i) + (fairness_weight * f_i) + (essential_weight * e_i)

    return {
        "criticality_score": round(c_i, 4),
        "fairness_score": round(f_i, 4),
        "essential_score": round(e_i, 4),
        "priority_score": round(score, 4),
        "historical_minutes": total_minutes,
        "historical_count": burden.get("count", 0),
    }
