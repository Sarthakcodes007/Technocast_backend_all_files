import os
import requests
import json
import yfinance as yf
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

def print_result(api_name, status, details=""):
    color = "\033[92m" if status == "PASS" else "\033[91m"
    reset = "\033[0m"
    print(f"[{color}{status}{reset}] {api_name}: {details}")

def test_gemini():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print_result("Gemini", "FAIL", "No API Key found")
        return

    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("models/gemini-2.0-flash-lite")
        response = model.generate_content("Say 'Hello' in JSON: {\"message\": \"Hello\"}")
        if response and response.text:
            print_result("Gemini", "PASS", "Generated content successfully")
        else:
            print_result("Gemini", "FAIL", "Empty response")
    except Exception as e:
        print_result("Gemini", "FAIL", str(e))

def test_polygon():
    api_key = os.getenv("POLYGON_API_KEY")
    if not api_key:
        print_result("Polygon", "SKIP", "No API Key")
        return

    try:
        url = f"https://api.polygon.io/v3/reference/tickers/AAPL?apiKey={api_key}"
        r = requests.get(url)
        if r.status_code == 200:
            data = r.json()
            if "results" in data:
                print_result("Polygon", "PASS", f"Fetched AAPL data. Name: {data['results'].get('name')}")
            else:
                print_result("Polygon", "FAIL", f"No results. Resp: {str(data)[:100]}")
        else:
            print_result("Polygon", "FAIL", f"Status {r.status_code}: {r.text[:100]}")
    except Exception as e:
        print_result("Polygon", "FAIL", str(e))

def test_alphavantage():
    api_key = os.getenv("ALPHAVANTAGE_API_KEY")
    if not api_key:
        print_result("AlphaVantage", "SKIP", "No API Key")
        return

    try:
        url = f"https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=IBM&apikey={api_key}"
        r = requests.get(url)
        if r.status_code == 200:
            data = r.json()
            if "Time Series (Daily)" in data:
                print_result("AlphaVantage", "PASS", "Fetched IBM daily series")
            elif "Information" in data:
                 print_result("AlphaVantage", "WARN", f"Rate limit or info: {data['Information']}")
            else:
                print_result("AlphaVantage", "FAIL", f"Unexpected format: {str(data)[:100]}")
        else:
            print_result("AlphaVantage", "FAIL", f"Status {r.status_code}")
    except Exception as e:
        print_result("AlphaVantage", "FAIL", str(e))

def test_marketaux():
    api_key = os.getenv("MARKETAUX_API_KEY")
    if not api_key:
        print_result("Marketaux", "SKIP", "No API Key")
        return

    try:
        url = f"https://api.marketaux.com/v1/news/all?symbols=AAPL&limit=1&api_token={api_key}"
        r = requests.get(url)
        if r.status_code == 200:
            data = r.json()
            if "data" in data:
                count = len(data["data"])
                print_result("Marketaux", "PASS", f"Fetched {count} news items")
            else:
                print_result("Marketaux", "FAIL", f"No data key: {str(data)[:100]}")
        else:
            print_result("Marketaux", "FAIL", f"Status {r.status_code}: {r.text[:100]}")
    except Exception as e:
        print_result("Marketaux", "FAIL", str(e))

def test_tavily():
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        print_result("Tavily", "SKIP", "No API Key")
        return

    try:
        url = "https://api.tavily.com/search"
        payload = {"api_key": api_key, "query": "Apple Inc stock news", "max_results": 2}
        r = requests.post(url, json=payload)
        if r.status_code == 200:
            data = r.json()
            if "results" in data:
                print_result("Tavily", "PASS", f"Fetched {len(data['results'])} results")
            else:
                print_result("Tavily", "FAIL", f"No results key: {str(data)[:100]}")
        else:
            print_result("Tavily", "FAIL", f"Status {r.status_code}: {r.text[:100]}")
    except Exception as e:
        print_result("Tavily", "FAIL", str(e))

def test_yfinance():
    try:
        ticker = yf.Ticker("MSFT")
        hist = ticker.history(period="5d")
        if not hist.empty:
            print_result("yfinance", "PASS", f"Fetched MSFT history. Last close: {hist['Close'].iloc[-1]:.2f}")
        else:
            print_result("yfinance", "FAIL", "History empty")
    except Exception as e:
        print_result("yfinance", "FAIL", str(e))

if __name__ == "__main__":
    print("--- Starting API Verification ---")
    test_gemini()
    test_polygon()
    test_alphavantage()
    test_marketaux()
    test_tavily()
    test_yfinance()
    print("--- Verification Complete ---")
