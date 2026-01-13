import os
from .tools import google_patent_search
from google import genai

# Create Gemini client (gets API key from GEMINI_API_KEY env variable)
client = genai.Client()

def gemini_query(prompt: str) -> str:
    """
    Sends a prompt to Gemini and returns the text response.
    """
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        # .text may contain leading/trailing whitespace (strip for good measure)
        return response.text.strip()
    except Exception as e:
        # fallback to error message
        return f"Gemini API error: {e}"

# ------------------ Nodes ------------------

def planner_node(state):
    # Force summary if we've done enough iterations to avoid recursion limit
    if state['iteration'] >= 3:
        state["decision"] = "SUMMARIZE"
        return state

    prompt = f"""You are a patent research agent.

User prompt:
{state['user_prompt']}

Current iteration: {state['iteration']}
Current patents found: {len(state['patents'])}

Decide the next action.
Choose ONE:
- SEARCH
- REFINE_QUERY
- SUMMARIZE
- STOP
"""
    decision = gemini_query(prompt).strip().upper()
    state["decision"] = decision
    return state

def search_node(state):
    patents = google_patent_search(state["search_query"])
    # Add only patents not already present (avoid duplicate summaries)
    seen_patents = {(p.get("patent_number"), p.get("title")) for p in state["patents"]}
    for p in patents:
        if (p.get("patent_number"), p.get("title")) not in seen_patents:
            state["patents"].append(p)
    state["iteration"] += 1
    return state

def refine_query_node(state):
    prompt = f"""Refine the following search query to be more specific for a patent search in India.

Original query:
{state['search_query']}
"""
    refined = gemini_query(prompt).strip()
    # Edge case: don't accept a totally empty refinement
    if refined:
        state["search_query"] = refined
    return state

def summarize_node(state):
    summaries = []

    # Summarize each patent individually using Gemini
    if not state["patents"]:
        state["summaries"] = []
        return state

    for p in state["patents"]:
        prompt = f"""You are an AI assistant. Summarize the following patent information in 2 concise lines suitable for a technical audience.

Title: {p.get('title', '')}
Abstract: {p.get('abstract', '')}

Only output the summary, no preamble.
"""
        summary = gemini_query(prompt)
        summaries.append({
            "title": p.get("title", ""),
            "patent_number": p.get("patent_number", ""),
            "date": p.get("date", ""),
            "summary": summary,
            "link": p.get("link", "")
        })

    state["summaries"] = summaries
    return state
