import os
import requests
import xml.etree.ElementTree as ET
from typing import List, Dict, Any
from dotenv import load_dotenv

load_dotenv()

# --- Search Tools ---
def search_web(query: str, num_results: int = 5) -> List[Dict[str, Any]]:
    """
    Searches the web using Tavily (Preferred) or SerpAPI/Google (Fallback).
    """
    # 1. Try Tavily first
    tavily_key = os.getenv("TAVILY_API_KEY")
    if tavily_key:
        print("--- Using Tavily Search ---")
        url = "https://api.tavily.com/search"
        payload = {
            "api_key": tavily_key,
            "query": query,
            "search_depth": "advanced",
            "include_answer": True,
            "max_results": num_results
        }
        try:
            resp = requests.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            results = data.get("results", [])
            # Add the 'answer' as a special result if present
            final_results = []
            if data.get("answer"):
                final_results.append({
                    "title": "Tavily AI Summary",
                    "link": "https://tavily.com",
                    "snippet": data["answer"]
                })
            
            for r in results:
                final_results.append({
                    "title": r.get("title"),
                    "link": r.get("url"),
                    "snippet": r.get("content")
                })
            return final_results
        except Exception as e:
            print(f"Tavily Search failed: {e}")
            # Fall through to next provider

    # 2. Fallback to SerpAPI
    serpapi_key = os.getenv("SERPAPI_KEY")
    if serpapi_key:
        url = "https://serpapi.com/search"
        params = {
            "q": query,
            "api_key": serpapi_key,
            "num": num_results
        }
        try:
            resp = requests.get(url, params=params)
            resp.raise_for_status()
            results = resp.json().get("organic_results", [])
            return [{"title": r.get("title"), "link": r.get("link"), "snippet": r.get("snippet")} for r in results]
        except Exception as e:
            print(f"SerpAPI failed: {e}")
            return []
    
    # Fallback or other providers could go here
    return []

# --- News Tools ---
def search_news(query: str) -> List[Dict[str, Any]]:
    """
    Searches news using NewsAPI or others.
    """
    news_key = os.getenv("NEWSAPI_API_KEY") or os.getenv("NEWS_API_KEY_1")
    if news_key:
        url = "https://newsapi.org/v2/everything"
        params = {
            "q": query,
            "apiKey": news_key,
            "language": "en",
            "sortBy": "relevancy",
            "pageSize": 5
        }
        try:
            resp = requests.get(url, params=params)
            resp.raise_for_status()
            articles = resp.json().get("articles", [])
            return [{"title": a.get("title"), "url": a.get("url"), "source": a.get("source", {}).get("name"), "description": a.get("description")} for a in articles]
        except Exception as e:
            print(f"NewsAPI failed: {e}")
            return []
            
    return []

# --- Academic/Paper Tools ---
def search_arxiv(query: str, max_results: int = 5) -> List[Dict[str, Any]]:
    """
    Searches arXiv and returns structured data.
    """
    url = "http://export.arxiv.org/api/query"
    params = {
        "search_query": f"all:{query}",
        "start": 0,
        "max_results": max_results
    }
    try:
        resp = requests.get(url, params=params)
        resp.raise_for_status()
        
        root = ET.fromstring(resp.content)
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        
        results = []
        for entry in root.findall('atom:entry', ns):
            title = entry.find('atom:title', ns).text.replace('\n', ' ').strip()
            summary = entry.find('atom:summary', ns).text.replace('\n', ' ').strip()
            link = entry.find('atom:id', ns).text.strip()
            results.append({
                "title": title,
                "summary": summary[:200] + "...",
                "url": link,
                "source": "arXiv"
            })
        return results
    except Exception as e:
        print(f"arXiv failed: {e}")
        return []

def search_crossref(query: str, rows: int = 3) -> List[Dict[str, Any]]:
    url = "https://api.crossref.org/works"
    params = {"query": query, "rows": rows}
    try:
        resp = requests.get(url, params=params)
        resp.raise_for_status()
        items = resp.json().get("message", {}).get("items", [])
        return [{"title": i.get("title", [""])[0], "doi": i.get("DOI"), "publisher": i.get("publisher")} for i in items]
    except Exception as e:
        print(f"Crossref failed: {e}")
        return []
