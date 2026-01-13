from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os
from typing import List, Optional
from dotenv import load_dotenv

# Add the agent directory to sys.path
agent_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../Patent_agent/Patent_agent'))

# Clean conflicting modules from sys.modules
if 'graph' in sys.modules:
    del sys.modules['graph']
if 'tools' in sys.modules:
    del sys.modules['tools']
if 'nodes' in sys.modules:
    del sys.modules['nodes']
if 'state' in sys.modules:
    del sys.modules['state']

if agent_path not in sys.path:
    sys.path.insert(0, agent_path)

# Load environment variables
load_dotenv(os.path.join(agent_path, ".env"))

# Import the graph app
try:
    from graph import app as patent_graph
except ImportError as e:
    print(f"Error importing Patent Agent: {e}")
    patent_graph = None

router = APIRouter(prefix="/patent", tags=["Patent Agent"])

class PatentRequest(BaseModel):
    query: str

@router.post("/search")
async def search_patents(request: PatentRequest):
    if not patent_graph:
        raise HTTPException(status_code=500, detail="Patent Agent not initialized correctly.")
    
    try:
        # Initial state for the patent agent
        initial_state = {
            "user_prompt": request.query,
            "search_query": request.query,
            "patents": [],
            "iteration": 0,
            "decision": "PLAN", # Start with planning or directly SEARCH if preferred, but Planner is entry point
            "summaries": []
        }
        
        # Invoke the graph
        # Since the graph has a loop (Planner -> Search -> Planner), it runs until STOP.
        # We need to ensure it doesn't run forever. The graph logic likely handles this.
        result = patent_graph.invoke(initial_state)
        
        return {
            "summaries": result.get("summaries", []),
            "patents": result.get("patents", [])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
