from typing import List, Dict, Tuple, Any
import numpy as np


def build_bounds_and_constraints(
    feeders: List[Dict[str, Any]],
    available_supply_mw: float,
    strict_critical_protection: bool = True,
) -> Tuple[List[Tuple[float, float]], Any, Any, List[str]]:
    """Builds bounds and linear constraints for the power allocation optimization.

    Variables: P_i for i in 1..n (Power allocated in MW to each feeder)

    Constraints:
      1. Bounds: 0 <= P_i <= D_i
      2. If strict_critical_protection is enabled and supply permits:
         min_supply_mw_i <= P_i <= D_i for critical feeders
      3. Total supply capacity:
         sum(P_i) <= available_supply_mw
    """
    n = len(feeders)
    bounds = []
    warnings = []

    # Check total essential demand required
    total_min_essential = sum(float(f.get("min_supply_mw", 0.0)) for f in feeders if f.get("is_critical"))

    critical_feasible = available_supply_mw >= total_min_essential

    if not critical_feasible:
        warnings.append(
            f"CRITICAL DEFICIT: Available supply ({available_supply_mw:.2f} MW) is less than the minimum essential "
            f"demand ({total_min_essential:.2f} MW). Critical minimum guarantees relaxed to avoid complete grid collapse."
        )

    for f in feeders:
        d_i = float(f.get("demand_mw", 1.0))
        min_i = float(f.get("min_supply_mw", 0.0)) if f.get("is_critical") else 0.0

        if strict_critical_protection and critical_feasible and min_i > 0:
            lb = min_i
        else:
            lb = 0.0

        # Upper bound cannot exceed demand
        ub = d_i
        bounds.append((lb, ub))

    # Total supply constraint: 1 * P_0 + 1 * P_1 + ... + 1 * P_{n-1} <= available_supply_mw
    A_ub = [np.ones(n)]
    b_ub = [available_supply_mw]

    return bounds, A_ub, b_ub, warnings
