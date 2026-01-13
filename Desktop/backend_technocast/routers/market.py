from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.market.agent import MarketAnalysisAgent
from agents.market.models import Level0Output, Level1Output, Level2Output, Level3Output, Level4Output, Level5Output, Level6Output

router = APIRouter(prefix="/market", tags=["Market Analysis Agent"])

class MarketQuery(BaseModel):
    query: str

@router.post("/analyze")
async def analyze_market(request: MarketQuery):
    try:
        agent = MarketAnalysisAgent()
        topic = request.query
        
        # Level 0: Scope
        l0: Level0Output = agent.execute_level_0(topic)
        
        # Level 1: Requirements
        l1: Level1Output = agent.execute_level_1(l0)
        
        # Level 2: Supply Chain
        l2: Level2Output = agent.execute_level_2(l0, l1)
        
        # Level 3: Timeline
        l3: Level3Output = agent.execute_level_3(l0)
        
        # Level 4: IP & Standards
        l4: Level4Output = agent.execute_level_4(l0)
        
        # Level 5: Risk
        l5: Level5Output = agent.execute_level_5(l0)
        
        # Level 6: Final Report
        l6: Level6Output = agent.execute_level_6(l0, l1, l5)
        
        return {
            "level0": l0.model_dump(),
            "level1": l1.model_dump(),
            "level2": l2.model_dump(),
            "level3": l3.model_dump(),
            "level4": l4.model_dump(),
            "level5": l5.model_dump(),
            "level6": l6.model_dump()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
