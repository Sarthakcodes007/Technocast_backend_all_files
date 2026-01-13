import os
import json
import operator
from typing import Annotated, List, TypedDict, Optional, Union
from pydantic import BaseModel, Field
from langchain_groq import ChatGroq
from langchain_community.tools.tavily_search import TavilySearchResults
from langchain_core.messages import SystemMessage, HumanMessage, BaseMessage
from langgraph.graph import StateGraph, END
from dotenv import load_dotenv

load_dotenv()

# --- CONFIGURATION ---
# Keys are loaded from .env
# GROQ_API_KEY and TAVILY_API_KEY must be set in environment

# Using a lower temperature for higher factual consistency
llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.1)
search_tool = TavilySearchResults(max_results=5)

# ==========================================
# 1. STRICT DATA SCHEMAS
# ==========================================

class BOMComponent(BaseModel):
    component_name: str = Field(..., description="Technical name of the Raw Material (e.g., 'Limestone', 'Gypsum'). NOT intermediate products like 'Clinker'.")
    function: str = Field(..., description="Role in the product (e.g., 'Calcium Source', 'Setting Time Regulator')")
    ratio_percent: str = Field(..., description="Approximate percentage by weight (e.g., '60-65%')")
    est_cost_per_unit: str = Field(..., description="Cost per kg/ton in INR")
    sourcing_status: str = Field(..., description="'Mined', 'Imported', or 'Locally Sourced'")

class VendorProfile(BaseModel):
    name: str
    location: str
    category: str = Field(..., description="e.g., 'Raw Material Supplier', 'OEM Manufacturer'")
    certifications: str
    website_or_contact: str

class TechnicalProcurementReport(BaseModel):
    product_name: str
    industry_sector: str
    
    # The Agent must think about the process first
    manufacturing_process_summary: str = Field(..., description="Step-by-step technical process (e.g., Crushing -> Kiln -> Grinding)")
    
    # Detailed BOM
    bill_of_materials: List[BOMComponent] = Field(..., description="List of INITIAL raw materials required.")
    
    # Commercials
    total_production_cost_estimate: str
    top_10_indian_vendors: List[VendorProfile]

class AgentState(TypedDict):
    product_query: str
    research_logs: List[str] # Keeping a log to debug if needed
    search_context: str
    final_report: Optional[dict]

# ==========================================
# 2. ENGINEERED NODES
# ==========================================

def technical_researcher(state: AgentState):
    """
    Searches for Chemical/Mechanical composition rather than just 'suppliers'.
    """
    product = state['product_query']
    print(f"--- 🧪 ENGINEERING RESEARCH: {product} ---")
    
    # Technical queries to force 'Recipe' discovery
    queries = [
        f"raw material chemical composition ingredients of {product}",
        f"manufacturing process flow chart inputs for {product}",
        f"industrial formulation percentage breakdown {product}",
        f"top 10 raw material suppliers for {product} in India",
        f"current price of raw materials for {product} India 2024 2025",
        f"electronic components subsystems and parts list for {product}",
        f"bill of materials for {product} including electronics and hardware",
        f"key suppliers for components of {product} in India",
        f"payloads sensors and communication modules for {product}",
        f"technical specifications and components of {product}"
    ]
    
    aggregated_context = []
    
    for q in queries:
        try:
            results = search_tool.invoke(q)
            for r in results:
                # We prioritize the snippet to find keywords like "Limestone", "Silica", "Resin"
                snippet = r.get('content', '')[:500]
                aggregated_context.append(f"Query: {q} | Info: {snippet}")
        except: continue
        
    return {"search_context": "\n".join(aggregated_context)[:12000]}

def process_engineer_analyst(state: AgentState):
    """
    Think like a Process Engineer first, then a Procurement Officer.
    """
    print("--- ⚙️ PROCESS ENGINEERING & COSTING ---")
    
    product = state['product_query']
    context = state['search_context']
    
    # Updated Prompt for STRICTNESS
    system_prompt = f"""
    You are a Senior Process Engineer and Supply Chain Expert.
    
    YOUR TASK:
    Create a detailed procurement report for '{product}'.
    
    CRITICAL INSTRUCTIONS FOR BOM (Bill of Materials):
    1. **NO INTERMEDIATES**: Do not list intermediate products created *during* the process (e.g., for Cement, do NOT list 'Clinker' as a raw material, because Clinker is made from Limestone + Clay inside the factory).
    2. **ROOT INGREDIENTS & COMPONENTS**: List the actual inputs entering the factory gate.
       - For Process Industries: Limestone, Clay, Gypsum, Chemicals.
       - For Discrete Manufacturing (e.g., Drones, Robots, Electronics): List major **Subsystems and Components** (e.g., 'Flight Controller', 'BLDC Motors', 'Carbon Fiber Frame', 'LiPo Battery', 'Payloads (High-Resolution Camera, Thermal, LiDAR)', 'Communication Modules (RF Transmitters, Datalinks)', 'Sensors').
    3. **MISSING DATA**: If search results are vague, use your internal training data to provide the STANDARD INDUSTRIAL FORMULA or COMPONENT LIST for '{product}'.
    4. **COSTING**: Estimate costs in INR based on Indian market rates.
    
    CRITICAL INSTRUCTIONS FOR VENDORS:
    1. List exactly 10 Indian vendors relevant to the supply chain (either manufacturers of the final product or suppliers of the major raw materials).
    
    Output strictly in JSON.
    """
    
    structured_llm = llm.with_structured_output(TechnicalProcurementReport)
    
    try:
        # We explicitly ask the model to 'think' about the process in the prompt
        response = structured_llm.invoke([
            SystemMessage(content=system_prompt),
            HumanMessage(content=f"Engineering Data:\n{context}")
        ])
        return {"final_report": response.model_dump()}
    except Exception as e:
        return {"final_report": {"error": str(e)}}

# ==========================================
# 3. GRAPH BUILD
# ==========================================

builder = StateGraph(AgentState)
builder.add_node("researcher", technical_researcher)
builder.add_node("analyst", process_engineer_analyst)
builder.set_entry_point("researcher")
builder.add_edge("researcher", "analyst")
builder.add_edge("analyst", END)
agent = builder.compile()

def run_agent(product_query: str) -> dict:
    """
    Runs the procurement agent for a given product query.
    Returns the TechnicalProcurementReport as a dict.
    """
    result = agent.invoke({"product_query": product_query})
    return result.get("final_report", {})
