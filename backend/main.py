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
import asyncio
import yfinance as yf
import random
from pricing.options import OptionAnalytics, get_recommendation
import time
from fastapi import FastAPI, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
import contextlib
from ml.predictor import predictor

# Global state for market data
market_state = {
    "prices": {},
    "status": "CONNECTING",
    "timestamp": 0
}

async def fetch_market_data():
    """Background task to fetch market data without blocking the event loop."""
    tickers = ["AAPL", "MSFT", "GOOGL", "TSLA"]
    while True:
        try:
            # Run blocking yfinance call in a separate thread
            data_df = await asyncio.to_thread(
                yf.download, tickers, period="1d", interval="1m", progress=False
            )
            
            prices_data = {}
            for ticker in tickers:
                try:
                    price = float(data_df['Close'][ticker].iloc[-1])
                    rec = "BUY" if random.random() > 0.6 else "HOLD"
                    change = float((price / data_df['Open'][ticker].iloc[-1] - 1) * 100)
                    prices_data[ticker] = {"price": price, "recommendation": rec, "change": change}
                except:
                    prices_data[ticker] = {"price": 150.0, "recommendation": "HOLD", "change": 0.0}
            
            market_state["prices"] = prices_data
            market_state["status"] = "CONNECTED"
            market_state["timestamp"] = time.time()
        except Exception as e:
            print(f"Background fetch error: {e}")
            market_state["status"] = "ERROR"
        
        await asyncio.sleep(10) # Fetch every 10 seconds

@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    # Start the background task
    task = asyncio.create_task(fetch_market_data())
    yield
    # Cancel the task on shutdown
    task.cancel()

app = FastAPI(title="OptiPrice - Advanced Derivative Platform", lifespan=lifespan)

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

@app.post("/ml/predict")
def predict_price(spot_price: float, volatility: float, time_to_maturity: float, user: str = Depends(get_current_user)):
    prediction = predictor.predict(spot_price, volatility, time_to_maturity)
    return {"predicted_price": prediction}

@app.get("/options/payoff")
def get_payoff(strike: float, premium: float, option_type: str = 'call'):
    spot_range = np.linspace(strike * 0.5, strike * 1.5, 100)
    payoffs = OptionAnalytics.calculate_payoff_grid(spot_range, strike, premium, option_type)
    return {
        "spot_range": spot_range.tolist(),
        "payoffs": payoffs,
        "break_even": OptionAnalytics.get_break_even(strike, premium, option_type)
    }

@app.post("/chat")
async def chat_interaction(message: str, user: str = Depends(get_current_user)):
    # Mock LLM response for demonstration
    message_lower = message.lower()
    if "recommend" in message_lower or "aapl" in message_lower:
        response = "Based on current volatility and the O(1) ML model, AAPL is showing strong support at $170. We recommend a Bull Call Spread."
    elif "sell" in message_lower:
        response = "Market conditions suggest taking profits on overextended tech positions."
    else:
        response = "OptiPrice analysis: The Greeks indicate a stable delta-neutral environment for your current portfolio."
    
    return {"response": response, "timestamp": time.time()}

@app.websocket("/ws/prices")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Send the current global market state
            payload = market_state["prices"].copy()
            payload["status"] = market_state["status"]
            payload["timestamp"] = market_state["timestamp"]
            
            await websocket.send_json(payload)
            await asyncio.sleep(1) # Stream to client every 1 second
    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket error: {e}")
