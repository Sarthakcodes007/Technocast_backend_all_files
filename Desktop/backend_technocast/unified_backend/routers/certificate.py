from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os
from dotenv import load_dotenv

# Add the agent directory to sys.path
agent_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../Certificate agent/Certificate agent'))
if agent_path not in sys.path:
    sys.path.append(agent_path)

# Load environment variables
load_dotenv(os.path.join(agent_path, ".env"))

# Import the agent logic
# Note: We need to be careful if main.py executes code on import.
# Based on my read, it has `if __name__ == "__main__":` block, so it should be safe.
try:
    from main import run_agent
except ImportError as e:
    # Fallback if imports fail due to path issues inside the agent
    print(f"Error importing Certificate Agent: {e}")
    run_agent = None

router = APIRouter(prefix="/certificate", tags=["Certificate Agent"])

class CertificateRequest(BaseModel):
    technology: str

@router.post("/analyze")
async def analyze_certificate(request: CertificateRequest):
    if not run_agent:
        raise HTTPException(status_code=500, detail="Certificate Agent not initialized correctly.")
    
    try:
        # run_agent returns a dict with "certifications" key
        result = run_agent(request.technology)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
