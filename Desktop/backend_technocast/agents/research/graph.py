from typing import TypedDict, List
from langgraph.graph import StateGraph, END
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage
from .models import QueryState, Paper
from .utils import dedupe_papers, get_env
from .sources.arxiv import search_arxiv
from .sources.crossref import search_crossref
from .sources.semantic_scholar import search_semantic_scholar
from .sources.serpapi_scholar import search_serpapi_scholar
import os


class GraphState(TypedDict):
    query: str
    subtopics: List[str]
    keywords: List[str]
    results: List[dict]
    downloads: List[str]
    errors: List[str]


def _gemini():
    key = get_env("GEMINI_API_KEY")
    if not key:
        return None
    model = get_env("GEMINI_MODEL") or "gemini-2.0-flash"
    try:
        return ChatGoogleGenerativeAI(model=model, api_key=key, temperature=0)
    except Exception:
        try:
            return ChatGoogleGenerativeAI(model="gemini-2.0-flash", api_key=key, temperature=0)
        except Exception:
            return None


def decompose(state: GraphState) -> GraphState:
    use_gemini = (get_env("USE_GEMINI") or "1") != "0"
    llm = _gemini() if use_gemini else None
    subs = []
    keys = []
    if llm:
        try:
            prompt = (
                "Break down the topic into 6-10 subtopics and 10-20 search keywords. "
                "Return two lines, first subtopics comma-separated, second keywords comma-separated. "
                f"Topic: {state['query']}"
            )
            msg = llm.invoke([HumanMessage(content=prompt)])
            lines = (msg.content or "").splitlines()
            if lines:
                subs = [x.strip() for x in lines[0].split(",") if x.strip()]
            if len(lines) > 1:
                keys = [x.strip() for x in lines[1].split(",") if x.strip()]
        except Exception as e:
            txt = str(e)
            if "RESOURCE_EXHAUSTED" in txt or "429" in txt:
                pass
            else:
                state["errors"].append(f"gemini:{e}")
    else:
        base = state["query"]
        words = [w for w in base.replace("/", " ").replace("-", " ").split() if len(w) > 2]
        subs = [base] + words[:8]
        variants = []
        for w in words:
            variants.extend([w, f"{w} research", f"{w} review", f"{w} survey", f"{w} applications"])
        keys = list(dict.fromkeys(variants))[:20]
    return {**state, "subtopics": subs, "keywords": keys}


def search_sources(state: GraphState) -> GraphState:
    queries = [state["query"]] + state.get("subtopics", []) + state.get("keywords", [])
    qset = []
    for q in queries:
        if q and q not in qset:
            qset.append(q)
    max_q = int(get_env("MAX_QUERY_VARIANTS") or "12")
    results = []
    use_semantic = (get_env("USE_SEMANTIC_SCHOLAR") or ("1" if get_env("SEMANTIC_SCHOLAR_API_KEY") else "0")) != "0"
    for q in qset[:max_q]:
        try:
            results += search_arxiv(q, 12)
        except Exception as e:
            state["errors"].append(f"arxiv:{q}:{e}")
        try:
            results += search_crossref(q, 12)
        except Exception as e:
            state["errors"].append(f"crossref:{q}:{e}")
        if use_semantic:
            try:
                results += search_semantic_scholar(q, 12)
            except Exception as e:
                txt = str(e)
                if "429" in txt:
                    pass
                else:
                    state["errors"].append(f"semantic_scholar:{q}:{e}")
        try:
            results += search_serpapi_scholar(q, 12)
        except Exception as e:
            state["errors"].append(f"serpapi_scholar:{q}:{e}")
    results = dedupe_papers(results)
    return {**state, "results": results}


def build_graph():
    g = StateGraph(GraphState)
    g.add_node("decompose", decompose)
    g.add_node("search", search_sources)
    g.add_edge("decompose", "search")
    g.set_entry_point("decompose")
    g.add_edge("search", END)
    return g.compile()

