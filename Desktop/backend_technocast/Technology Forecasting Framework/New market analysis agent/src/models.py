from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class Source(BaseModel):
    title: str
    url: str

# --- Level 0: Scope Lock ---
class Level0Output(BaseModel):
    technology_definition: str = Field(..., description="Restate the technology/product in 3 precise sentences.")
    application_domains: List[str] = Field(..., description="Identify intended application domains.")
    assumptions: List[str] = Field(..., description="List explicit assumptions.")
    exclusions: List[str] = Field(..., description="List explicit exclusions.")
    summary: str = Field(..., description="5-line human summary.")
    sources: List[Source] = Field(default_factory=list, description="List of sources used for this analysis.")

# --- Level 1: Requirements & Tech Readiness ---
class Requirement(BaseModel):
    id: str
    description: str
    type: str = Field(..., description="Functional or Performance")
    metric: Optional[str] = None
    target_value: Optional[str] = None

class TRLAssessment(BaseModel):
    current_trl: int
    justification: str
    evidence: List[str]

class Level1Output(BaseModel):
    requirements: List[Requirement]
    trl_assessment: TRLAssessment
    gap_list: List[str] = Field(..., description="Missing evidence/tests required to move up 1 TRL level.")
    trl_advancement_plan: List[str] = Field(default_factory=list, description="Actionable steps to reach the next TRL level.")
    sources: List[Source] = Field(default_factory=list, description="List of sources used for this analysis.")

# --- Level 2: Use-Cases & Capability Gap ---
class UseCaseGap(BaseModel):
    use_case: str
    current_capability: str
    capability_gap: str
    acceptance_threshold: str

class Level2Output(BaseModel):
    use_case_matrix: List[UseCaseGap]
    acceptance_criteria: Dict[str, str]
    sources: List[Source] = Field(default_factory=list, description="List of sources used for this analysis.")

# --- Level 3: Market & Ecosystem ---
class Competitor(BaseModel):
    name: str
    technology: str
    key_features: List[str]

class Supplier(BaseModel):
    name: str
    origin: str = Field(..., description="'Indian' or 'Global'")
    details: str = Field(..., description="Contact info, website, or key capabilities")

class Ecosystem(BaseModel):
    users: List[str]
    suppliers: List[Supplier]
    competitors: List[Competitor]
    stakeholders: List[str]

class Subsystem(BaseModel):
    name: str
    description: str
    key_components: List[str]
    suppliers: List[Supplier] = Field(default_factory=list, description="Suppliers specific to this subsystem")

class Level3Output(BaseModel):
    ecosystem_map: Ecosystem
    subsystems: List[Subsystem] = Field(default_factory=list, description="Breakdown of major subsystems and their supply chain.")
    ongoing_programs: List[str]
    sources: List[Source] = Field(default_factory=list, description="List of sources used for this analysis.")

# --- Level 4: IP, Standards & Regulatory ---
class Level4Output(BaseModel):
    patent_landscape_summary: str
    standards_checklist: List[str]
    regulatory_risks: List[str]
    export_control_risks: List[str]
    sources: List[Source] = Field(default_factory=list, description="List of sources used for this analysis.")

# --- Level 5: Risk Register ---
class Risk(BaseModel):
    description: str
    category: str
    likelihood: str
    impact: str
    mitigation: str

class Level5Output(BaseModel):
    risk_register: List[Risk]
    mitigation_roadmap: List[str]
    sources: List[Source] = Field(default_factory=list, description="List of sources used for this analysis.")

# --- Level 6: Consolidated Deliverable ---
class Level6Output(BaseModel):
    executive_summary: str
    deliverables_index: List[str]
    readiness_statement: str = Field(..., description="Go / No-Go readiness statement")
    sources: List[Source] = Field(default_factory=list, description="List of sources used for this analysis.")
