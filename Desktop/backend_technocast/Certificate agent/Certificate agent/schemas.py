from pydantic import BaseModel
from typing import List

class TechInput(BaseModel):
    technology: str

class DomainOutput(BaseModel):
    domains: List[str]

class Certification(BaseModel):
    name: str
    issuer: str
    category: str
    relevance: str
    confidence: float
    source: str

class CertificationReport(BaseModel):
    technology: str
    certifications: List[Certification]
