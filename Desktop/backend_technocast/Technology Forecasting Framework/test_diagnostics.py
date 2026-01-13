
import sys
import os
import traceback
from pipeline.patent_adapter import PatentAgentAdapter
from pipeline.bom_adapter import BOMAgentAdapter
from pipeline.financial_adapter import FinancialAgentAdapter
from pipeline.market_adapter import MarketAgentAdapter

def test_bom():
    print("\n--- Testing BOM Agent ---")
    try:
        adapter = BOMAgentAdapter()
        res = adapter.run("Solid State Batteries")
        print(f"Result Keys: {list(res.keys())}")
        if "error" in res:
            print(f"ERROR: {res['error']}")
        else:
            print("Success (Partial Content):", str(res)[:200])
    except Exception as e:
        traceback.print_exc()

def test_financial():
    print("\n--- Testing Financial Agent ---")
    try:
        adapter = FinancialAgentAdapter()
        res = adapter.run("Solid State Batteries")
        print(f"Result Keys: {list(res.keys())}")
        if "error" in res:
            print(f"ERROR: {res['error']}")
        else:
            print("Success (Partial Content):", str(res)[:200])
    except Exception as e:
        traceback.print_exc()

if __name__ == "__main__":
    test_bom()
    test_financial()
