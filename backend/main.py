from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pricing.futures import calculate_futures_price
from pricing.swaps import InterestRateSwap
from pricing.cds import CDSModule
from simulation.engine import MonteCarloEngine
from risk.analytics import RiskAnalytics
from models.request_models import FuturesRequest, SwapRequest, CDSRequest, SimulationRequest
from auth import create_access_token, get_current_user, verify_password, get_password_hash
from fastapi.security import OAuth2PasswordRequestForm
import numpy as np

app = FastAPI(title="Risk-Aware Multi-Derivative Pricing Platform")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Multi-Derivative Pricing API"}

# Mock user for demonstration
FAKE_USERS_DB = {
    "admin": {
        "username": "admin",
        "hashed_password": get_password_hash("password123"),
    }
}

@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = FAKE_USERS_DB.get(form_data.username)
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/futures/price")
def price_futures(req: FuturesRequest, user: str = Depends(get_current_user)):
    price = calculate_futures_price(req.spot_price, req.risk_free_rate, req.time_to_maturity, req.dividend_yield)
    return {"futures_price": float(price)}

@app.post("/swap/cashflow")
def swap_cashflow(req: SwapRequest, user: str = Depends(get_current_user)):
    swap = InterestRateSwap(req.notional, req.fixed_rate, req.floating_rate_curve, req.periods, req.frequency)
    df = swap.calculate_cash_flows()
    npv = swap.calculate_npv(req.discount_rates if req.discount_rates else [0.03]*req.periods)
    return {
        "cash_flows": df.to_dict(orient="records"),
        "npv": float(npv)
    }

@app.post("/cds/risk")
def cds_risk(req: CDSRequest, user: str = Depends(get_current_user)):
    cds = CDSModule(req.notional, req.spread, req.hazard_rate, req.recovery_rate, req.maturity)
    expected_loss = cds.compute_expected_loss()
    premium_pv = cds.compute_premium_leg_pv(req.discount_rate)
    protection_pv = cds.compute_protection_leg_pv(req.discount_rate)
    return {
        "expected_loss": float(expected_loss),
        "premium_leg_pv": float(premium_pv),
        "protection_leg_pv": float(protection_pv),
        "net_value": float(protection_pv - premium_pv)
    }

@app.post("/simulation/run")
def run_simulation(req: SimulationRequest, user: str = Depends(get_current_user)):
    if req.type == 'gbm':
        paths = MonteCarloEngine.simulate_gbm(req.s0, req.mu, req.sigma, req.t, req.steps, req.simulations)
    else:
        paths = MonteCarloEngine.simulate_vasicek(req.s0, req.a, req.b, req.sigma, req.t, req.steps, req.simulations)
    
    return {
        "sample_paths": paths[:, :10].tolist(),
        "terminal_distribution": paths[-1].tolist()
    }

@app.post("/risk/var")
def calculate_risk(returns: list[float], confidence: float = 0.95, user: str = Depends(get_current_user)):
    var = RiskAnalytics.calculate_var(np.array(returns), confidence)
    es = RiskAnalytics.calculate_expected_shortfall(np.array(returns), confidence)
    return {
        "var": float(var),
        "expected_shortfall": float(es)
    }
