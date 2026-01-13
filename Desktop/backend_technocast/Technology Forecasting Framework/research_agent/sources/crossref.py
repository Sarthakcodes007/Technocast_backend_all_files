import requests
from typing import List, Dict


def search_crossref(query: str, rows: int = 25) -> List[Dict]:
    url = "https://api.crossref.org/works"
    params = {
        "query": query,
        "rows": rows,
        "sort": "relevance",
        "order": "desc",
    }
    r = requests.get(url, params=params, timeout=30, headers={"User-Agent": "ResearchAgent/1.0"})
    r.raise_for_status()
    data = r.json()
    items = data.get("message", {}).get("items", [])
    out = []
    for it in items:
        title = " ".join(it.get("title") or [])
        authors = []
        for a in it.get("author", []) or []:
            name = " ".join([x for x in [a.get("given"), a.get("family")] if x])
            if name:
                authors.append(name)
        link_pdf = None
        for l in it.get("link", []) or []:
            if l.get("content-type") == "application/pdf":
                link_pdf = l.get("URL")
                break
        out.append(
            {
                "id": it.get("DOI") or it.get("URL"),
                "title": title,
                "abstract": None,
                "authors": authors,
                "venue": (it.get("container-title") or [""])[0],
                "year": (it.get("issued", {}).get("date-parts", [[None]])[0][0]),
                "doi": it.get("DOI"),
                "url": it.get("URL"),
                "pdf_url": link_pdf,
                "source": "crossref",
                "extra": {"type": it.get("type")},
            }
        )
    return out

