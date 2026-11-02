from typing import List, Dict, Any


def build_objective_weights(
    feeders: List[Dict[str, Any]],
    lambda_fairness: float = 0.45,
) -> List[float]:
    """Builds the linear objective coefficients for maximization.

    Max sum( w_i * P_i )
    Where w_i incorporates composite priority score and historical burden weighting.
    """
    weights = []
    for f in feeders:
        p_score = f.get("priority_score", 0.5)
        # Higher score yields higher incentive to allocate power
        weight = p_score + (lambda_fairness * f.get("fairness_score", 0.0))
        weights.append(weight)
    return weights
