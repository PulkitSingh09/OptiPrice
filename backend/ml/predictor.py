import numpy as np
from sklearn.linear_model import LinearRegression
import time

class PricePredictor:
    def __init__(self):
        self.model = LinearRegression()
        # Initial training with some mock historical data
        # X: [spot_price, volatility, time_to_maturity]
        # y: future_price
        X = np.array([
            [100, 0.2, 1.0],
            [105, 0.21, 0.9],
            [98, 0.19, 1.1],
            [110, 0.25, 0.8],
            [95, 0.18, 1.2]
        ])
        y = np.array([102, 107, 99, 112, 96])
        self.model.fit(X, y)

    def predict(self, spot_price, volatility, time_to_maturity):
        """
        Predicts the future price based on spot price, volatility, and time to maturity.
        Time complexity: O(1) for inference.
        """
        features = np.array([[spot_price, volatility, time_to_maturity]])
        prediction = self.model.predict(features)
        return float(prediction[0])

    def update_model(self, X_new, y_new):
        """
        Optionally update the model with new data.
        """
        # In a real scenario, we might use partial_fit or retrain periodically
        self.model.fit(X_new, y_new)

# Singleton instance
predictor = PricePredictor()
