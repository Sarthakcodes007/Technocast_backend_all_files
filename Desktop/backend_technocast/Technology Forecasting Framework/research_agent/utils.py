import os
import re
import unicodedata
from typing import Iterable, List, Dict
from dotenv import load_dotenv

load_dotenv()


def get_env(key: str) -> str:
    return os.environ.get(key, "")


def normalize_text(s: str) -> str:
    s = unicodedata.normalize("NFKD", s)
    s = s.lower().strip()
    s = re.sub(r"\s+", " ", s)
    return s


def dedupe_papers(papers: Iterable[Dict]) -> List[Dict]:
    seen = set()
    out = []
    for p in papers:
        keys = []
        doi = (p.get("doi") or "").lower()
        if doi:
            keys.append(f"doi:{doi}")
        url = (p.get("url") or "").lower()
        if url:
            keys.append(f"url:{url}")
        pdf = (p.get("pdf_url") or "").lower()
        if pdf:
            keys.append(f"pdf:{pdf}")
        title = normalize_text(p.get("title") or "")
        if title:
            keys.append(f"title:{title}")
        sig = "|".join(keys) or p.get("id")
        if sig in seen:
            continue
        seen.add(sig)
        out.append(p)
    return out

