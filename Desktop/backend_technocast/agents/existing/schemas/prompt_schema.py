from pydantic import BaseModel
from typing import List, Optional

class PromptSchema(BaseModel):
    product_description: str
    product_category: str
    target_customer_segment: str
    geography: str
    technology_keywords: List[str]
