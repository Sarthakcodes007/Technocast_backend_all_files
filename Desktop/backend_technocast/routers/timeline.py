from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.timeline.agent import run_timeline_agent

router = APIRouter(prefix="/timeline", tags=["Timeline Agent"])

class TimelineQuery(BaseModel):
    query: str

@router.post("/analyze")
async def analyze_timeline(request: TimelineQuery):
    try:
        result = run_timeline_agent(request.query)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
