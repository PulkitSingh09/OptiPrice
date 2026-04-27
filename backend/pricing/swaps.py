import pandas as pd

class InterestRateSwap:
    def __init__(self, notional, fixed_rate, floating_rate_curve, periods, frequency='semi-annual'):
        """
        Initializes an Interest Rate Swap.
        
        :param notional: Principal amount
        :param fixed_rate: Annualized fixed rate (e.g., 0.05 for 5%)
        :param floating_rate_curve: List or array of expected floating rates for each period
        :param periods: Number of payment periods
        :param frequency: Frequency of payments ('annual', 'semi-annual', 'quarterly')
        """
        self.notional = notional
        self.fixed_rate = fixed_rate
        self.floating_rate_curve = floating_rate_curve
        self.periods = periods
        self.frequency_map = {
            'annual': 1,
            'semi-annual': 0.5,
            'quarterly': 0.25
        }
        self.dt = self.frequency_map.get(frequency, 0.5)

    def calculate_cash_flows(self):
        """
        Calculates the cash flows for both fixed and floating legs.
        """
        cash_flows = []
        for i in range(1, self.periods + 1):
            float_rate = self.floating_rate_curve[i-1] if i-1 < len(self.floating_rate_curve) else self.floating_rate_curve[-1]
            fixed_payment = self.notional * self.fixed_rate * self.dt
            float_payment = self.notional * float_rate * self.dt
            net_cash_flow = float_payment - fixed_payment  # Positive if float > fixed (payer pay fixed, recv float)
            
            cash_flows.append({
                "period": i,
                "time": i * self.dt,
                "fixed_payment": fixed_payment,
                "floating_payment": float_payment,
                "net_cash_flow": net_cash_flow
            })
            
        return pd.DataFrame(cash_flows)

    def calculate_npv(self, discount_rates):
        """
        Calculates the Net Present Value (NPV) of the swap.
        
        :param discount_rates: List of discount rates for each period
        """
        df = self.calculate_cash_flows()
        npv = 0
        for i, row in df.iterrows():
            rate = discount_rates[i] if i < len(discount_rates) else discount_rates[-1]
            t = row['time']
            npv += row['net_cash_flow'] / ((1 + rate) ** t)
        return npv
