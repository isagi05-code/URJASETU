from typing import List, Optional
from pydantic import BaseModel, Field


class SupplyReadingCreate(BaseModel):
    available_supply_mw: float = Field(ge=0.0, description="Available power generation in MW")
    total_demand_mw: Optional[float] = Field(default=None, description="Optional override of total demand")
    drought_index: float = Field(default=0.0, ge=0.0, le=1.0)
    grid_frequency_hz: float = Field(default=50.0, ge=45.0, le=55.0)


class SupplySummaryResponse(BaseModel):
    available_supply_mw: float
    total_demand_mw: float
    shortage_mw: float
    drought_index: float
    grid_frequency_hz: float
    timestamp: str
    status: str  # NORMAL, MODERATE_SHORTAGE, SEVERE_SHORTAGE, CRITICAL_DEFICIT


class FeederAllocationItem(BaseModel):
    feeder_id: str
    feeder_code: str
    feeder_name: str
    village_name: str
    feeder_type: str
    is_critical: bool
    requested_mw: float
    allocated_mw: float
    curtailed_mw: float
    min_supply_mw: float
    is_shed: bool
    priority_score: float
    fairness_penalty: float
    decision_reason: str


class OptimizationRequest(BaseModel):
    available_supply_mw: Optional[float] = None
    criticality_weight: float = Field(default=0.50, ge=0.0, le=1.0)
    fairness_weight: float = Field(default=0.30, ge=0.0, le=1.0)
    essential_demand_weight: float = Field(default=0.20, ge=0.0, le=1.0)
    strict_critical_protection: bool = True
    algorithm: str = Field(default="SCIPY_HIGHS", description="SCIPY_HIGHS or ROTATIONAL_BASELINE")


class OptimizationResultResponse(BaseModel):
    result_id: str
    timestamp: str
    available_supply_mw: float
    total_demand_mw: float
    shortage_mw: float
    unserved_mw: float
    fairness_index: float
    critical_protected_count: int
    critical_at_risk_count: int
    approval_status: str
    algorithm_used: str
    operator_notes: Optional[str] = ""
    allocations: List[FeederAllocationItem]
    infeasible_warning: Optional[str] = None


class ApprovalRequest(BaseModel):
    operator_name: str = Field(default="Grid Operator")
    notes: Optional[str] = ""


class OverrideRequest(BaseModel):
    operator_name: str = Field(default="Chief Dispatcher")
    feeder_id: str
    override_mw: float = Field(ge=0.0)
    reason: str = Field(..., min_length=3)


class ScenarioRequest(BaseModel):
    scenario_type: str = Field(..., pattern="^(NORMAL|MODERATE_SHORTAGE|SEVERE_DROUGHT|EXTREME_CRISIS)$")
