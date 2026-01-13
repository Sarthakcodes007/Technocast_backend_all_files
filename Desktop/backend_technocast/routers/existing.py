from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.existing.graph.workflow import build_graph

router = APIRouter(prefix="/existing", tags=["Existing Work Agent"])

class ExistingQuery(BaseModel):
    user_query: str

@router.post("/discover")
async def discover_existing(request: ExistingQuery):
    try:
        graph = build_graph()
        # The graph expects "user_prompt" key in the input state
        result = graph.invoke({"user_prompt": request.user_query})
        
        # result["final"] contains the list of CompanySchema objects
        # We need to convert them to dicts/json
        companies = [c.model_dump() for c in result.get("final", [])]
        
        return {"companies": companies}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
