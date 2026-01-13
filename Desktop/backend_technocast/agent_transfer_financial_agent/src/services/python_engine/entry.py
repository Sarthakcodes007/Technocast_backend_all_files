import sys
import json
import argparse
import os

# Ensure the current directory is in sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from agent import run_agent
except ImportError:
    # If running from parent directory or other context
    from src.services.python_engine.agent import run_agent

def main():
    parser = argparse.ArgumentParser(description='Run Paisa Agent')
    parser.add_argument('--query', type=str, required=True, help='Investment query')
    parser.add_argument('--geography', type=str, default='india', help='Geography')
    parser.add_argument('--time_horizon', type=str, default='mid', help='Time horizon')
    
    args = parser.parse_args()
    
    try:
        # Suppress logging to stdout to avoid polluting JSON output
        # (Assuming run_agent prints logs to stderr or we can redirect them)
        # We'll just rely on run_agent returning the result.
        
        result = run_agent(args.query, args.geography, args.time_horizon)
        
        # Ensure result is JSON serializable
        print(json.dumps(result))
    except Exception as e:
        error_response = {"error": str(e)}
        print(json.dumps(error_response))
        sys.exit(1)

if __name__ == "__main__":
    main()
