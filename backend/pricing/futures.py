import numpy as np

def calculate_futures_price(spot_price, risk_free_rate, time_to_maturity, dividend_yield=0.0):
    """
    Computes the futures price using the cost-of-carry model.
    Formula: F = S * exp((r - q) * T)
    
    :param spot_price: S (current asset price)
    :param risk_free_rate: r (annualized risk-free interest rate)
    :param time_to_maturity: T (time to maturity in years)
    :param dividend_yield: q (annualized yield/convenience yield)
    :return: F (theoretical futures price)
    """
    return spot_price * np.exp((risk_free_rate - dividend_yield) * time_to_maturity)
