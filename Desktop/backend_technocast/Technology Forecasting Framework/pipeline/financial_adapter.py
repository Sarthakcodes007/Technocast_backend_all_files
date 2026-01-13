from typing import Dict, Any
from finances_agent.agent import FinancialAgent

class FinancialAgentAdapter:
    def __init__(self):
        self.agent = FinancialAgent()
        
    def run(self, query: str) -> Dict[str, Any]:
        print(f"[FinancialAdapter] Running for: {query}")
        try:
            # Ensure the agent has a run method
            if not hasattr(self.agent, 'run'):
                print("[FinancialAdapter] Error: FinancialAgent instance has no 'run' method.")
                return {"error": "FinancialAgent missing run method"}
                
            result = self.agent.run(query)
            
            if not result:
                print("[FinancialAdapter] Warning: FinancialAgent returned None")
                return {"error": "No result returned"}
                
            # Check if result is a Pydantic model
            if hasattr(result, 'model_dump'):
                data = result.model_dump()
            elif hasattr(result, 'dict'):
                data = result.dict()
            else:
                data = result if isinstance(result, dict) else {"raw_output": str(result)}
                
            print(f"[FinancialAdapter] Success. Keys: {list(data.keys())}")
            return data
            
        except Exception as e:
            print(f"[FinancialAdapter] Error: {e}")
            import traceback
            traceback.print_exc()
            return {"error": str(e)}
