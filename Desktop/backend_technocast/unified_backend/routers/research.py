import os
import sys
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv

# Add the root directory to sys.path (so we can import research_agent as a package)
root_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))

# Clean conflicting modules from sys.modules
if 'research_agent' in sys.modules:
    del sys.modules['research_agent']
if 'research_agent.graph' in sys.modules:
    del sys.modules['research_agent.graph']

if root_path not in sys.path:
    sys.path.insert(0, root_path)

# Load environment variables
load_dotenv(os.path.join(root_path, "research_agent", ".env"))

# Import the graph builder
try:
    from research_agent.graph import build_graph
    research_graph = build_graph()
except ImportError as e:
    print(f"Error importing Research Agent: {e}")
    research_graph = None
except Exception as e:
    print(f"Error building Research Agent graph: {e}")
    research_graph = None

router = APIRouter(prefix="/research", tags=["Research Agent"])

class ResearchRequest(BaseModel):
    query: str

@router.post("/analyze")
async def analyze_research(request: ResearchRequest):
    if not research_graph:
        raise HTTPException(status_code=500, detail="Research Agent not initialized correctly.")
    
    try:
        initial_state = {
            "query": request.query,
            "subtopics": [],
            "keywords": [],
            "results": [],
            "downloads": [],
            "errors": []
        }
        # Invoke the graph
        result = await research_graph.ainvoke(initial_state)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
