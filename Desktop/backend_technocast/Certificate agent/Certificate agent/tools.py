from tavily import TavilyClient
import os
from dotenv import load_dotenv

load_dotenv()

tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))

def tavily_search(query: str) -> dict:
    response = tavily.search(
        query=query,
        search_depth="advanced",
        include_answer=False,   # IMPORTANT
        include_raw_content=False,
        max_results=6
    )
    return response
