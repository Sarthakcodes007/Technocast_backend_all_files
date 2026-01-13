from typing import Dict, Any
from research_agent.graph import build_graph

class ResearchAgentAdapter:
    def __init__(self):
        self.app = build_graph()
        
    def run(self, query: str) -> Dict[str, Any]:
        """
        Runs the Research Agent pipeline.
        Returns: {
            "papers": [...],
            "subtopics": [...],
            "keywords": [...]
        }
        """
        print(f"[ResearchAdapter] Running for: {query}")
        try:
            result = self.app.invoke({"query": query, "errors": []})
            return {
                "papers": result.get("results", []),
                "subtopics": result.get("subtopics", []),
                "keywords": result.get("keywords", [])
            }
        except Exception as e:
            print(f"[ResearchAdapter] Error: {e}")
            return {"papers": [], "error": str(e)}
