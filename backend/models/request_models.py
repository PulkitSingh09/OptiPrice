from pydantic import BaseModel
from typing import List, Optional

class FuturesRequest(BaseModel):
    spot_price: float
    risk_free_rate: float
    time_to_maturity: float
    dividend_yield: Optional[float] = 0.0

class SwapRequest(BaseModel):
    notional: float
    fixed_rate: float
    floating_rate_curve: List[float]
    periods: int
    frequency: Optional[str] = 'semi-annual'
    discount_rates: Optional[List[float]] = None

class CDSRequest(BaseModel):
    notional: float
    spread: float
    hazard_rate: float
    recovery_rate: float
    maturity: float
    discount_rate: Optional[float] = 0.03

class SimulationRequest(BaseModel):
    s0: float
    mu: float
    sigma: float
    t: float
    steps: int
    simulations: int
    type: str  # 'gbm' or 'vasicek'
    a: Optional[float] = 0.1
    b: Optional[float] = 0.05
