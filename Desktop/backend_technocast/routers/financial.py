from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.financial.agent import run_agent

router = APIRouter(prefix="/financial", tags=["Financial Agent"])

class FinancialQuery(BaseModel):
    user_query: str
    geography: str = "india"
    time_horizon: str = "mid"

@router.post("/analyze")
async def analyze_financial(request: FinancialQuery):
    try:
        # run_agent returns a dictionary (state)
        result = run_agent(request.user_query, request.geography, request.time_horizon)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
