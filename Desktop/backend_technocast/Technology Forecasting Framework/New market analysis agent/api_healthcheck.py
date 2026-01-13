from __future__ import annotations

import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from typing import Callable, Optional


def _load_dotenv(dotenv_path: str) -> None:
    try:
        with open(dotenv_path, "r", encoding="utf-8") as f:
            for raw_line in f:
                line = raw_line.strip()
                if not line or line.startswith("#"):
                    continue
                if "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key = key.strip()
                value = value.strip().strip('"').strip("'")
                if key and key not in os.environ:
                    os.environ[key] = value
    except FileNotFoundError:
        return


@dataclass(frozen=True)
class CheckResult:
    name: str
    ok: bool
    status: str
    detail: str


def _http_get(url: str, headers: Optional[dict[str, str]] = None, timeout_s: float = 20.0) -> tuple[int, bytes]:
    req = urllib.request.Request(url, headers=headers or {}, method="GET")
    with urllib.request.urlopen(req, timeout=timeout_s) as resp:
        return resp.status, resp.read()


def _mask(s: str) -> str:
    if not s:
        return ""
    if len(s) <= 8:
        return "*" * len(s)
    return f"{s[:3]}***{s[-3:]}"


def _safe_env(key: str) -> str:
    return _mask(os.environ.get(key, "").strip())


def check_arxiv() -> CheckResult:
    base = os.environ.get("ARXIV_API_URL", "").strip()
    if not base:
        return CheckResult("arXiv", False, "SKIPPED", "ARXIV_API_URL missing")
    params = {"search_query": "all:ai", "start": "0", "max_results": "1"}
    url = f"{base}?{urllib.parse.urlencode(params)}"
    try:
        status, body = _http_get(url)
        text = body.decode("utf-8", errors="replace")
        ok = status == 200 and "<feed" in text and "<entry" in text
        if not ok and "Either a search_query or id_list must be specified" in text:
            return CheckResult("arXiv", False, "ERROR", "API reachable; request missing query parameters")
        return CheckResult("arXiv", ok, "OK" if ok else f"HTTP_{status}", f"bytes={len(body)}")
    except Exception as e:
        return CheckResult("arXiv", False, "ERROR", repr(e))


def check_crossref() -> CheckResult:
    base = os.environ.get("CROSSREF_API_URL", "").strip()
    if not base:
        return CheckResult("Crossref", False, "SKIPPED", "CROSSREF_API_URL missing")
    url = f"{base}?{urllib.parse.urlencode({'query': 'ai', 'rows': '1'})}"
    try:
        status, body = _http_get(url, headers={"User-Agent": "market-analysis-agent/1.0 (mailto:example@example.com)"})
        ok = status == 200
        if ok:
            data = json.loads(body.decode("utf-8", errors="replace"))
            total = data.get("message", {}).get("total-results")
            return CheckResult("Crossref", True, "OK", f"total-results={total}")
        return CheckResult("Crossref", False, f"HTTP_{status}", f"bytes={len(body)}")
    except Exception as e:
        return CheckResult("Crossref", False, "ERROR", repr(e))


def check_opencitations() -> CheckResult:
    base = os.environ.get("OPENCITATIONS_API_URL", "").strip()
    if not base:
        return CheckResult("OpenCitations", False, "SKIPPED", "OPENCITATIONS_API_URL missing")
    token = os.environ.get("OPENCITATIONS_ACCESS_TOKEN", "").strip()
    headers: dict[str, str] = {}
    if token:
        headers["authorization"] = token
    example_doi = "10.1186/1756-8722-6-59"
    url = f"{base.rstrip('/')}/references/doi:{example_doi}"
    try:
        status, body = _http_get(url, headers=headers)
        ok = status == 200
        if ok:
            data = json.loads(body.decode("utf-8", errors="replace"))
            return CheckResult(
                "OpenCitations",
                True,
                "OK",
                f"rows={len(data)} token={_safe_env('OPENCITATIONS_ACCESS_TOKEN')}",
            )
        return CheckResult("OpenCitations", False, f"HTTP_{status}", f"bytes={len(body)}")
    except urllib.error.HTTPError as e:
        body = e.read() if hasattr(e, "read") else b""
        return CheckResult("OpenCitations", False, f"HTTP_{e.code}", f"bytes={len(body)} token={_safe_env('OPENCITATIONS_ACCESS_TOKEN')}")
    except Exception as e:
        return CheckResult("OpenCitations", False, "ERROR", repr(e))


def check_newsapi() -> CheckResult:
    base = os.environ.get("NEWS_API_1_ENDPOINT", "").strip() or "https://newsapi.org/v2/everything"
    key = os.environ.get("NEWS_API_1_KEY", "").strip() or os.environ.get("NEWSAPI_API_KEY", "").strip()
    if not key:
        return CheckResult("NewsAPI", False, "SKIPPED", "NEWS_API_1_KEY/NEWSAPI_API_KEY missing")
    params = {"q": "market", "pageSize": "1", "apiKey": key}
    url = f"{base}?{urllib.parse.urlencode(params)}"
    try:
        status, body = _http_get(url)
        ok = status == 200
        if ok:
            data = json.loads(body.decode("utf-8", errors="replace"))
            return CheckResult("NewsAPI", True, "OK", f"status={data.get('status')} key={_mask(key)}")
        return CheckResult("NewsAPI", False, f"HTTP_{status}", f"bytes={len(body)} key={_mask(key)}")
    except urllib.error.HTTPError as e:
        body = e.read() if hasattr(e, "read") else b""
        return CheckResult("NewsAPI", False, f"HTTP_{e.code}", f"bytes={len(body)} key={_mask(key)}")
    except Exception as e:
        return CheckResult("NewsAPI", False, "ERROR", repr(e))


def check_newsdata_io() -> CheckResult:
    key = os.environ.get("NEWSDATA_IO_API_KEY", "").strip()
    if not key:
        return CheckResult("NewsData.io", False, "SKIPPED", "NEWSDATA_IO_API_KEY missing")
    base = "https://newsdata.io/api/1/news"
    params = {"apikey": key, "q": "market", "language": "en"}
    url = f"{base}?{urllib.parse.urlencode(params)}"
    try:
        status, body = _http_get(url)
        ok = status == 200
        if ok:
            data = json.loads(body.decode("utf-8", errors="replace"))
            return CheckResult("NewsData.io", True, "OK", f"results={len(data.get('results', []))} key={_mask(key)}")
        return CheckResult("NewsData.io", False, f"HTTP_{status}", f"bytes={len(body)} key={_mask(key)}")
    except urllib.error.HTTPError as e:
        body = e.read() if hasattr(e, "read") else b""
        return CheckResult("NewsData.io", False, f"HTTP_{e.code}", f"bytes={len(body)} key={_mask(key)}")
    except Exception as e:
        return CheckResult("NewsData.io", False, "ERROR", repr(e))


def check_marketaux() -> CheckResult:
    key = os.environ.get("MARKETAUX_API_KEY", "").strip()
    if not key:
        return CheckResult("Marketaux", False, "SKIPPED", "MARKETAUX_API_KEY missing")
    base = "https://api.marketaux.com/v1/news/all"
    params = {"api_token": key, "search": "market", "limit": "1", "language": "en"}
    url = f"{base}?{urllib.parse.urlencode(params)}"
    try:
        status, body = _http_get(url)
        ok = status == 200
        if ok:
            data = json.loads(body.decode("utf-8", errors="replace"))
            return CheckResult("Marketaux", True, "OK", f"data={len(data.get('data', []))} key={_mask(key)}")
        return CheckResult("Marketaux", False, f"HTTP_{status}", f"bytes={len(body)} key={_mask(key)}")
    except urllib.error.HTTPError as e:
        body = e.read() if hasattr(e, "read") else b""
        return CheckResult("Marketaux", False, f"HTTP_{e.code}", f"bytes={len(body)} key={_mask(key)}")
    except Exception as e:
        return CheckResult("Marketaux", False, "ERROR", repr(e))


def check_polygon() -> CheckResult:
    key = os.environ.get("FINANCIAL_API_1_KEY", "").strip() or os.environ.get("STOCK_MARKET_API_KEY", "").strip()
    if not key:
        return CheckResult("Polygon.io", False, "SKIPPED", "FINANCIAL_API_1_KEY/STOCK_MARKET_API_KEY missing")
    ticker = "AAPL"
    base = os.environ.get("FINANCIAL_API_1_ENDPOINT", "").strip() or "https://api.polygon.io/v2/aggs/ticker"
    path = f"{base.rstrip('/')}/{urllib.parse.quote(ticker)}/range/1/day/2024-01-01/2024-01-05"
    url = f"{path}?{urllib.parse.urlencode({'apiKey': key})}"
    try:
        status, body = _http_get(url)
        ok = status == 200
        if ok:
            data = json.loads(body.decode("utf-8", errors="replace"))
            return CheckResult("Polygon.io", True, "OK", f"results={len(data.get('results', []) or [])} key={_mask(key)}")
        return CheckResult("Polygon.io", False, f"HTTP_{status}", f"bytes={len(body)} key={_mask(key)}")
    except urllib.error.HTTPError as e:
        body = e.read() if hasattr(e, "read") else b""
        return CheckResult("Polygon.io", False, f"HTTP_{e.code}", f"bytes={len(body)} key={_mask(key)}")
    except Exception as e:
        return CheckResult("Polygon.io", False, "ERROR", repr(e))


def check_serpapi() -> CheckResult:
    key = os.environ.get("SERPAPI_KEY", "").strip()
    if not key:
        return CheckResult("SerpAPI", False, "SKIPPED", "SERPAPI_KEY missing")
    base = "https://serpapi.com/search.json"
    params = {"engine": "google", "q": "market news", "api_key": key}
    url = f"{base}?{urllib.parse.urlencode(params)}"
    try:
        status, body = _http_get(url)
        ok = status == 200
        if ok:
            data = json.loads(body.decode("utf-8", errors="replace"))
            return CheckResult("SerpAPI", True, "OK", f"search_metadata={bool(data.get('search_metadata'))} key={_mask(key)}")
        return CheckResult("SerpAPI", False, f"HTTP_{status}", f"bytes={len(body)} key={_mask(key)}")
    except urllib.error.HTTPError as e:
        body = e.read() if hasattr(e, "read") else b""
        return CheckResult("SerpAPI", False, f"HTTP_{e.code}", f"bytes={len(body)} key={_mask(key)}")
    except Exception as e:
        return CheckResult("SerpAPI", False, "ERROR", repr(e))


def check_google_gemini() -> CheckResult:
    key = os.environ.get("GEMINI_API_KEY", "").strip() or os.environ.get("GOOGLE_API_KEY", "").strip()
    if not key:
        return CheckResult("Gemini", False, "SKIPPED", "GEMINI_API_KEY/GOOGLE_API_KEY missing")
    base = "https://generativelanguage.googleapis.com/v1beta/models"
    url = f"{base}?{urllib.parse.urlencode({'key': key})}"
    try:
        status, body = _http_get(url)
        ok = status == 200
        if ok:
            data = json.loads(body.decode("utf-8", errors="replace"))
            return CheckResult("Gemini", True, "OK", f"models={len(data.get('models', []))} key={_mask(key)}")
        return CheckResult("Gemini", False, f"HTTP_{status}", f"bytes={len(body)} key={_mask(key)}")
    except urllib.error.HTTPError as e:
        body = e.read() if hasattr(e, "read") else b""
        return CheckResult("Gemini", False, f"HTTP_{e.code}", f"bytes={len(body)} key={_mask(key)}")
    except Exception as e:
        return CheckResult("Gemini", False, "ERROR", repr(e))


def check_openai() -> CheckResult:
    raw = (os.environ.get("OPENAI_API_KEYS", "") or "").strip()
    single = (os.environ.get("OPENAI_API_KEY", "") or "").strip()
    keys: list[str] = []
    if single:
        keys.append(single)
    if raw:
        for part in re.split(r"[,\s]+", raw):
            part = part.strip()
            if part:
                keys.append(part)
    seen: set[str] = set()
    unique: list[str] = []
    for k in keys:
        if k and k not in seen:
            unique.append(k)
            seen.add(k)
    keys = unique
    if not keys:
        return CheckResult("OpenAI", False, "SKIPPED", "OPENAI_API_KEY/OPENAI_API_KEYS missing")

    ok = 0
    invalid = 0
    rate_limited = 0
    other = 0
    first_ok = ""

    for k in keys:
        try:
            status, body = _http_get(
                "https://api.openai.com/v1/models",
                headers={"authorization": f"Bearer {k}"},
            )
            if status == 200:
                ok += 1
                if not first_ok:
                    first_ok = _mask(k)
            else:
                other += 1
        except urllib.error.HTTPError as e:
            if e.code == 401:
                invalid += 1
            elif e.code == 429:
                rate_limited += 1
            else:
                other += 1
        except Exception:
            other += 1

    overall_ok = ok > 0
    status = "OK" if overall_ok else ("HTTP_401" if invalid == len(keys) else "ERROR")
    detail = f"keys={len(keys)} ok={ok} invalid={invalid} rate_limited={rate_limited} other={other} first_ok={first_ok}"
    return CheckResult("OpenAI", overall_ok, status, detail)


CHECKS: list[Callable[[], CheckResult]] = [
    check_openai,
    check_arxiv,
    check_crossref,
    check_opencitations,
    check_newsapi,
    check_newsdata_io,
    check_marketaux,
    check_polygon,
    check_serpapi,
    check_google_gemini,
]


def main() -> int:
    _load_dotenv(".env")
    started = time.time()
    results = [fn() for fn in CHECKS]

    name_w = max(len(r.name) for r in results)
    status_w = max(len(r.status) for r in results)
    for r in results:
        left = f"{r.name:<{name_w}}  {r.status:<{status_w}}"
        print(f"{left}  {r.detail}")

    ok = sum(1 for r in results if r.ok)
    skipped = sum(1 for r in results if r.status == "SKIPPED")
    print(f"\nOK={ok}  SKIPPED={skipped}  TOTAL={len(results)}  elapsed_s={time.time() - started:.2f}")
    return 0 if ok > 0 else 2


if __name__ == "__main__":
    raise SystemExit(main())
