import numpy as np

class OptionAnalytics:
    @staticmethod
    def calculate_payoff_grid(spot_range, strike, premium, option_type='call'):
        """
        Calculates payoff for a range of spot prices.
        """
        if option_type == 'call':
            payoffs = np.maximum(spot_range - strike, 0) - premium
        else:
            payoffs = np.maximum(strike - spot_range, 0) - premium
        
        return payoffs.tolist()

    @staticmethod
    def get_break_even(strike, premium, option_type='call'):
        if option_type == 'call':
            return strike + premium
        return strike - premium

    @staticmethod
    def get_profit_zones(strike, premium, option_type='call'):
        be = OptionAnalytics.get_break_even(strike, premium, option_type)
        if option_type == 'call':
            return f">{be:.2f}"
        return f"<{be:.2f}"

def get_recommendation(price, hist_data):
    """
    Simple technical analysis for Buy/Sell signals.
    hist_data: list of recent prices.
    """
    if len(hist_data) < 5:
        return "HOLD (Insufficient Data)"
    
    # Simple SMA comparison
    sma_5 = sum(hist_data[-5:]) / 5
    
    if price < sma_5 * 0.98:
        return "BUY (Undervalued)"
    elif price > sma_5 * 1.02:
        return "SELL (Overvalued)"
    else:
        return "HOLD (Stable)"
