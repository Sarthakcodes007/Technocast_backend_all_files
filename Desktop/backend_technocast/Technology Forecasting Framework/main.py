import argparse
import json
import os
from tqdm import tqdm
import requests
from research_agent.graph import build_graph
from research_agent.models import QueryState, Paper


def download_pdf(url: str, out_dir: str) -> str:
    os.makedirs(out_dir, exist_ok=True)
    name = url.split("/")[-1] or "paper.pdf"
    if not name.endswith(".pdf"):
        name += ".pdf"
    path = os.path.join(out_dir, name)
    r = requests.get(url, timeout=60)
    r.raise_for_status()
    with open(path, "wb") as f:
        f.write(r.content)
    return path


def run(query: str, download: bool = False, out_dir: str = "downloads") -> dict:
    graph = build_graph()
    state = {"query": query, "subtopics": [], "keywords": [], "results": [], "downloads": [], "errors": []}
    final = graph.invoke(state)
    results = final["results"]
    if download:
        for p in tqdm(results, desc="Downloading", unit="pdf"):
            u = p.get("pdf_url")
            if not u:
                continue
            try:
                path = download_pdf(u, out_dir)
                final["downloads"].append(path)
            except Exception as e:
                final["errors"].append(f"download:{u}:{e}")
    return final


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("query")
    parser.add_argument("--download", action="store_true")
    parser.add_argument("--out", default="downloads")
    args = parser.parse_args()
    result = run(args.query, args.download, args.out)
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
