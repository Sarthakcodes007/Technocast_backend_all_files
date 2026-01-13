from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.procurement.agent import run_agent

router = APIRouter(prefix="/procurement", tags=["Procurement"])

class ProcurementRequest(BaseModel):
    product_query: str

@router.post("/analyze")
async def analyze_procurement(request: ProcurementRequest):
    try:
        report = run_agent(request.product_query)
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
