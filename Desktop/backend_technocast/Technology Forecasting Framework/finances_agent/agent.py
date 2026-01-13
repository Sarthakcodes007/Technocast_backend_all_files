import json
import google.generativeai as genai
from typing import Optional
from .utils import get_env
from .models import (
    AgentOutput, QueryClassification, TechnologyEcosystem, 
    CompanyAnalysis, FinancialData, ResearchLab, Startup
)
from .tools.search import search_tavily, search_serpapi_scholar, search_news
from .tools.finance import get_stock_data
from .tools.github_tool import get_github_stats

class FinancialAgent:
    def __init__(self):
        self.api_key = get_env("GEMINI_API_KEY")
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY not found in environment")
        genai.configure(api_key=self.api_key)
        self.model = genai.GenerativeModel('gemini-2.0-flash-lite')

    def _call_llm(self, prompt: str, response_schema=None) -> str:
        try:
            generation_config = {}
            if response_schema:
                generation_config["response_mime_type"] = "application/json"
                generation_config["response_schema"] = response_schema
            
            response = self.model.generate_content(prompt, generation_config=generation_config)
            return response.text
        except Exception as e:
            print(f"LLM Call Error: {e}")
            return "{}"

    def level_1_classify(self, query: str) -> QueryClassification:
        print(f"--- Level 1: Classifying '{query}' ---")
        prompt = f"""
        Classify the user query into 'technology' or 'company'.
        
        Examples:
        - "Machine Learning" -> technology
        - "Tesla" -> company
        - "Generative AI market" -> technology
        - "OpenAI financials" -> company
        
        Query: {query}
        
        Return JSON matching QueryClassification model.
        """
        # We can use the Pydantic schema for strict JSON if supported by the library version, 
        # or just ask for JSON and parse. sticking to simple JSON mode for safety.
        
        schema = {
            "type": "object",
            "properties": {
                "query_type": {"type": "string", "enum": ["technology", "company"]},
                "normalized_query": {"type": "string"},
                "confidence": {"type": "number"}
            },
            "required": ["query_type", "normalized_query", "confidence"]
        }
        
        res = self._call_llm(prompt, response_schema=schema)
        data = json.loads(res)
        return QueryClassification(**data)

    def level_2a_technology(self, query: str) -> TechnologyEcosystem:
        print(f"--- Level 2A: Analyzing Technology '{query}' ---")
        
        # 1. Discover Labs & Startups
        print("  > Searching for labs and startups...")
        labs_data = search_tavily(f"top research labs working on {query}")
        startups_data = search_tavily(f"top startups working on {query}")
        
        # 2. Ecosystem Size & Growth
        print("  > Estimating ecosystem size & growth...")
        market_data = search_tavily(f"{query} market size ecosystem valuation 2024 2025")
        github_data = get_github_stats(query)
        scholar_data = search_serpapi_scholar(f"{query} review survey 2024")
        
        # 3. Synthesize with LLM
        context = {
            "labs_search": labs_data,
            "startups_search": startups_data,
            "market_search": market_data,
            "github_stats": github_data,
            "scholar_stats": len(scholar_data)
        }
        
        prompt = f"""
        Analyze the technology ecosystem for: {query}
        
        Context:
        {json.dumps(context, indent=2)}
        
        Tasks:
        1. Identify 3-5 research labs.
        2. Identify 3-5 startups.
        3. Estimate ecosystem size (if mentioned in context, else 'Unknown').
        4. Infer growth signal (High/Medium/Low) based on GitHub ({github_data['total_repos']} repos) and Research activity.
        5. List geographic distribution if visible.
        
        Return JSON matching TechnologyEcosystem model.
        """
        
        schema = {
            "type": "object",
            "properties": {
                "ecosystem_size_estimate": {"type": "string"},
                "geographic_distribution": {"type": "array", "items": {"type": "string"}},
                "growth_signal": {"type": "string"},
                "research_labs": {
                    "type": "array", 
                    "items": {"type": "object", "properties": {"name": {"type": "string"}, "focus_area": {"type": "string"}, "location": {"type": "string"}}}
                },
                "startups": {
                    "type": "array",
                    "items": {"type": "object", "properties": {"name": {"type": "string"}, "description": {"type": "string"}, "location": {"type": "string"}}}
                }
            }
        }
        
        res = self._call_llm(prompt, response_schema=schema)
        data = json.loads(res)
        return TechnologyEcosystem(**data)

    def level_2b_company(self, query: str) -> CompanyAnalysis:
        print(f"--- Level 2B: Analyzing Company '{query}' ---")
        
        # 1. Determine Public/Private & Ticker
        print("  > identifying company status...")
        status_search = search_tavily(f"is {query} a public or private company stock ticker")
        
        # Ask LLM to extract ticker
        ticker_prompt = f"""
        Based on search results, is {query} public? If yes, what is the ticker?
        Results: {json.dumps(status_search)}
        Return JSON: {{ "is_public": bool, "ticker": "SYMBOL" or null }}
        """
        ticker_res = self._call_llm(ticker_prompt, response_schema={"type": "object", "properties": {"is_public": {"type": "boolean"}, "ticker": {"type": "string"}}})
        ticker_data = json.loads(ticker_res)
        
        financials = FinancialData()
        is_public = ticker_data.get("is_public", False)
        ticker = ticker_data.get("ticker")
        
        if is_public and ticker:
            print(f"  > Fetching financial data for {ticker}...")
            fin_data = get_stock_data(ticker)
            financials = FinancialData(**fin_data) if fin_data else FinancialData()
        else:
            print("  > Estimating private valuation...")
            val_search = search_tavily(f"{query} company valuation funding rounds 2024")
            # Synthesize valuation
            val_prompt = f"Estimate valuation for private company {query} based on: {json.dumps(val_search)}. Return just the string estimate."
            financials.valuation_estimate = self._call_llm(val_prompt).strip()

        # 2. News & Sentiment
        print("  > Analyzing news & sentiment...")
        news = search_news(query)
        
        prompt = f"""
        Analyze sentiment for company {query}.
        News: {json.dumps(news)}
        Return a short sentiment summary string.
        """
        sentiment = self._call_llm(prompt).strip()
        
        return CompanyAnalysis(
            company_name=query,
            is_public=is_public,
            financials=financials,
            recent_news=news,
            sentiment=sentiment
        )

    def run(self, user_query: str) -> AgentOutput:
        # Level 1
        classification = self.level_1_classify(user_query)
        
        tech_data = None
        comp_data = None
        
        # Level 2 Switch
        if classification.query_type == "technology":
            tech_data = self.level_2a_technology(classification.normalized_query)
        else:
            comp_data = self.level_2b_company(classification.normalized_query)
            
        # Level 3 Output
        return AgentOutput(
            query_analysis=classification,
            technology_data=tech_data,
            company_data=comp_data
        )
