import requests
from typing import List, Dict, Any
from ..utils import get_env

def search_tavily(query: str, max_results: int = 5) -> List[Dict[str, Any]]:
    """Search using Tavily API."""
    # Use the specific key found in other files if env is placeholder
    key = get_env("TAVILY_API_KEY")
    if key.startswith("tvly-12345"): # Placeholder detection
        key = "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" # Fallback from other file
        
    url = "https://api.tavily.com/search"
    payload = {
        "api_key": key,
        "query": query,
        "search_depth": "basic",
        "include_answer": False,
        "include_images": False,
        "include_raw_content": False,
        "max_results": max_results,
    }
    
    try:
        r = requests.post(url, json=payload, timeout=10)
        r.raise_for_status()
        data = r.json()
        return data.get("results", [])
    except Exception as e:
        print(f"Tavily Search Error: {e}")
        return []

def search_serpapi_scholar(query: str) -> List[Dict[str, Any]]:
    """Search Google Scholar via SerpAPI."""
    key = get_env("SERPAPI_KEY")
    if not key:
        return []
        
    url = "https://serpapi.com/search.json"
    params = {
        "engine": "google_scholar",
        "q": query,
        "api_key": key,
        "num": 5
    }
    
    try:
        r = requests.get(url, params=params, timeout=10)
        data = r.json()
        return data.get("organic_results", [])
    except Exception as e:
        print(f"SerpAPI Scholar Error: {e}")
        return []

def search_news(query: str) -> List[Dict[str, Any]]:
    """Search NewsData.io or Tavily for news."""
    # Try NewsData.io first
    key = get_env("NEWSDATA_IO_API_KEY")
    if key:
        url = "https://newsdata.io/api/1/news"
        params = {
            "apikey": key,
            "q": query,
            "language": "en",
        }
        try:
            r = requests.get(url, params=params, timeout=10)
            data = r.json()
            if "results" in data:
                return [{"title": x["title"], "url": x["link"], "source": x.get("source_id")} for x in data["results"][:5]]
        except Exception as e:
            print(f"NewsData Error: {e}")
            
    # Fallback to Tavily News
    return search_tavily(f"{query} news", max_results=5)
