
import os
import sys
from .agent import run_agent
from dotenv import load_dotenv
from pathlib import Path

# Load env
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

def test_integration():
    print("Starting End-to-End Integration Test (Topic Search: Anti Drone Systems)...")
    
    query = "Anti Drone Systems"
    geo = "global"
    horizon = "mid"
    
    print(f"Running agent for query: {query}")
    result = run_agent(query, geo, horizon)
    
    # Check Status
    if result.get("status") == "failed":
        print("❌ Agent Failed!")
        print(f"Error: {result.get('error')}")
        print(result.get("traceback"))
        return

    print("✅ Agent Run Completed Successfully")
    
    # Verify Entity Fix (Related Tickers)
    entity = result.get("entity", {})
    print(f"Entity Canonical Name: {entity.get('canonical_name')}")
    print(f"Entity Type: {entity.get('entity_type')}")
    print(f"Ticker: {entity.get('ticker')}")
    print(f"Related Tickers: {entity.get('related_tickers')}")
    if entity.get("ticker_proxy"):
        print(f"✅ Ticker Proxy Active: {entity.get('ticker_proxy')}")
    
    # Verify Market Data (Should use proxy)
    market = result.get("market_data", {})
    if market.get("history"):
         print(f"✅ Market Data Found for {market.get('latest_price')}")
    else:
         print(f"⚠️ Market Data Empty")

    # Verify Research Relevance
    research = result.get("research_data", {})
    papers = research.get("top_papers", [])
    print(f"Research Papers Found: {len(papers)}")
    for p in papers[:2]:
        print(f"   - {p['title']}")

if __name__ == "__main__":
    test_integration()
