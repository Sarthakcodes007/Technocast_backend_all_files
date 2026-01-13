
import os
import sys
import json
from .agent import run_agent
from dotenv import load_dotenv
from pathlib import Path

# Load env
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

def test_integration():
    print("Starting End-to-End Integration Test (Backend Logic)...")
    
    query = "Apple"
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
    
    # Check Data Sections
    sections = [
        ("semantic", "Semantic Analysis"),
        ("entity", "Entity Resolution"),
        ("market_data", "Market Data"),
        ("news_data", "News Data"),
        ("research_data", "Research Data"),
        ("patent_data", "Patent Data"),
        ("web_data", "Web Intelligence (Restored Node)"),
        ("final_briefing", "Final Briefing")
    ]
    
    for key, name in sections:
        data = result.get(key)
        if data:
            count = len(data) if isinstance(data, (list, dict)) else "Present"
            print(f"✅ {name}: Present ({count} items/fields)")
            
            # Specific checks
            if key == "web_data":
                sources = data.get("sources", [])
                print(f"   - Sources found: {len(sources)}")
                if len(sources) > 0:
                    print(f"   - First source: {sources[0]}")
                scrapes = data.get("deep_scrapes", [])
                print(f"   - Deep scrapes: {len(scrapes)}")
        else:
            print(f"⚠️ {name}: MISSING or Empty")

    # Save output for inspection
    with open("backend_integration_result.json", "w") as f:
        json.dump(result, f, indent=2, default=str)
    print("\nFull result saved to backend_integration_result.json")

if __name__ == "__main__":
    test_integration()
