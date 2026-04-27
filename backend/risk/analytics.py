import numpy as np

class RiskAnalytics:
    @staticmethod
    def calculate_var(returns, confidence_level=0.95):
        """
        Value at Risk (VaR) using historical/simulated returns.
        """
        return np.percentile(returns, (1 - confidence_level) * 100)

    @staticmethod
    def calculate_expected_shortfall(returns, confidence_level=0.95):
        """
        CVaR / Expected Shortfall.
        """
        var = RiskAnalytics.calculate_var(returns, confidence_level)
        return returns[returns <= var].mean()

    @staticmethod
    def stress_test(base_price, shock_percent):
        """
        Simple shock stress test.
        """
        return base_price * (1 + shock_percent)

    @staticmethod
    def calculate_dv01(notional, maturity, rate, frequency=2):
        """
        Dollar Value of a Basis Point (DV01) for a simple bond/swap leg approximation.
        DV01 = P(r - 0.0001) - P(r) or similar.
        """
        dt = 1/frequency
        periods = int(maturity * frequency)
        
        def price(r):
            p = 0
            for i in range(1, periods + 1):
                p += (notional * rate * dt) / (1 + r * dt)**i
            p += notional / (1 + r * dt)**periods
            return p
            
        p_base = price(rate)
        p_shocked = price(rate + 0.0001)
        return p_base - p_shocked
