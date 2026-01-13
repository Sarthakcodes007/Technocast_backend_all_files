import requests
import yfinance as yf
from typing import Dict, Any, Optional
from ..utils import get_env

def get_stock_data_yfinance(ticker: str) -> Dict[str, Any]:
    """Fetch stock data using yfinance (free, scraping-based)."""
    try:
        stock = yf.Ticker(ticker)
        info = stock.info
        
        # If no data found, info might be minimal
        if not info or 'regularMarketPrice' not in info:
            # Try history as fallback
            hist = stock.history(period="1d")
            if hist.empty:
                return {}
            price = hist['Close'].iloc[-1]
            return {
                "price": price,
                "currency": info.get("currency", "USD"),
                "market_cap": info.get("marketCap", "Unknown"),
                "52_week_range": f"{info.get('fiftyTwoWeekLow', '?')} - {info.get('fiftyTwoWeekHigh', '?')}",
                "trend": "Unknown" # Hard to determine from single point
            }

        return {
                "price": info.get("currentPrice") or info.get("regularMarketPrice"),
                "currency": info.get("currency", "USD"),
                "market_cap": str(info.get("marketCap", "Unknown")),
                "52_week_range": f"{info.get('fiftyTwoWeekLow')} - {info.get('fiftyTwoWeekHigh')}",
                "trend": info.get("recommendationKey", "Unknown")
            }
    except Exception as e:
        print(f"YFinance Error: {e}")
        return {}

def get_stock_data_polygon(ticker: str) -> Dict[str, Any]:
    """Fetch stock data using Polygon.io (Free Tier)."""
    key = get_env("FINANCIAL_API_1_KEY") # Polygon key
    if not key:
        return {}
    
    # Polygon free tier has limits and might be delayed, but let's try
    # Previous close
    url = f"https://api.polygon.io/v2/aggs/ticker/{ticker.upper()}/prev?adjusted=true&apiKey={key}"
    try:
        r = requests.get(url)
        data = r.json()
        if data.get("resultsCount", 0) > 0:
            res = data["results"][0]
            return {
                "price": res.get("c"),
                "currency": "USD",
                "market_cap": "Unknown (Polygon Free)", # Polygon free doesn't give market cap easily in one call
                "52_week_range": "Unknown",
                "trend": "Unknown"
            }
    except Exception as e:
        print(f"Polygon Error: {e}")
    return {}

def get_stock_data(ticker: str) -> Dict[str, Any]:
    # Try YFinance first as it's richer
    data = get_stock_data_yfinance(ticker)
    if data and data.get("price"):
        return data
    
    # Fallback to Polygon
    return get_stock_data_polygon(ticker)
