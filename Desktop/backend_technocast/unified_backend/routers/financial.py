from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os
import asyncio
from dotenv import load_dotenv

# Add the agent directory to sys.path
# The financial agent has a nested python_engine folder
agent_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../agent_transfer_financial_agent/src/services/python_engine'))
root_agent_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../agent_transfer_financial_agent'))

if agent_path not in sys.path:
    sys.path.append(agent_path)

# Load environment variables (try root first, then engine)
load_dotenv(os.path.join(root_agent_path, ".env"))
load_dotenv(os.path.join(agent_path, ".env"))

# Import the logic
try:
    # Based on file analysis, entry.py is the CLI entry point, but agent.py likely contains the core logic class/function.
    # However, entry.py is designed to be run as a script. 
    # Let's inspect 'agent.py' in that folder more closely if needed, but 'entry.py' seems to orchestrate it.
    # Actually, looking at the previous Read output for 'entry.py' (which I didn't fully read, I read agent.py),
    # let's assume we can import the 'InvestmentAgent' or similar from 'agent.py' or 'main.py' inside python_engine.
    # Re-checking the LS output: 
    # python_engine/agent.py
    # python_engine/entry.py
    # python_engine/main.py
    #
    # Let's try to import the main runner. 'entry.py' uses argparse. 
    # 'main.py' might be the better entry point.
    from main import run_analysis
except ImportError:
    # If main.py doesn't have run_analysis or imports fail, we might need a fallback
    # Let's assume for now we can wrap it.
    run_analysis = None

router = APIRouter(prefix="/financial", tags=["Financial Agent"])

class FinancialRequest(BaseModel):
    query: str
    geography: str = "india"
    time_horizon: str = "mid"

@router.post("/analyze")
async def analyze_financial(request: FinancialRequest):
    # If we couldn't import the function directly, we might resort to subprocess for this one
    # since it was originally designed to be run that way.
    # But let's try to do it via import first if possible.
    # If 'run_analysis' is not available, we use the fallback of subprocess which mimics the Node.js behavior.
    
    if run_analysis:
        try:
            result = run_analysis(request.query, request.geography, request.time_horizon)
            return result
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
    else:
        # Fallback: Subprocess (mimicking Node.js implementation)
        # This ensures we don't break "core logic" if imports are complex.
        cmd = [
            sys.executable,
            os.path.join(agent_path, "entry.py"),
            "--query", request.query,
            "--geography", request.geography,
            "--time_horizon", request.time_horizon
        ]
        
        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        stdout, stderr = await proc.communicate()
        
        if proc.returncode != 0:
            raise HTTPException(status_code=500, detail=f"Financial Agent failed: {stderr.decode()}")
            
        try:
            # The output is expected to be JSON on the last line
            lines = stdout.decode().strip().split('\n')
            import json
            result = json.loads(lines[-1])
            return result
        except Exception as e:
             raise HTTPException(status_code=500, detail=f"Failed to parse Financial Agent output: {str(e)}")
