import requests
import os
from dotenv import load_dotenv

load_dotenv()

SERPAPI_KEY = os.getenv("SERPAPI_KEY")

def google_patent_search(query: str, num_results=10):
    """
    Search Google Patents via SerpAPI.

    Possible error: HTTP 400 Client Error.
    The code will raise a 400 error if the SerpAPI key is missing/invalid,
    or if the query sent is not accepted by SerpAPI.
    Common reasons:
        - SERPAPI_KEY environment variable not set correctly (is it named "SERPAPI_KEY" in your .env?).
        - Query string is malformed or blank.
        - API quota exceeded.

    Returns:
        List of dicts representing patents.
    """
    if not SERPAPI_KEY:
        raise ValueError(
            "SERPAPI_KEY not found. Please ensure you set the SERPAPI_KEY environment variable in your .env file."
        )

    # Check for Error Messages in Query (e.g. from LLM failure)
    if "error" in query.lower() and ("429" in query or "quota" in query.lower()):
        print(f"[PatentTool] Warning: Received error message as query: {query}")
        return []

    params = {
        "engine": "google_patents",
        "q": query,
        "num": num_results,
        "api_key": SERPAPI_KEY,
        "country": "IN"
    }

    try:
        response = requests.get("https://serpapi.com/search", params=params)
        response.raise_for_status()
    except Exception as e:
        print(f"[PatentTool] Error searching SerpApi: {e}")
        # Return empty list instead of crashing, so pipeline continues
        return []

    try:
        results = response.json().get("organic_results", [])
    except:
        return []

    patents = []

    for r in results:
        patents.append({
            "title": r.get("title", ""),
            "patent_number": r.get("publication_number", ""),
            "date": r.get("publication_date", ""),
            "abstract": r.get("snippet", ""),
            "link": r.get("link", "")
        })

    return patents
