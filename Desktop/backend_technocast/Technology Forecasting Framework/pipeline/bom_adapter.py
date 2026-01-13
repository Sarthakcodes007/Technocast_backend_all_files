import sys
import os
import importlib.util
from typing import Dict, Any

# Dynamic import for the script file
BOM_PATH = r"C:\Users\Omen\Desktop\Research_Paper_Agents\indian_competitors_costing_bom.py"

class BOMAgentAdapter:
    def __init__(self):
        self.agent = self._load_agent()
        
    def _load_agent(self):
        spec = importlib.util.spec_from_file_location("bom_agent", BOM_PATH)
        module = importlib.util.module_from_spec(spec)
        sys.modules["bom_agent"] = module
        spec.loader.exec_module(module)
        return module.agent
        
    def run(self, query: str) -> Dict[str, Any]:
        print(f"[BOMAdapter] Running for: {query}")
        try:
            # Invoking the graph
            result = self.agent.invoke({"product_query": query})
            
            # Check if final_report exists in the state
            final_report = result.get("final_report")
            
            if not final_report:
                print(f"[BOMAdapter] Warning: 'final_report' key missing in result. Keys found: {list(result.keys())}")
                return {"error": "BOM Agent did not return a final report."}
                
            return final_report
        except Exception as e:
            print(f"[BOMAdapter] Error: {e}")
            import traceback
            traceback.print_exc()
            return {"error": str(e)}
