from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Union, Any

class QueryClassification(BaseModel):
    query_type: Literal["technology", "company"]
    normalized_query: str
    confidence: float

class ResearchLab(BaseModel):
    name: str
    focus_area: Optional[str] = None
    location: Optional[str] = None

class Startup(BaseModel):
    name: str
    description: Optional[str] = None
    location: Optional[str] = None

class TechnologyEcosystem(BaseModel):
    ecosystem_size_estimate: str
    geographic_distribution: List[str]
    growth_signal: Any # Can be dict or string
    research_labs: List[ResearchLab]
    startups: List[Startup]

class FinancialData(BaseModel):
    stock_price: Optional[float] = None
    market_cap: Optional[str] = None
    range_52_week: Optional[str] = None
    trend: Optional[str] = None
    valuation_estimate: Optional[str] = None # For private companies
    currency: str = "USD"

class CompanyAnalysis(BaseModel):
    company_name: str
    is_public: bool
    financials: FinancialData
    recent_news: List[dict]
    sentiment: Optional[str] = None

class AgentOutput(BaseModel):
    query_analysis: QueryClassification
    technology_data: Optional[TechnologyEcosystem] = None
    company_data: Optional[CompanyAnalysis] = None
    status: str = "success"
