import numpy as np

class CDSModule:
    def __init__(self, notional, spread, hazard_rate, recovery_rate, maturity):
        """
        :param notional: Principal amount protected
        :param spread: Periodic premium spread as a decimal (e.g., 0.02 for 200 bps)
        :param hazard_rate: Annualized default intensity (lambda)
        :param recovery_rate: Expected recovery in case of default (e.g., 0.4 for 40%)
        :param maturity: Time to maturity in years
        """
        self.notional = notional
        self.spread = spread
        self.hazard_rate = hazard_rate
        self.recovery_rate = recovery_rate
        self.maturity = maturity

    def calculate_default_probability(self, t):
        """
        Probability of default occurring between time 0 and t.
        PD(t) = 1 - exp(-lambda * t)
        """
        return 1 - np.exp(-self.hazard_rate * t)

    def calculate_survival_probability(self, t):
        """
        Probability of survival up to time t.
        P(t) = exp(-lambda * t)
        """
        return np.exp(-self.hazard_rate * t)

    def compute_expected_loss(self):
        """
        Expected Loss = PD(Maturity) * (1 - Recovery Rate) * Notional
        """
        pd = self.calculate_default_probability(self.maturity)
        return pd * (1 - self.recovery_rate) * self.notional

    def compute_premium_leg_pv(self, discount_rate):
        """
        Approximation of the Present Value of the premium leg.
        PV_premium = Spread * Integral(P(t) * exp(-rt) dt) from 0 to T
        """
        # Simple discretization
        dt = 0.25 # Quarterly
        times = np.arange(dt, self.maturity + dt, dt)
        pv = 0
        for t in times:
            pv += self.notional * self.spread * dt * self.calculate_survival_probability(t) * np.exp(-discount_rate * t)
        return pv

    def compute_protection_leg_pv(self, discount_rate):
        """
        Approximation of the Present Value of the protection leg.
        PV_protection = (1-RR) * Integral(exp(-rt) * d(PD(t)))
        """
        dt = 0.01 # Finer grid for default events
        times = np.arange(dt, self.maturity + dt, dt)
        pv = 0
        last_pd = 0
        for t in times:
            current_pd = self.calculate_default_probability(t)
            pd_increment = current_pd - last_pd
            pv += self.notional * (1 - self.recovery_rate) * pd_increment * np.exp(-discount_rate * t)
            last_pd = current_pd
        return pv
