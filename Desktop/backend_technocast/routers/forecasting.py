from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os
import json
from typing import Dict, Any, List, Optional

# Add the framework path to sys.path
FRAMEWORK_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "Technology Forecasting Framework"))
if FRAMEWORK_PATH not in sys.path:
    sys.path.append(FRAMEWORK_PATH)

# Try importing the pipeline, handle potential import errors if dependencies are missing
try:
    from pipeline.orchestrator import TechnoCastPipeline
except ImportError as e:
    print(f"Warning: Could not import TechnoCastPipeline: {e}")
    TechnoCastPipeline = None

router = APIRouter(prefix="/api/forecasting", tags=["Forecasting"])

class ForecastRequest(BaseModel):
    query: str
    fields: List[str] = []

@router.post("/run")
async def run_forecast(request: ForecastRequest):
    if not TechnoCastPipeline:
        raise HTTPException(status_code=500, detail="Forecasting Framework not initialized on server.")
    
    try:
        pipeline = TechnoCastPipeline()
        # The pipeline.run_pipeline method takes a topic string
        results = pipeline.run_pipeline(request.query)
        
        # We can also generate the markdown report content if needed
        # For now, let's return the structured results
        return {
            "status": "success",
            "data": results,
            "topic": request.query
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
