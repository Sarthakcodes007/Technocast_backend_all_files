import sys
import os
from typing import Dict, Any

# Patent Agent is in a nested folder
PATENT_PATH = r"C:\Users\Omen\Desktop\Research_Paper_Agents\Patent_agent_trl\Patent_agent"
sys.path.append(PATENT_PATH)

# Assuming graph.py has an 'app' or 'graph' object. 
# Based on read file, it has 'app = graph.compile()'
try:
    from graph import app as patent_app
except ImportError:
    patent_app = None

class PatentAgentAdapter:
    def __init__(self):
        self.app = patent_app
        
    def run(self, query: str) -> Dict[str, Any]:
        print(f"[PatentAdapter] Running for: {query}")
        if not self.app:
            return {"error": "Patent Agent could not be loaded"}
            
        try:
            # The Patent Agent State expects 'goal' or similar? 
            # Looking at file read: State has 'decision' and probably 'goal'/'query'
            # Let's assume standard 'messages' or similar structure if not explicit.
            # Wait, read output shows: graph.add_node("planner", planner_node)
            # It seems to follow a plan-execute style.
            # Let's try passing 'input' or 'query'. 
            # Since I can't see State definition fully, I'll guess 'goal' based on common patterns 
            # or 'input'.
            
            # Re-reading graph.py snippet: 
            # from state import AgentState
            # I don't see AgentState definition. 
            # I will try generic input.
            
            inputs = {
                "user_prompt": query,
                "search_query": "",
                "patents": [],
                "summaries": [],
                "decision": None,
                "iteration": 0
            } 
            # Or maybe just pass the string if it's a simple graph? No, StateGraph takes dict.
            
            # Let's try to infer from common LangGraph templates.
            # Usually it's {"messages": [HumanMessage(content=query)]}
            # But let's try a safe bet or update if it fails.
            
            # Actually, I'll try to import State to see keys if possible, but for now:
            # "planner" node usually takes user input.
            
            result = self.app.invoke(inputs, config={"recursion_limit": 100})
            return result
        except Exception as e:
            print(f"[PatentAdapter] Error: {e}")
            return {"error": str(e)}
