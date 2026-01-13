from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from src.agent import MarketAnalysisAgent
from src.models import (
    Level0Output, Level1Output, Level2Output, Level3Output, Level4Output, Level5Output, Level6Output
)
import os
import sys

# Add project root to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

app = FastAPI(title="Market Analysis Agent API")

# Enable CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Agent Instance
agent = MarketAnalysisAgent()

# Request Models
class TopicRequest(BaseModel):
    topic: str

class Level2Request(BaseModel):
    scope: Level0Output
    reqs: Level1Output

class Level6Request(BaseModel):
    scope: Level0Output
    reqs: Level1Output
    risk: Level5Output

# Endpoints
@app.post("/api/level0", response_model=Level0Output)
async def run_level0(request: TopicRequest):
    try:
        return agent.execute_level_0(request.topic)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/level1", response_model=Level1Output)
async def run_level1(scope: Level0Output):
    try:
        return agent.execute_level_1(scope)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/level2", response_model=Level2Output)
async def run_level2(payload: Level2Request):
    try:
        return agent.execute_level_2(payload.scope, payload.reqs)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/level3", response_model=Level3Output)
async def run_level3(scope: Level0Output):
    try:
        return agent.execute_level_3(scope)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/level4", response_model=Level4Output)
async def run_level4(scope: Level0Output):
    try:
        return agent.execute_level_4(scope)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/level5", response_model=Level5Output)
async def run_level5(scope: Level0Output):
    try:
        return agent.execute_level_5(scope)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/level6", response_model=Level6Output)
async def run_level6(payload: Level6Request):
    try:
        return agent.execute_level_6(payload.scope, payload.reqs, payload.risk)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "ok"}
