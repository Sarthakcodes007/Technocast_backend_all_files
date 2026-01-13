from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from .agent import run_agent

app = FastAPI(title="PAISA Agent API")

# Allow CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    query: str
    geography: str = "india"
    time_horizon: str = "mid"

@app.post("/analyze")
async def analyze(request: QueryRequest):
    try:
        result = run_agent(request.query, request.geography, request.time_horizon)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/")
def read_root():
    return {"message": "PAISA Agent API is running. Go to http://localhost:5175 to use the frontend."}
