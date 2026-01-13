import json
from tools_for_trl.trl_calculator import TRLCalculator
from tools_for_trl.s_curve_generator import SCurveGenerator
from tools_for_trl.hype_cycle_plotter import HypeCyclePlotter
from tools_for_trl.signal_analysis import SignalAnalysis
from tools_for_trl.market_forecast import MarketSizePredictor
from tools_for_trl.tech_convergence import TechConvergenceDetector

def main():
    print(">>> TECHNO-CAST TOOLS DEMO <<<\n")
    
    # 1. TRL Assessment
    print("--- 1. TRL Assessment ---")
    trl_calc = TRLCalculator()
    evidence = [
        "The system prototype was demonstrated in an operational environment.",
        "Initial lab tests showed promising results.",
        "Theoretical paper published in IEEE."
    ]
    trl_res = trl_calc.assess_trl(evidence)
    print(json.dumps(trl_res, indent=2))
    
    # 2. S-Curve
    print("\n--- 2. S-Curve Generation ---")
    s_curve = SCurveGenerator()
    years = [2018, 2019, 2020, 2021, 2022]
    patents = [10, 25, 60, 150, 280] # Exponential-ish growth
    sc_res = s_curve.fit_curve(years, patents)
    # Removing large lists for display
    if "values" in sc_res:
        sc_res["values"] = sc_res["values"][:3] + ["..."] 
        sc_res["years"] = sc_res["years"][:3] + ["..."]
    print(json.dumps(sc_res, indent=2))
    
    # 3. Hype Cycle
    print("\n--- 3. Hype Cycle ---")
    hype = HypeCyclePlotter()
    # High growth, low sentiment -> Innovation Trigger? Or Trough?
    hc_res = hype.determine_phase(sentiment_score=0.8, media_volume=0.9, growth_rate=0.1)
    print(json.dumps(hc_res, indent=2))
    
    # 4. Signal Analysis
    print("\n--- 4. Signal Analysis ---")
    sig = SignalAnalysis()
    entities = ["AI", "Quantum", "BioTech", "Crypto"]
    relations = [
        ("AI", "Quantum", 0.8),
        ("AI", "BioTech", 0.3), # Weak signal
        ("Quantum", "Crypto", 0.9)
    ]
    sig.build_graph(entities, relations)
    sig_res = sig.identify_signals()
    print(json.dumps(sig_res, indent=2))
    
    # 5. Market Size
    print("\n--- 5. Market Forecast ---")
    market = MarketSizePredictor()
    m_years = [2020, 2021, 2022, 2023]
    m_vals = [100, 110, 125, 145] # Millions
    m_res = market.predict_growth(m_years, m_vals)
    print(json.dumps(m_res, indent=2))
    
    # 6. Convergence
    print("\n--- 6. Technology Convergence ---")
    conv = TechConvergenceDetector()
    dom_a = ["Neural Networks", "Optimization", "GPU", "Data"]
    dom_b = ["Quantum Computing", "Qubits", "Optimization", "Data"]
    conv_res = conv.detect_convergence(dom_a, dom_b)
    print(json.dumps(conv_res, indent=2))

if __name__ == "__main__":
    main()
