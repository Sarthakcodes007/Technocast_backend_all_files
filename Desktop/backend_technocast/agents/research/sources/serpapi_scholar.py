import os
import requests
from typing import List, Dict


def search_serpapi_scholar(query: str, num: int = 20) -> List[Dict]:
    key = os.environ.get("SERPAPI_KEY")
    if not key:
        return []
    url = "https://serpapi.com/search.json"
    params = {
        "engine": "google_scholar",
        "q": query,
        "num": num,
        "hl": "en",
        "api_key": key,
    }
    r = requests.get(url, params=params, timeout=30)
    r.raise_for_status()
    data = r.json()
    results = data.get("organic_results", []) or []
    out: List[Dict] = []
    for it in results:
        title = it.get("title")
        link = it.get("link")
        pub = it.get("publication_info") or {}
        summary = it.get("snippet")
        year = pub.get("year")
        authors = []
        for a in pub.get("authors", []) or []:
            name = a.get("name")
            if name:
                authors.append(name)
        pdf_url = None
        for res in it.get("resources", []) or []:
            if res.get("file_format", "").lower() == "pdf":
                pdf_url = res.get("link")
                break
        out.append(
            {
                "id": link or title,
                "title": title,
                "abstract": summary,
                "authors": authors,
                "venue": pub.get("summary"),
                "year": year,
                "doi": None,
                "url": link,
                "pdf_url": pdf_url,
                "source": "google_scholar_serpapi",
                "extra": {"cited_by": it.get("inline_links", {}).get("cited_by")},
            }
        )
    return out

