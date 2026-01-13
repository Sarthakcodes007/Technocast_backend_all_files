import requests
import feedparser
from typing import List, Dict


def search_arxiv(query: str, max_results: int = 25) -> List[Dict]:
    url = "http://export.arxiv.org/api/query"
    params = {
        "search_query": f"all:{query}",
        "start": 0,
        "max_results": max_results,
        "sortBy": "relevance",
        "sortOrder": "descending",
    }
    r = requests.get(url, params=params, timeout=30)
    r.raise_for_status()
    feed = feedparser.parse(r.text)
    out = []
    for e in feed.entries:
        pdf_url = None
        for link in e.get("links", []):
            if link.get("type") == "application/pdf":
                pdf_url = link.get("href")
                break
        authors = [a.name for a in e.get("authors", [])] if e.get("authors") else []
        out.append(
            {
                "id": e.get("id"),
                "title": e.get("title"),
                "abstract": e.get("summary"),
                "authors": authors,
                "venue": "arXiv",
                "year": int(e.get("published", "0")[:4]) if e.get("published") else None,
                "doi": None,
                "url": e.get("id"),
                "pdf_url": pdf_url,
                "source": "arxiv",
                "extra": {"primary_category": getattr(e, "arxiv_primary_category", None)},
            }
        )
    return out

