from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os
from typing import List, Optional
import os
from dotenv import load_dotenv

# Add the agent directory to sys.path
agent_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../Existing_work_agent/Existing'))

# Clean conflicting modules from sys.modules
if 'graph' in sys.modules:
    del sys.modules['graph']
if 'graph.workflow' in sys.modules:
    del sys.modules['graph.workflow']
if 'schemas' in sys.modules:
    del sys.modules['schemas']
if 'utils' in sys.modules:
    del sys.modules['utils']
if 'agents' in sys.modules:
    del sys.modules['agents']
if 'config' in sys.modules:
    del sys.modules['config']

if agent_path not in sys.path:
    sys.path.insert(0, agent_path)

# Load environment variables
load_dotenv(os.path.join(agent_path, ".env"))

# Import the graph workflowbuilder
try:
    from graph.workflow import build_graph
except ImportError as e:
    print(f"Error importing Existing Work Agent: {e}")
    build_graph = None

router = APIRouter(prefix="/existing-work", tags=["Existing Work Agent"])

class ExistingWorkRequest(BaseModel):
    user_prompt: str

@router.post("/discover")
async def discover_companies(request: ExistingWorkRequest):
    if not build_graph:
        raise HTTPException(status_code=500, detail="Existing Work Agent not initialized correctly.")
    
    try:
        graph = build_graph()
        result = graph.invoke({"user_prompt": request.user_prompt})
        
        # Result has 'final' key which is a list of CompanySchema objects
        # We need to serialize them
        final_companies = [c.model_dump() for c in result.get("final", [])]
        return {"companies": final_companies}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
