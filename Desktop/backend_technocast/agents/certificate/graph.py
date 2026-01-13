from langgraph.graph import StateGraph
from typing import TypedDict
from .agent import llm
from .tools import tavily_search
import json
import re
from .utils import extract_json


class AgentState(TypedDict):
    technology: str
    domains: list
    raw_results: str
    certifications: list
  # or same file

def classify_domain(state: AgentState):
    prompt = f"""
    Classify the following technology into relevant domains.
    Examples: Cloud, Medical, Energy, AI, Hardware, Cybersecurity.

    Technology: {state['technology']}

    Return ONLY a JSON array of strings.
    Example: ["Energy", "Hardware"]
    """

    response = llm.invoke(prompt)
    domains = extract_json(response.content)

    if not isinstance(domains, list):
        raise ValueError("Domain classification did not return a list")

    return {"domains": domains}

def discover_certifications(state: AgentState):
    query = f"""
    certifications and regulatory standards required for
    {state['technology']} market access
    """

    tavily_response = tavily_search(query)

    return {
        "raw_results": tavily_response["results"]
    }

def extract_and_rank(state: AgentState):
    sources_text = ""
    for r in state["raw_results"]:
        sources_text += f"\nSOURCE URL: {r['url']}\nCONTENT: {r['content']}\n"

    prompt = f"""
    From the sources below, extract relevant certifications
    for {state['technology']}.

    For each certification, return:
    - name
    - issuer
    - category
    - relevance
    - confidence (0–1)
    - source_url (the most relevant URL)

    Sources:
    {sources_text}

    Return ONLY a JSON array.
    """

    response = llm.invoke(prompt)
    certifications = extract_json(response.content)

    normalized = []
    for cert in certifications:
        normalized.append({
            "name": cert.get("name", "Unknown"),
            "issuer": cert.get("issuer", "Unknown"),
            "category": cert.get("category", "Unknown"),
            "relevance": cert.get("relevance", ""),
            "confidence": float(cert.get("confidence", 0.7)),
            "source": cert.get(
                "source_url",
                "Derived from Tavily web results"
            )
        })

    return {"certifications": normalized}


def build_graph():
    graph = StateGraph(AgentState)

    graph.add_node("classify_domain", classify_domain)
    graph.add_node("discover_certifications", discover_certifications)
    graph.add_node("extract_and_rank", extract_and_rank)

    graph.set_entry_point("classify_domain")
    graph.add_edge("classify_domain", "discover_certifications")
    graph.add_edge("discover_certifications", "extract_and_rank")
    graph.set_finish_point("extract_and_rank")

    return graph.compile()
