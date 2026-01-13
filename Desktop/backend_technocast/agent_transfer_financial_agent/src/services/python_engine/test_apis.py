import os
import requests
import json
from dotenv import load_dotenv
import google.generativeai as genai
from datetime import datetime, timedelta
import yfinance as yf

load_dotenv()

def test_gemini():
    print("\n--- Testing Gemini API ---")
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        print("FAIL: GEMINI_API_KEY not found")
        return
    
    try:
        genai.configure(api_key=key)
        model = genai.GenerativeModel('models/gemini-2.0-flash-lite')
        response = model.generate_content("Hello, reply with 'OK'.")
        print(f"Success: {response.text.strip()}")
    except Exception as e:
        print(f"FAIL: {e}")

def test_polygon():
    print("\n--- Testing Polygon.io API ---")
    key = os.getenv("POLYGON_API_KEY")
    if not key:
        print("FAIL: POLYGON_API_KEY not found")
        return

    ticker = "AAPL"
    try:
        # Test Details
        url = f"https://api.polygon.io/v3/reference/tickers/{ticker}?apiKey={key}"
        r = requests.get(url)
        if r.status_code == 200:
            print("Details Endpoint: OK")
        else:
            print(f"Details Endpoint FAIL: {r.status_code} - {r.text[:100]}")

        # Test Aggregates
        end = datetime.now().strftime('%Y-%m-%d')
        start = (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d')
        url = f"https://api.polygon.io/v2/aggs/ticker/{ticker}/range/1/day/{start}/{end}?adjusted=true&sort=asc&limit=10&apiKey={key}"
        r = requests.get(url)
        if r.status_code == 200:
            data = r.json()
            if "results" in data:
                print(f"Aggs Endpoint: OK (Got {len(data['results'])} bars)")
            else:
                print("Aggs Endpoint: OK but no results found")
        else:
            print(f"Aggs Endpoint FAIL: {r.status_code} - {r.text[:100]}")

    except Exception as e:
        print(f"FAIL: {e}")

def test_alphavantage():
    print("\n--- Testing AlphaVantage API ---")
    key = os.getenv("ALPHAVANTAGE_API_KEY")
    if not key:
        print("FAIL: ALPHAVANTAGE_API_KEY not found")
        return

    ticker = "AAPL"
    try:
        url = f"https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={ticker}&apikey={key}"
        r = requests.get(url)
        data = r.json()
        if "Time Series (Daily)" in data:
            print("Daily Series: OK")
        elif "Note" in data:
            print(f"API Limit Reached: {data['Note']}")
        else:
            print(f"FAIL: Unexpected response: {str(data)[:100]}")
    except Exception as e:
        print(f"FAIL: {e}")

def test_marketaux():
    print("\n--- Testing Marketaux API ---")
    key = os.getenv("MARKETAUX_API_KEY")
    if not key:
        print("FAIL: MARKETAUX_API_KEY not found")
        return

    try:
        url = f"https://api.marketaux.com/v1/news/all?symbols=TSLA&filter_entities=true&limit=3&api_token={key}"
        r = requests.get(url)
        if r.status_code == 200:
            data = r.json()
            print(f"News Endpoint: OK (Got {len(data.get('data', []))} items)")
        else:
            print(f"FAIL: {r.status_code} - {r.text[:100]}")
    except Exception as e:
        print(f"FAIL: {e}")

def test_tavily():
    print("\n--- Testing Tavily API ---")
    key = os.getenv("TAVILY_API_KEY")
    if not key:
        print("FAIL: TAVILY_API_KEY not found")
        return

    try:
        r = requests.post("https://api.tavily.com/search", 
                        json={"api_key": key, "query": "Tesla stock news", "topic": "news", "max_results": 2})
        if r.status_code == 200:
            data = r.json()
            print(f"Search Endpoint: OK (Got {len(data.get('results', []))} results)")
        else:
            print(f"FAIL: {r.status_code} - {r.text[:100]}")
    except Exception as e:
        print(f"FAIL: {e}")

def test_yfinance():
    print("\n--- Testing yfinance ---")
    try:
        stock = yf.Ticker("MSFT")
        hist = stock.history(period="5d")
        if not hist.empty:
            print(f"History: OK (Rows: {len(hist)})")
        else:
            print("History: Empty")
        
        info = stock.info
        if info and "currentPrice" in info:
            print(f"Info: OK (Price: {info['currentPrice']})")
        else:
            print("Info: Missing price data (might be rate limited or blocked)")
    except Exception as e:
        print(f"FAIL: {e}")

if __name__ == "__main__":
    print("Starting Comprehensive API Check...")
    test_gemini()
    test_polygon()
    test_alphavantage()
    test_marketaux()
    test_tavily()
    test_yfinance()
    print("\nCheck Complete.")
