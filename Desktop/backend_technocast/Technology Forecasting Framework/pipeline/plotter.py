import matplotlib.pyplot as plt
import os

class PlotGenerator:
    def __init__(self, output_dir="output_plots"):
        if not os.path.exists(output_dir):
            os.makedirs(output_dir)
        self.output_dir = output_dir

    def plot_s_curve(self, years, values, forecast_years, forecast_values, filename="s_curve.png"):
        plt.figure(figsize=(10, 6))
        plt.plot(years, values, 'bo-', label='Historical Data')
        plt.plot(forecast_years, forecast_values, 'r--', label='Forecast')
        plt.title('Technology Growth S-Curve')
        plt.xlabel('Year')
        plt.ylabel('Cumulative Metrics (Papers/Patents)')
        plt.legend()
        plt.grid(True)
        plt.savefig(os.path.join(self.output_dir, filename))
        plt.close()

    def plot_hype_cycle(self, phase, sentiment, filename="hype_cycle.png"):
        # Visualizing Hype Cycle is tricky with one point, but we can plot the standard curve and mark the point
        pass
