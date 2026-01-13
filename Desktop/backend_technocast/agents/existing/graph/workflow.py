from langgraph.graph import StateGraph
from typing import TypedDict, List
from agents.existing.agents.prompt_parser_agent import parse_prompt
from agents.existing.agents.discovery_agent import discover_companies
from agents.existing.agents.verification_agent import verify_and_enrich
from agents.existing.utils.ranking import rank_companies
from agents.existing.schemas.prompt_schema import PromptSchema
from agents.existing.schemas.company_schema import CompanySchema

class GraphState(TypedDict, total=False):
    user_prompt: str
    parsed_prompt: PromptSchema
    candidates: list
    verified: List[CompanySchema]
    final: List[CompanySchema]
    
def input_node(state: GraphState):
    return {"user_prompt": state["user_prompt"]}

def build_graph():
    graph = StateGraph(GraphState)

    graph.add_node("parse_prompt", lambda s: {"parsed_prompt": parse_prompt(s["user_prompt"])})
    graph.add_node("discover", lambda s: {"candidates": discover_companies(s["parsed_prompt"])})
    graph.add_node(
        "verify",
        lambda s: {
            "verified": [
                verify_and_enrich(c, s["parsed_prompt"])
                for c in s["candidates"]
            ]
        }
    )
    graph.add_node("rank", lambda s: {"final": rank_companies(s["verified"])})

    graph.add_node("input", input_node)
    graph.set_entry_point("input")

    graph.add_edge("input", "parse_prompt")

    graph.add_edge("parse_prompt", "discover")
    graph.add_edge("discover", "verify")
    graph.add_edge("verify", "rank")

    graph.set_finish_point("rank")

    return graph.compile()
