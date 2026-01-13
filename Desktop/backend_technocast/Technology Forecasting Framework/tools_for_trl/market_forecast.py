from typing import List, Dict, Any
import numpy as np

class MarketSizePredictor:
    """
    Estimates market potential using CAGR and regression.
    """
    
    def predict_growth(self, historic_years: List[int], historic_values: List[float], forecast_years: int = 5) -> Dict[str, Any]:
        """
        Simple CAGR and Linear Projection.
        """
        if len(historic_years) < 2:
            return {"error": "Need at least 2 data points"}
            
        # CAGR Calculation
        start_val = historic_values[0]
        end_val = historic_values[-1]
        num_years = historic_years[-1] - historic_years[0]
        
        if start_val <= 0:
            cagr = 0.0
        else:
            cagr = (end_val / start_val) ** (1 / num_years) - 1
            
        # Linear Regression for robustness
        poly = np.polyfit(historic_years, historic_values, 1)
        p = np.poly1d(poly)
        
        last_year = historic_years[-1]
        future_years = [last_year + i for i in range(1, forecast_years + 1)]
        future_values = [p(y) for y in future_years]
        
        return {
            "cagr_percent": round(cagr * 100, 2),
            "current_market_size": end_val,
            "forecast": dict(zip(future_years, future_values)),
            "trend": "Positive" if cagr > 0 else "Negative"
        }
