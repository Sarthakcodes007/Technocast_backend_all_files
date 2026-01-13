import numpy as np
from scipy.optimize import curve_fit
from typing import List, Tuple, Dict, Any

class SCurveGenerator:
    """
    Generates and fits S-Curves (Logistic Function) for technology forecasting.
    Equation: N(t) = M / (1 + e^(-(at + b)))
    """
    
    @staticmethod
    def logistic_func(t, M, a, b):
        return M / (1 + np.exp(-(a * t + b)))

    def fit_curve(self, years: List[int], values: List[float]) -> Dict[str, Any]:
        """
        Fit an S-Curve to the provided time series data.
        years: List of years (x-axis)
        values: List of counts/metrics (y-axis) e.g. cumulative patents or papers.
        """
        if len(years) < 4:
            return {"error": "Not enough data points to fit S-Curve (need at least 4)"}

        x_data = np.array(years)
        y_data = np.array(values)
        
        # Normalize x to start from 0 for better fitting stability
        x_min = min(x_data)
        x_norm = x_data - x_min
        
        # Initial guesses
        p0 = [max(y_data) * 1.5, 1, -5] 
        
        try:
            popt, pcov = curve_fit(self.logistic_func, x_norm, y_data, p0=p0, maxfev=5000)
            M, a, b = popt
            
            # Generate points for the curve
            future_years = np.arange(x_min, x_min + len(years) + 5) # Forecast 5 years
            future_x_norm = future_years - x_min
            predicted = self.logistic_func(future_x_norm, M, a, b)
            
            return {
                "params": {"M": M, "a": a, "b": b},
                "years": future_years.tolist(),
                "values": predicted.tolist(),
                "r_squared": self._calculate_r_squared(y_data, self.logistic_func(x_norm, *popt))
            }
        except Exception as e:
            return {"error": str(e)}

    def _calculate_r_squared(self, y_true, y_pred):
        residuals = y_true - y_pred
        ss_res = np.sum(residuals**2)
        ss_tot = np.sum((y_true - np.mean(y_true))**2)
        return 1 - (ss_res / ss_tot)
