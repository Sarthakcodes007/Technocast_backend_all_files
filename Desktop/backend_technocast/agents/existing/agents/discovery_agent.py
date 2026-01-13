from tavily import TavilyClient
from agents.existing.config import TAVILY_API_KEY
from agents.existing.schemas.prompt_schema import PromptSchema

tavily = TavilyClient(api_key=TAVILY_API_KEY)

def discover_companies(parsed_prompt: PromptSchema):
    query = (
        f"{parsed_prompt.product_description} "
        f"{parsed_prompt.product_category} "
        f"{parsed_prompt.geography} companies"
    )

    results = tavily.search(
        query=query,
        search_depth="advanced",
        max_results=10
    )

    companies = []
    for r in results.get("results", []):
        companies.append({
            "company_name": r.get("title"),
            "content": r.get("content"),
            "url": r.get("url")
        })

    return companies
