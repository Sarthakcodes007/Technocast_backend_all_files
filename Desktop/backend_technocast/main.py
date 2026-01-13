from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import financial, existing, patent, market, research, certificate, procurement, timeline, forecasting
import uvicorn
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Technocast Unified Backend")

# Allow CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(financial.router)
app.include_router(existing.router)
app.include_router(patent.router)
app.include_router(market.router)
app.include_router(research.router)
app.include_router(certificate.router)
app.include_router(procurement.router)
app.include_router(timeline.router)
app.include_router(forecasting.router)

@app.get("/")
def root():
    return {"message": "Technocast Unified Backend Running"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
