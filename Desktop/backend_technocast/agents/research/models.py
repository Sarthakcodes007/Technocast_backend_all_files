from typing import List, Optional, Dict, Any
from pydantic import BaseModel


class Paper(BaseModel):
    id: str
    title: str
    abstract: Optional[str] = None
    authors: List[str] = []
    venue: Optional[str] = None
    year: Optional[int] = None
    doi: Optional[str] = None
    url: Optional[str] = None
    pdf_url: Optional[str] = None
    source: str
    extra: Dict[str, Any] = {}


class QueryState(BaseModel):
    query: str
    subtopics: List[str] = []
    keywords: List[str] = []
    results: List[Paper] = []
    downloads: List[str] = []
    errors: List[str] = []

