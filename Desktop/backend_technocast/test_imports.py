import sys
import os

cwd = os.getcwd()

print("Testing Financial Agent Import...")
financial_path = os.path.join(cwd, 'agent_transfer_financial_agent', 'src', 'services', 'python_engine')
sys.path.insert(0, financial_path)
try:
    import agent
    print("SUCCESS: Financial Agent imported")
except ImportError as e:
    print(f"FAILURE: Financial Agent import failed: {e}")
except Exception as e:
    print(f"FAILURE: Financial Agent other error: {e}")
finally:
    if financial_path in sys.path:
        sys.path.remove(financial_path)

print("\nTesting Existing Work Agent Import...")
existing_path = os.path.join(cwd, 'Existing_work_agent', 'Existing')
sys.path.insert(0, existing_path)
try:
    # Existing work agent imports 'from agents...', 'from graph...'
    from graph.workflow import build_graph
    print("SUCCESS: Existing Work Agent imported")
except ImportError as e:
    print(f"FAILURE: Existing Work Agent import failed: {e}")
except Exception as e:
    print(f"FAILURE: Existing Work Agent other error: {e}")
finally:
    if existing_path in sys.path:
        sys.path.remove(existing_path)

print("\nTesting Patent Agent Import...")
patent_path = os.path.join(cwd, 'Patent_agent', 'Patent_agent')
sys.path.insert(0, patent_path)
try:
    # Patent agent has graph.py
    import graph
    print("SUCCESS: Patent Agent imported")
except ImportError as e:
    print(f"FAILURE: Patent Agent import failed: {e}")
except Exception as e:
    print(f"FAILURE: Patent Agent other error: {e}")
finally:
    if patent_path in sys.path:
        sys.path.remove(patent_path)
