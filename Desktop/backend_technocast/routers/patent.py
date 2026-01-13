from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.patent.graph import app as patent_app

router = APIRouter(prefix="/patent", tags=["Patent Agent"])

class PatentQuery(BaseModel):
    user_query: str

@router.post("/search")
async def search_patent(request: PatentQuery):
    try:
        # The patent agent graph expects "user_prompt" (from state.py check)
        initial_state = {
            "user_prompt": request.user_query,
            "search_query": request.user_query,
            "patents": [],
            "summaries": [],
            "decision": None,
            "iteration": 0
        }
        
        # Invoke the graph
        result = patent_app.invoke(initial_state)
        
        # Return the relevant parts of the state
        # result is a dict with keys from AgentState
        return {
            "patents": result.get("patents", []),
            "summaries": result.get("summaries", []),
            "decision": result.get("decision"),
            "iteration": result.get("iteration")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
