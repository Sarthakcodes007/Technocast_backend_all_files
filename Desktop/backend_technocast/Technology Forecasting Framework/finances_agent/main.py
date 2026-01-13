import json
import sys
import os

# Ensure we can import modules from the current directory
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from agent import FinancialAgent

def main():
    agent = FinancialAgent()
    
    print("Welcome to the Financial & Ecosystem Intelligence Agent.")
    print("Enter a query (Technology or Company), or 'exit' to quit.")
    
    while True:
        try:
            query = input("\nQuery: ").strip()
            if query.lower() in ['exit', 'quit']:
                break
            
            if not query:
                continue
                
            result = agent.run(query)
            
            # Pretty print JSON
            print("\n=== AGENT OUTPUT ===")
            print(json.dumps(result.model_dump(), indent=2, default=str))
            print("====================")
            
        except Exception as e:
            print(f"\nError: {e}")

if __name__ == "__main__":
    main()
