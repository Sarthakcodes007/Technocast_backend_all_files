from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os
from dotenv import load_dotenv

# Add the agent directory to sys.path
agent_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../agent_transfer_new_market_analysis'))
if agent_path not in sys.path:
    sys.path.append(agent_path)

# Load environment variables
load_dotenv(os.path.join(agent_path, ".env"))

# Import the agent logicclass
try:
    from src.agent import MarketAnalysisAgent
    from src.models import Level0Output, Level1Output, Level2Output, Level3Output, Level4Output, Level5Output, Level6Output
except ImportError as e:
    print(f"Error importing Market Analysis Agent: {e}")
    MarketAnalysisAgent = None

router = APIRouter(prefix="/market", tags=["Market Analysis Agent"])
agent_instance = None

def get_agent():
    global agent_instance
    if agent_instance is None and MarketAnalysisAgent:
        agent_instance = MarketAnalysisAgent()
    return agent_instance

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

@router.post("/level0", response_model=Level0Output)
async def run_level0(request: TopicRequest):
    agent = get_agent()
    if not agent: raise HTTPException(status_code=500, detail="Agent not initialized")
    return agent.execute_level_0(request.topic)

@router.post("/level1", response_model=Level1Output)
async def run_level1(scope: Level0Output):
    agent = get_agent()
    if not agent: raise HTTPException(status_code=500, detail="Agent not initialized")
    return agent.execute_level_1(scope)

@router.post("/level2", response_model=Level2Output)
async def run_level2(payload: Level2Request):
    agent = get_agent()
    if not agent: raise HTTPException(status_code=500, detail="Agent not initialized")
    return agent.execute_level_2(payload.scope, payload.reqs)

@router.post("/level3", response_model=Level3Output)
async def run_level3(scope: Level0Output):
    agent = get_agent()
    if not agent: raise HTTPException(status_code=500, detail="Agent not initialized")
    return agent.execute_level_3(scope)

@router.post("/level4", response_model=Level4Output)
async def run_level4(scope: Level0Output):
    agent = get_agent()
    if not agent: raise HTTPException(status_code=500, detail="Agent not initialized")
    return agent.execute_level_4(scope)

@router.post("/level5", response_model=Level5Output)
async def run_level5(scope: Level0Output):
    agent = get_agent()
    if not agent: raise HTTPException(status_code=500, detail="Agent not initialized")
    return agent.execute_level_5(scope)

@router.post("/level6", response_model=Level6Output)
async def run_level6(payload: Level6Request):
    agent = get_agent()
    if not agent: raise HTTPException(status_code=500, detail="Agent not initialized")
    return agent.execute_level_6(payload.scope, payload.reqs, payload.risk)
