from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.certificate.main import run_agent

router = APIRouter(prefix="/certificate", tags=["Certificate Agent"])

class CertificateQuery(BaseModel):
    technology: str

@router.post("/analyze")
async def analyze_certificate(request: CertificateQuery):
    try:
        result = run_agent(request.technology)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
