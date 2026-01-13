from pydantic import BaseModel
from typing import List

class CompanySchema(BaseModel):
    company_name: str
    product_description: str
    product_category: str
    target_customer_segment: str
    geography: str
    price_point: str
    company_size: str
    evidence_urls: List[str]
    match_score: float
