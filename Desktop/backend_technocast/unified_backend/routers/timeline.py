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
# load_dotenv(os.path.join(agent_path, ".env"))

# Import the agent logic
try:
    import timeline_agent
except ImportError as e:
    print(f"Error importing Timeline Agent: {e}")
    timeline_agent = None

router = APIRouter(prefix="/timeline", tags=["Timeline Agent"])

class TimelineRequest(BaseModel):
    query: str

@router.post("/plan")
async def plan_timeline(request: TimelineRequest):
    if not timeline_agent:
        raise HTTPException(status_code=500, detail="Timeline Agent not initialized correctly.")
    
    try:
        # Similar to BOM agent, assuming 'app' or 'graph' object exists.
        if hasattr(timeline_agent, 'app'):
            initial_state = {
                "query": request.query,
                "product_type": "",
                "bom_structure": [],
                "sourcing_data": "",
                "final_report": {}
            }
            result = timeline_agent.app.invoke(initial_state)
            return result.get("final_report", {})
        else:
             raise HTTPException(status_code=500, detail="Timeline Agent graph not found in module.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
