import numpy as np

class MonteCarloEngine:
    @staticmethod
    def simulate_gbm(s0, mu, sigma, t, steps, simulations):
        """
        Geometric Brownian Motion for asset prices.
        dS = mu*S*dt + sigma*S*dW
        """
        dt = t / steps
        paths = np.zeros((steps + 1, simulations))
        paths[0] = s0
        for i in range(1, steps + 1):
            z = np.random.standard_normal(simulations)
            paths[i] = paths[i-1] * np.exp((mu - 0.5 * sigma**2) * dt + sigma * np.sqrt(dt) * z)
        return paths

    @staticmethod
    def simulate_vasicek(r0, a, b, sigma, t, steps, simulations):
        """
        Vasicek model for interest rate simulation.
        dr = a*(b - r)*dt + sigma*dW
        
        :param a: speed of reversion
        :param b: long-term mean level
        :param sigma: volatility
        """
        dt = t / steps
        rates = np.zeros((steps + 1, simulations))
        rates[0] = r0
        for i in range(1, steps + 1):
            z = np.random.standard_normal(simulations)
            rates[i] = rates[i-1] + a * (b - rates[i-1]) * dt + sigma * np.sqrt(dt) * z
        return rates

    @staticmethod
    def simulate_default_times(hazard_rate, simulations):
        """
        Simulates default times using an exponential distribution based on hazard rate.
        t_default = -ln(U) / lambda
        """
        u = np.random.uniform(0, 1, simulations)
        default_times = -np.log(u) / hazard_rate
        return default_times
