from typing import List, TypedDict, Optional

class AgentState(TypedDict):
    user_prompt: str
    search_query: str
    patents: List[dict]
    summaries: List[dict]
    decision: Optional[str]
    iteration: int
