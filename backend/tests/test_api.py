import sys
from pathlib import Path
from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_list_feeders():
    response = client.get("/api/feeders")
    assert response.status_code == 200
    feeders = response.json()
    assert isinstance(feeders, list)
    assert len(feeders) > 0
    assert "priority_score" in feeders[0]


def test_supply_summary():
    response = client.get("/api/supply/summary")
    assert response.status_code == 200
    data = response.json()
    assert "available_supply_mw" in data
    assert "total_demand_mw" in data
    assert "shortage_mw" in data


def test_run_optimization():
    payload = {
        "available_supply_mw": 14.0,
        "criticality_weight": 0.5,
        "fairness_weight": 0.3,
        "essential_demand_weight": 0.2,
        "strict_critical_protection": True,
        "algorithm": "OR_TOOLS_MILP",
    }
    response = client.post("/api/optimization/run", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "allocations" in data
    assert len(data["allocations"]) > 0
    assert data["critical_protected_count"] >= 1
    assert "gini_inequity" in data


def test_compare_optimization():
    payload = {
        "available_supply_mw": 15.0,
        "criticality_weight": 0.5,
        "fairness_weight": 0.3,
        "essential_demand_weight": 0.2,
        "strict_critical_protection": True,
    }
    response = client.post("/api/optimization/compare", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "optimized" in data
    assert "baseline" in data
    assert "comparison_summary" in data


def test_outage_history():
    response = client.get("/api/history/outages?limit=10")
    assert response.status_code == 200
    outages = response.json()
    assert isinstance(outages, list)
