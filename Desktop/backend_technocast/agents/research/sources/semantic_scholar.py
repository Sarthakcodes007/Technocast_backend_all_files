import requests
from typing import List, Dict
import os


def search_semantic_scholar(query: str, limit: int = 25) -> List[Dict]:
    url = "https://api.semanticscholar.org/graph/v1/paper/search"
    params = {
        "query": query,
        "limit": limit,
        "fields": "title,abstract,authors,venue,year,externalIds,url,openAccessPdf",
    }
    headers = {}
    key = os.environ.get("SEMANTIC_SCHOLAR_API_KEY")
    if key:
        headers["x-api-key"] = key
    r = requests.get(url, params=params, headers=headers, timeout=30)
    r.raise_for_status()
    data = r.json()
    out = []
    for it in data.get("data", []):
        ext = it.get("externalIds") or {}
        doi = ext.get("DOI")
        pdf_url = None
        oap = it.get("openAccessPdf")
        if isinstance(oap, dict):
            pdf_url = oap.get("url")
        authors = [a.get("name") for a in it.get("authors", []) if a.get("name")]
        out.append(
            {
                "id": it.get("paperId"),
                "title": it.get("title"),
                "abstract": it.get("abstract"),
                "authors": authors,
                "venue": it.get("venue"),
                "year": it.get("year"),
                "doi": doi,
                "url": it.get("url"),
                "pdf_url": pdf_url,
                "source": "semantic_scholar",
                "extra": {},
            }
        )
    return out

