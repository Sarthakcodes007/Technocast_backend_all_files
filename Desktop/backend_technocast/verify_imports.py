import sys
import os

# Add root to path
sys.path.append(os.getcwd())

print("Verifying imports...")

try:
    print("Checking Financial...")
    from routers import financial
    print("PASS: Financial Router")
except Exception as e:
    print(f"FAIL: Financial Router - {e}")

try:
    print("Checking Existing Work...")
    from routers import existing
    from agents.existing.graph.workflow import build_graph
    print("PASS: Existing Work Router & Graph")
except Exception as e:
    print(f"FAIL: Existing Work - {e}")

try:
    print("Checking Patent...")
    from routers import patent
    from agents.patent.graph import app
    print("PASS: Patent Router & Graph")
except Exception as e:
    print(f"FAIL: Patent - {e}")

try:
    print("Checking Market...")
    from routers import market
    from agents.market.agent import MarketAnalysisAgent
    print("PASS: Market Router & Agent")
except Exception as e:
    print(f"FAIL: Market - {e}")

try:
    print("Checking Research...")
    from routers import research
    from agents.research.graph import build_graph
    print("PASS: Research Router & Graph")
except Exception as e:
    print(f"FAIL: Research - {e}")

try:
    print("Checking Certificate...")
    from routers import certificate
    from agents.certificate.graph import build_graph
    print("PASS: Certificate Router & Graph")
except Exception as e:
    print(f"FAIL: Certificate - {e}")

try:
    print("Checking Procurement...")
    from routers import procurement
    from agents.procurement.agent import run_agent
    print("PASS: Procurement Router & Agent")
except Exception as e:
    print(f"FAIL: Procurement - {e}")

try:
    print("Checking Timeline...")
    from routers import timeline
    from agents.timeline.agent import run_timeline_agent
    print("PASS: Timeline Router & Agent")
except Exception as e:
    print(f"FAIL: Timeline - {e}")

print("Verification Complete.")
