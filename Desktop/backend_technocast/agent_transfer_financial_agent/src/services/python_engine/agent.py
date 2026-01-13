import os
import json
import time
import uuid
import re
import logging
from datetime import datetime, timedelta, timezone
from typing import Dict, List, TypedDict, Any, Optional
import numpy as np
import pandas as pd
import requests
import feedparser
from dotenv import load_dotenv
import google.generativeai as genai
try:
    from .scraper import DeepWebScraper
except ImportError:
    from scraper import DeepWebScraper

load_dotenv()

# ===============================
# Config & Setup
# ===============================
GEMINI_MODEL_NAME = os.getenv("GEMINI_MODEL", "models/gemini-2.0-flash-lite")
GEMINI_MIN_INTERVAL_S = int(os.getenv("GEMINI_MIN_INTERVAL_S", 3))
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

_last_gemini_call = None

def gemini_guard():
    global _last_gemini_call
    now = time.time()
    if _last_gemini_call:
        delta = now - _last_gemini_call
        if delta < GEMINI_MIN_INTERVAL_S:
            time.sleep(GEMINI_MIN_INTERVAL_S - delta)
    _last_gemini_call = time.time()

def run_gemini_json(prompt: str, max_tokens: int = 800) -> dict:
    gemini_guard()
    model = genai.GenerativeModel(GEMINI_MODEL_NAME)
    
    safety_settings = {
        "HARM_CATEGORY_HARASSMENT": "BLOCK_NONE",
        "HARM_CATEGORY_HATE_SPEECH": "BLOCK_NONE",
        "HARM_CATEGORY_SEXUALLY_EXPLICIT": "BLOCK_NONE",
        "HARM_CATEGORY_DANGEROUS_CONTENT": "BLOCK_NONE",
    }

    for attempt in range(3):
        try:
            # Try with JSON mode enforcement if supported by model/lib
            response = model.generate_content(
                prompt, 
                generation_config={"temperature": 0.2, "max_output_tokens": max_tokens},
                safety_settings=safety_settings
            )
            
            try:
                text = response.text
            except ValueError:
                # If blocked or empty
                logger.warning(f"Gemini blocked response or returned empty parts. Finish reason: {response.candidates[0].finish_reason if response.candidates else 'Unknown'}")
                text = None
                
            if not text or not text.strip():
                time.sleep(2)
                continue
                
            text = text.strip()
            if "```" in text:
                match = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
                text = match.group(1) if match else text
            
            # Cleanup common JSON errors
            text = text.replace("```json", "").replace("```", "").strip()
            
            if not text:
                 logger.warning(f"Gemini extracted text is empty after cleanup. Raw response length: {len(response.text)}")
                 continue

            return json.loads(text)
        except Exception as e:
            logger.warning(f"Gemini attempt {attempt+1} failed: {e}. Text preview: {str(text)[:100] if 'text' in locals() and text else 'None'}")
            time.sleep(2)
    return {}

# ===============================
# State & Logic
# ===============================
class InvestmentIntelligenceState(TypedDict, total=False):
    run_id: str
    created_at: str
    status: str
    user_query: str
    geography: str
    time_horizon: str
    semantic: Dict[str, Any]
    semantic_confidence_pass: bool
    entity: Dict[str, Any]
    entity_confidence_pass: bool
    routing: Dict[str, Any]
    market_data: Dict[str, Any]
    news_data: Dict[str, Any]
    web_data: Dict[str, Any]
    research_data: Dict[str, Any]
    patent_data: Dict[str, Any]
    signals: Dict[str, Any]
    final_briefing: Dict[str, Any]
    errors: List[str]

def initialize_state(user_query: str, geography="india", time_horizon="mid") -> InvestmentIntelligenceState:
    return {
        "run_id": str(uuid.uuid4()),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "status": "initialized",
        "user_query": user_query,
        "geography": geography,
        "time_horizon": time_horizon,
        "errors": [],
        "semantic": {},
        "entity": {},
        "routing": {},
        "market_data": {},
        "news_data": {},
        "web_data": {},
        "research_data": {},
        "patent_data": {},
        "signals": {},
        "final_briefing": {}
    }

# --- Nodes ---

def semantic_node(state: InvestmentIntelligenceState):
    prompt = f"""
    You are a semantic intelligence classifier. Return JSON.
    Query: {state['user_query']}
    Geography: {state['geography']}
    Time: {state['time_horizon']}
    Keys: query_type (company/product/technology/sector/mixed), primary_entity, secondary_entities, domains, investment_lenses, india_relevance (0-1), confidence (0-1).
    """
    semantic = run_gemini_json(prompt)
    if not semantic:
        semantic = {"query_type": "mixed", "primary_entity": state['user_query'], "confidence": 0.7}
    
    # Normalize
    semantic["confidence"] = float(semantic.get("confidence", 0.0))
    state["semantic"] = semantic
    state["semantic_confidence_pass"] = semantic["confidence"] >= 0.6 # Lowered threshold
    return state

def entity_node(state: InvestmentIntelligenceState):
    if not state.get("semantic_confidence_pass"): return state
    
    prompt = f"""
    Resolve canonical entity. Return JSON.
    Semantic: {json.dumps(state['semantic'])}
    Keys: canonical_name, entity_type (company/crypto/product/technology), is_public (bool), ticker (e.g. NVDA, RELIANCE.NS), related_tickers (list of strings), sector, confidence, search_terms (list of 3 specific queries).
    IMPORTANT: 
    - If the company is PRIVATE (like CRED India, OpenAI, Stripe), set is_public=false and ticker=null.
    - If the name is common (like "CRED"), verify if it implies a specific famous entity (e.g. CRED India Fintech) based on the "Investment" context.
    - search_terms should be specific: e.g. "CRED Kunal Shah fintech", "CRED India financial performance".
    """
    entity = run_gemini_json(prompt)
    
    # Fallback/Fixes
    if "canonical_name" not in entity: entity["canonical_name"] = state["semantic"].get("primary_entity")
    if "confidence" not in entity: entity["confidence"] = 0.7 
    if "search_terms" not in entity: entity["search_terms"] = [entity["canonical_name"] + " investment news"]
    
    state["entity"] = entity
    state["entity_confidence_pass"] = float(entity.get("confidence", 0)) >= 0.5 
    
    if not state["entity_confidence_pass"]:
        state["errors"].append(f"Entity confidence low: {entity.get('confidence')}")
    
    return state

def routing_node(state: InvestmentIntelligenceState):
    if not state.get("entity_confidence_pass"): return state
    
    # Default aggressive strategy
    state["routing"] = {
        "run_market_data": True, # Always run to check for proxy or private data
        "run_news": True,
        "run_web_intelligence": True,
        "run_research": True,
        "run_patents": True,
        "run_visualizations": True
    }
    return state

# --- Data Fetchers ---

import yfinance as yf

def market_node(state: InvestmentIntelligenceState):
    ticker = state["entity"].get("ticker")
    related = state["entity"].get("related_tickers", [])
    is_public = state["entity"].get("is_public", False)
    
    data = {
        "is_private": not is_public,
        "latest_price": "N/A",
        "market_cap": "N/A",
        "source": "N/A",
        "history": [],
        "related_stocks": []
    }

    # 1. Fetch Related Stocks Snapshot (For Topics or Private Companies)
    # If it's a topic (e.g. Anti Drone), we want to show the top related stocks
    if related:
        polygon_key = os.getenv("POLYGON_API_KEY")
        if polygon_key:
            for rt in related[:5]: # Top 5 related
                try:
                    # Quick snapshot
                    url = f"https://api.polygon.io/v2/aggs/ticker/{rt}/prev?adjusted=true&apiKey={polygon_key}"
                    res = requests.get(url).json()
                    if "results" in res and res["results"]:
                        r_data = res["results"][0]
                        data["related_stocks"].append({
                            "ticker": rt,
                            "price": r_data["c"],
                            "change": r_data["c"] - r_data["o"], # Approx change
                            "percent_change": ((r_data["c"] - r_data["o"]) / r_data["o"]) * 100
                        })
                except Exception:
                    pass

    # 2. If Private Company, return early with related stocks
    if not is_public or not ticker:
        data["analysis"] = f"{state['entity']['canonical_name']} is a private company or asset. No public stock market data available."
        data["latest_price"] = "Private"
        state["market_data"] = data
        return state

    # 3. Fetch Main Ticker History (5 Years for flexible charting)
    history = []
    
    # --- Source 1: Polygon.io ---
    polygon_key = os.getenv("POLYGON_API_KEY")
    if polygon_key:
        try:
            # Fetch details
            details_url = f"https://api.polygon.io/v3/reference/tickers/{ticker}?apiKey={polygon_key}"
            d_res = requests.get(details_url).json()
            
            # Fetch daily bars (5 Years)
            end_date = datetime.now().strftime('%Y-%m-%d')
            start_date = (datetime.now() - timedelta(days=365*5)).strftime('%Y-%m-%d')
            bars_url = f"https://api.polygon.io/v2/aggs/ticker/{ticker}/range/1/day/{start_date}/{end_date}?adjusted=true&sort=asc&limit=50000&apiKey={polygon_key}"
            b_res = requests.get(bars_url).json()
            
            if "results" in b_res and b_res["results"]:
                history = [{"date": datetime.fromtimestamp(r["t"]/1000).strftime('%Y-%m-%d'), "price": r["c"]} for r in b_res["results"]]
                latest = history[-1]["price"]
                
                data["latest_price"] = latest
                data["market_cap"] = d_res.get("results", {}).get("market_cap")
                data["source"] = "Polygon.io"
                data["is_private"] = False
                
        except Exception as e:
            logger.error(f"Polygon fetch failed: {e}")

    # --- Source 2: Alpha Vantage (Requested by User) ---
    # If Polygon failed or we want to ensure coverage
    if not history:
        av_key = os.getenv("ALPHA_VANTAGE_API_KEY") or "demo" # Use demo if no key, though demo is limited to IBM
        if av_key:
            try:
                # Using TIME_SERIES_DAILY as requested
                # Doc: https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=IBM&apikey=demo
                url = f"https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={ticker}&outputsize=full&apikey={av_key}"
                r = requests.get(url)
                res = r.json()
                
                ts_key = "Time Series (Daily)"
                if ts_key in res:
                    # Parse Alpha Vantage Data
                    # Format: { "2023-10-20": { "1. open": "...", "4. close": "..." } }
                    sorted_dates = sorted(res[ts_key].keys())
                    
                    # Take last 5 years approx (252 * 5 = 1260 days)
                    relevant_dates = sorted_dates[-1260:]
                    
                    av_history = []
                    for d in relevant_dates:
                        val = res[ts_key][d]
                        av_history.append({
                            "date": d,
                            "price": float(val["4. close"])
                        })
                    
                    history = av_history
                    if history:
                        data["latest_price"] = history[-1]["price"]
                        data["source"] = "Alpha Vantage"
                        data["is_private"] = False
            except Exception as e:
                logger.error(f"Alpha Vantage fetch failed: {e}")

    # --- Source 3: Yahoo Finance (Fallback) ---
    if not history:
        try:
            stock = yf.Ticker(ticker)
            hist = stock.history(period="5y")
            if not hist.empty:
                history = [{"date": date.strftime('%Y-%m-%d'), "price": float(row['Close'])} for date, row in hist.iterrows()]
                info = stock.info
                
                data["latest_price"] = info.get("currentPrice") or info.get("regularMarketPrice")
                data["market_cap"] = info.get("marketCap")
                data["pe_ratio"] = info.get("trailingPE")
                data["history"] = history
                data["source"] = "Yahoo Finance (Fallback)"
                data["is_private"] = False
        except Exception as e:
            logger.error(f"YFinance fetch failed: {e}")

    # --- Source 4: Tavily / SerpApi (Supplemental Metrics) ---
    # "additional important key metrics are being surfed"
    if not data.get("market_cap") or not data.get("pe_ratio"):
        tavily_key = os.getenv("TAVILY_API_KEY")
        if tavily_key:
            try:
                q = f"{ticker} stock market cap PE ratio dividend yield"
                r = requests.post("https://api.tavily.com/search", 
                                json={"api_key": tavily_key, "query": q, "include_answer": True})
                ans = r.json().get("answer", "")
                if ans:
                    data["supplemental_metrics"] = ans
            except Exception:
                pass

    # Interpretation
    if history:
        # Analyze last 1 year for the text summary
        recent_history = history[-250:] if len(history) > 250 else history
        prompt = f"""
        Interpret this 1-year stock data for {ticker}.
        Current: {data.get('latest_price')}, Start of Year: {recent_history[0]['price']}.
        Trend: {recent_history[-1]['price'] - recent_history[0]['price']}.
        Provide a short market analysis paragraph.
        """
        analysis = run_gemini_json(f"{prompt} Return JSON key: analysis.")
        data["analysis"] = analysis.get("analysis", "Market data available.")
            
    state["market_data"] = data
    return state

def web_node(state: InvestmentIntelligenceState):
    if not state["routing"].get("run_web_intelligence"): return state
    
    entity = state["entity"]["canonical_name"]
    # Use specific search terms from entity_node if available
    search_term = state["entity"].get("search_terms", [entity])[0]
    
    scraper = DeepWebScraper(headless=True)
    
    # 1. Search (using Tavily/Serp)
    search_url = f"https://api.tavily.com/search"
    api_key = os.getenv("TAVILY_API_KEY")
    urls = []
    snippets = {} # Store snippets as fallback
    
    if api_key:
        try:
            r = requests.post(search_url, json={"api_key": api_key, "query": f"{search_term} investment analysis strategic outlook", "max_results": 5})
            results = r.json().get("results", [])
            urls = [res["url"] for res in results]
            for res in results:
                snippets[res["url"]] = res.get("content", "No snippet available.")
        except Exception:
            pass
            
    # 2. Deep Scrape top 3
    scraped_data = []
    for url in urls[:3]:
        content = scraper.scrape(url, max_chars=3000)
        if content:
            scraped_data.append({"url": url, "content": content})
        else:
             # Fallback to Tavily snippet if scrape fails
             scraped_data.append({"url": url, "content": snippets.get(url, "") + " [Scrape Failed - Showing Snippet]"})
            
    state["web_data"] = {
        "sources": urls,
        "deep_scrapes": scraped_data
    }
    return state

def news_node(state: InvestmentIntelligenceState):
    if not state["routing"].get("run_news"): return state
    entity = state["entity"].get("canonical_name", state["user_query"])
    ticker = state["entity"].get("ticker")
    search_term = state["entity"].get("search_terms", [entity])[0]
    is_public = state["entity"].get("is_public", False)
    
    news_items = []
    
    # 1. Marketaux (Financial News)
    marketaux_key = os.getenv("MARKETAUX_API_KEY")
    if marketaux_key:
        try:
            url = "https://api.marketaux.com/v1/news/all"
            params = {
                "api_token": marketaux_key,
                "language": "en",
                "group_similar": "true",
                "limit": 3
            }
            
            # Logic: If Public Ticker -> Use symbols + filter_entities
            # If Private/Topic -> Use search param
            if is_public and ticker:
                params["symbols"] = ticker
                params["filter_entities"] = "true"
            else:
                # Use the refined search term (e.g. "CRED fintech" or "Anti Drone Systems")
                # Wrap in quotes for phrase matching if it has spaces
                params["search"] = f'"{search_term}"' 
                
            r = requests.get(url, params=params).json()
            for item in r.get("data", []):
                news_items.append({
                    "title": item["title"],
                    "url": item["url"],
                    "gist": item.get("description", "")[:300] + "...",
                    "source": f"Marketaux ({item['source']})"
                })
        except Exception as e:
            logger.error(f"Marketaux fetch failed: {e}")

    # 2. Tavily (General Search) - Use specific search term as fallback/supplement
    # Only run if Marketaux returned few results (< 2) to save credits/time, OR always run for coverage
    if len(news_items) < 2:
        api_key = os.getenv("TAVILY_API_KEY")
        if api_key:
            try:
                search_query = f"{search_term} financial news latest"
                r = requests.post("https://api.tavily.com/search", 
                                json={"api_key": api_key, "query": search_query, "topic": "news", "max_results": 3, "include_answer": True})
                results = r.json().get("results", [])
                for res in results:
                    news_items.append({
                        "title": res['title'],
                        "url": res['url'],
                        "gist": res.get('content', '')[:300] + "...",
                        "source": "Tavily"
                    })
            except Exception:
                pass
            
    state["news_data"] = {"items": news_items}
    return state

def research_node(state: InvestmentIntelligenceState):
    if not state["routing"].get("run_research"): return state
    entity = state["entity"].get("canonical_name", state["user_query"])
    search_term = state["entity"].get("search_terms", [entity])[0]
    
    papers = []
    hype_curve = {} # Year -> Count
    
    # Switch to Tavily for Topic Research (Arxiv is too academic/unreliable for general topics)
    api_key = os.getenv("TAVILY_API_KEY")
    if api_key:
        try:
            # Query for "research papers" or "technical analysis"
            query = f"research papers technical analysis {search_term}"
            r = requests.post("https://api.tavily.com/search", 
                            json={"api_key": api_key, "query": query, "topic": "general", "max_results": 7})
            results = r.json().get("results", [])
            
            for res in results:
                # Try to extract year from date field if available, else content
                year = "Recent"
                # Simple heuristic for year extraction from snippet (e.g. "published in 2023")
                match = re.search(r"\b202[0-5]\b", res.get('content', '') + res.get('title', ''))
                if match:
                    year = match.group(0)
                
                hype_curve[year] = hype_curve.get(year, 0) + 1
                
                papers.append({
                    "title": res['title'],
                    "summary": res.get('content', '')[:200] + "...",
                    "link": res['url'],
                    "year": year
                })
        except Exception as e:
            logger.error(f"Research fetch (Tavily) failed: {e}")

    # Fallback to Arxiv ONLY if entity is likely a scientific term
    if not papers:
        try:
             # Use Title (ti) or Abstract (abs) for better relevance than 'all'
             clean_entity = f'"{entity}"'
             query = f"(ti:{clean_entity} OR abs:{clean_entity})"
             if len(entity.split()) < 2: query = f"all:{entity}"
                 
             url = f"http://export.arxiv.org/api/query?search_query={query}&start=0&max_results=5&sortBy=submittedDate&sortOrder=descending"
             data = requests.get(url).text
             feed = feedparser.parse(data)
             
             for entry in feed.entries:
                year = entry.published[:4]
                hype_curve[year] = hype_curve.get(year, 0) + 1
                papers.append({
                    "title": entry.title,
                    "summary": entry.summary[:200] + "...",
                    "link": entry.link,
                    "year": year
                })
        except Exception:
            pass

    # Format hype curve for chart
    hype_data = [{"year": k, "count": v} for k, v in sorted(hype_curve.items())]

    state["research_data"] = {
        "arxiv_count": len(papers),
        "top_papers": papers,
        "hype_curve": hype_data
    }
    return state

def patent_node(state: InvestmentIntelligenceState):
    if not state["routing"].get("run_patents"): return state
    entity = state["entity"].get("canonical_name", state["user_query"])
    
    patents = []
    count = 0
    
    # Use Tavily for Patent Search
    api_key = os.getenv("TAVILY_API_KEY")
    if api_key:
        try:
            query = f"recent patents assigned to {entity} or related to {entity} technology"
            r = requests.post("https://api.tavily.com/search", 
                            json={"api_key": api_key, "query": query, "max_results": 5})
            results = r.json().get("results", [])
            for res in results:
                patents.append({
                    "title": res['title'],
                    "url": res['url'],
                    "snippet": res.get('content', '')[:150]
                })
            count = len(patents) # Approximation
        except Exception:
            pass
            
    state["patent_data"] = {
        "patent_count": count,
        "top_patents": patents
    }
    return state

def synthesis_node(state: InvestmentIntelligenceState):
    # Simple synthesis logic
    state["signals"] = {
        "overall_score": 75, # Placeholder logic
        "risk_score": 40
    }
    return state

def briefing_node(state: InvestmentIntelligenceState):
    prompt = f"""
    You are a financial analyst. Generate a detailed investment report for {state['entity']}.
    
    You MUST return the result as a valid JSON object.
    
    JSON Structure:
    {{
        "executive_summary": "Detailed overview...",
        "investment_thesis": "Bull and Bear cases...",
        "technology_assessment": "...",
        "market_position": "...",
        "verdict": "Buy/Sell/Hold (Confidence Score)",
        "key_risks": "..."
    }}

    Input Data:
    Market Analysis: {state['market_data'].get('analysis')}
    News Gists: {str(state['news_data'])[:3000]}
    Research: {str(state['research_data'])[:2000]}
    Web Intel: {str(state['web_data'])[:3000]}
    """
    state["final_briefing"] = run_gemini_json(prompt, max_tokens=3000)
    return state

import traceback

def run_agent(query: str, geo: str, horizon: str):
    logger.info(f"Starting agent run for query: {query}")
    try:
        state = initialize_state(query, geo, horizon)
        
        # Semantic Analysis
        logger.info("Running semantic_node...")
        state = semantic_node(state)
        
        # Entity Resolution
        logger.info("Running entity_node...")
        state = entity_node(state)
        
        # Routing
        logger.info("Running routing_node...")
        state = routing_node(state)
        
        # Data Fetching
        logger.info("Running market_node...")
        state = market_node(state)
        
        logger.info("Running web_node...")
        state = web_node(state)
        
        logger.info("Running news_node...")
        state = news_node(state)
        
        logger.info("Running research_node...")
        state = research_node(state)
        
        logger.info("Running patent_node...")
        state = patent_node(state)
        
        # Synthesis
        logger.info("Running synthesis_node...")
        state = synthesis_node(state)
        
        logger.info("Running briefing_node...")
        state = briefing_node(state)
        
        logger.info("Agent run completed successfully")
        return state
        
    except Exception as e:
        logger.error(f"Agent failed: {e}")
        logger.error(traceback.format_exc())
        # Return a partial state with error info instead of crashing
        return {
            "status": "failed",
            "error": str(e),
            "traceback": traceback.format_exc(),
            "final_briefing": {
                "executive_summary": f"Analysis failed due to an internal error: {e}",
                "verdict": "Error"
            }
        }
