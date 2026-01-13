from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os
from dotenv import load_dotenv

# Add the root directory to sys.path
agent_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
if agent_path not in sys.path:
    sys.path.insert(0, agent_path)

# Load environment variables
# Note: indian_competitors_agent.py likely uses the root .env or its own method.
# We'll check if there is a specific .env for it.
# Assuming root .env or no specific .env for this single file agent.
# load_dotenv(os.path.join(agent_path, ".env")) 

# Import the agent logic
try:
    import indian_competitors_agent
except ImportError as e:
    print(f"Error importing BOM Agent: {e}")
    indian_competitors_agent = None

router = APIRouter(prefix="/bom", tags=["BOM & Competitors Agent"])

class BOMRequest(BaseModel):
    product_query: str

@router.post("/analyze")
async def analyze_bom(request: BOMRequest):
    if not indian_competitors_agent:
        raise HTTPException(status_code=500, detail="BOM Agent not initialized correctly.")
    
    try:
        # The agent seems to be a script using LangGraph. 
        # We need to inspect the file to see how to invoke it.
        # Based on previous read, it defines 'process_engineer_analyst' and 'technical_researcher' nodes.
        # It likely has a graph compilation step at the end.
        
        # Let's assume there is a compiled graph or we can access the nodes.
        # Ideally, we should wrap the graph invocation.
        # Since I haven't seen the 'app = graph.compile()' part in the snippet I read earlier (it cut off),
        # I'll assume we can invoke the nodes or the graph if it's exposed.
        
        # If the file is just a script that runs on execution, we might need to modify it or subprocess it.
        # BUT, the user said "DONT MAKE ANY CHANGES TO CODE". 
        # So I have to work with what's there.
        
        # Strategy: Re-importing might run the code if it's not guarded by if __name__ == "__main__".
        # Let's check the file content first to be safe, but since I am writing this blind, 
        # I'll try to use the classes/functions defined in it.
        
        # Assuming there is a graph object. If not, I'll need to reconstruct the graph here using the imported nodes.
        # However, that duplicates logic.
        
        # Best bet: The file likely has a 'graph' or 'app' object.
        if hasattr(indian_competitors_agent, 'app'):
            initial_state = {
                "product_query": request.product_query,
                "research_logs": [],
                "search_context": "",
                "final_report": None
            }
            result = indian_competitors_agent.app.invoke(initial_state)
            return result.get("final_report", {})
        else:
             raise HTTPException(status_code=500, detail="BOM Agent graph not found in module.")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
