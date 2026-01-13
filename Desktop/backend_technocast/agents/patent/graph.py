from langgraph.graph import StateGraph, END
from .state import AgentState
from .nodes import planner_node, search_node, refine_query_node, summarize_node

graph = StateGraph(AgentState)

graph.add_node("planner", planner_node)
graph.add_node("search", search_node)
graph.add_node("refine", refine_query_node)
graph.add_node("summarize", summarize_node)

graph.set_entry_point("planner")

def route(state):
    if state["decision"] == "SEARCH":
        return "search"
    if state["decision"] == "REFINE_QUERY":
        return "refine"
    if state["decision"] == "SUMMARIZE":
        return "summarize"
    return END

graph.add_conditional_edges("planner", route)

graph.add_edge("search", "planner")
graph.add_edge("refine", "planner")
graph.add_edge("summarize", END)

app = graph.compile()
