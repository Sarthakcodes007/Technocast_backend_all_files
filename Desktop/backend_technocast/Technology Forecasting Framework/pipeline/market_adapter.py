import sys
import os
from typing import Dict, Any

# Market Agent is a full app. We need to instantiate the class from src/agent.py
MARKET_PATH = r"C:\Users\Omen\Desktop\Research_Paper_Agents\New market analysis agent"
sys.path.append(MARKET_PATH)

try:
    from src.agent import MarketAnalysisAgent
except ImportError:
    MarketAnalysisAgent = None

class MarketAgentAdapter:
    def __init__(self):
        self.agent = MarketAnalysisAgent() if MarketAnalysisAgent else None
        
    def run(self, query: str) -> Dict[str, Any]:
        print(f"[MarketAdapter] Running for: {query}")
        if not self.agent:
            return {"error": "Market Agent could not be loaded"}
            
        try:
            results = {}
            
            # Level 0
            try:
                print(f"[MarketAdapter] Executing Level 0...")
                l0 = self.agent.execute_level_0(query)
                results["scope"] = l0.model_dump()
            except Exception as e0:
                print(f"[MarketAdapter] Level 0 failed: {e0}")
                return {"error": f"Level 0 Failed: {e0}"}
            
            # Level 1
            try:
                print(f"[MarketAdapter] Executing Level 1...")
                l1 = self.agent.execute_level_1(l0)
                results["requirements_trl"] = l1.model_dump()
            except Exception as e1:
                print(f"[MarketAdapter] Level 1 failed: {e1}")
                results["requirements_trl"] = {"error": str(e1)}
            
            # Level 3 (Market/Ecosystem)
            try:
                print(f"[MarketAdapter] Executing Level 3...")
                l3 = self.agent.execute_level_3(l0)
                results["market_ecosystem"] = l3.model_dump()
            except Exception as e3:
                print(f"[MarketAdapter] Level 3 failed: {e3}")
                results["market_ecosystem"] = {"error": str(e3)}
            
            return results
        except Exception as e:
            print(f"[MarketAdapter] Critical Error: {e}")
            return {"error": str(e)}
