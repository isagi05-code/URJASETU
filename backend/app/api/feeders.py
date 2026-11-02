from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from ..database.repositories import FeederRepository, VillageRepository, OutageRepository
from ..services.priority import calculate_feeder_priority

router = APIRouter(prefix="/api", tags=["feeders"])


@router.get("/feeders", response_model=List[Dict[str, Any]])
def list_feeders():
    feeders = FeederRepository.get_all()
    burden_summary = OutageRepository.get_feeder_burden_summary()
    max_minutes = max([b["total_minutes"] for b in burden_summary.values()], default=1)

    enhanced_feeders = []
    for f in feeders:
        f_dict = dict(f)
        scores = calculate_feeder_priority(f_dict, burden_summary, max_minutes)
        f_dict.update(scores)
        enhanced_feeders.append(f_dict)

    return enhanced_feeders


@router.get("/villages")
def list_villages():
    return VillageRepository.get_all()


@router.patch("/feeders/{feeder_id}/status")
def update_feeder_status(feeder_id: str, status: str):
    valid_statuses = ["ONLINE", "SHED", "PARTIAL"]
    if status.upper() not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Choose from {valid_statuses}")
    success = FeederRepository.update_status(feeder_id, status.upper())
    if not success:
        raise HTTPException(status_code=404, detail="Feeder not found")
    return {"feeder_id": feeder_id, "status": status.upper(), "message": "Status updated successfully"}
