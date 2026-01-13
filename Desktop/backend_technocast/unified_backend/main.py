from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import certificate, existing_work, patent, financial, market, bom, timeline, research
import os
from dotenv import load_dotenv

# Load environment variables
# Note: Agents might have their own .env files. 
# It's better to ensure they are loaded when their modules are imported.
# However, for global configs, we can load a root .env if it exists.
load_dotenv()

app = FastAPI(
    title="Technocast Unified Backend",
    description="Unified API for 8 Intelligence Agents",
    version="1.0.0"
)

# CORS Configuration
origins = [
    "http://localhost:3000",  # React default port
    "http://localhost:5173",  # Vite default port
    "*",                      # Allow all for development
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(certificate.router)
app.include_router(existing_work.router)
app.include_router(patent.router)
app.include_router(financial.router)
app.include_router(market.router)
app.include_router(bom.router)
app.include_router(timeline.router)
app.include_router(research.router)

@app.get("/")
async def root():
    return {"message": "Welcome to Technocast Unified Agent API"}

@app.get("/health")
async def health_check():
    return {"status": "ok", "agents_loaded": 8}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
