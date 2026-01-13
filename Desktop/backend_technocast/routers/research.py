from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.research.graph import build_graph

router = APIRouter(prefix="/research", tags=["Research Agent"])

class ResearchQuery(BaseModel):
    query: str

@router.post("/analyze")
async def analyze_research(request: ResearchQuery):
    try:
        graph = build_graph()
        # Initialize full state to prevent KeyError
        initial_state = {
            "query": request.query,
            "subtopics": [],
            "keywords": [],
            "results": [],
            "downloads": [],
            "errors": []
        }
        result = graph.invoke(initial_state)
        return result
    except Exception as e:
        print(f"Error in research agent: {e}") # Log error to console
        raise HTTPException(status_code=500, detail=str(e))
