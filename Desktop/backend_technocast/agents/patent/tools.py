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

    params = {
        "engine": "google_patents",
        "q": query,
        "num": num_results,
        "api_key": SERPAPI_KEY,
        "country": "IN"
    }

    response = requests.get("https://serpapi.com/search", params=params)

    # Check for errors and provide user-friendly info if bad request
    try:
        response.raise_for_status()
    except requests.exceptions.HTTPError as e:
        raise RuntimeError(
            f"SERPAPI request failed ({response.status_code}): {response.text}\n"
            "Check that your API key is valid and that your query is not malformed."
        ) from e

    results = response.json().get("organic_results", [])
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
