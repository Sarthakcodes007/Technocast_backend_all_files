import os
import json
import operator
from typing import Annotated, List, TypedDict, Literal, Optional
from pydantic import BaseModel, Field
from langchain_groq import ChatGroq
from langchain_community.tools.tavily_search import TavilySearchResults
from langchain_core.messages import SystemMessage, HumanMessage
from langgraph.graph import StateGraph, END

# --- CONFIGURATION ---
os.environ["GROQ_API_KEY"] = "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" 
os.environ["TAVILY_API_KEY"] = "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" 

llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.1)
search_tool = TavilySearchResults(max_results=5)

# ==========================================
# 1. SCHEMAS: The Structure of Truth
# ==========================================

class SourcingDetail(BaseModel):
    vendor_name: str
    region: str = Field(..., description="e.g., 'Mumbai, India' or 'Shenzhen, China'")
    availability_status: str = Field(..., description="Vital for timeline: 'In Stock', 'Made to Order', 'Backordered'")
    estimated_lead_time: str = Field(..., description="Vital for timeline: e.g., '3-5 Days', '4 Weeks'")
    link_or_contact: str = Field(..., description="Website or search query reference")

class BOMComponent(BaseModel):
    component_name: str
    specifications: str = Field(..., description="Technical Spec (e.g., 'F405 Flight Controller' or 'Limestone 90% CaCO3')")
    is_critical_path: bool = Field(..., description="Is this a bottleneck item? (True/False)")
    # We ask the LLM to find at least 1-2 real sources
    sources: List[SourcingDetail] 

class MasterProcurementPlan(BaseModel):
    product_name: str
    industry_type: Literal["Mechanical/Electronics", "Chemical/Process", "Software/Service"]
    
    # The Detailed Breakdown
    bill_of_materials: List[BOMComponent]
    
    # Timeline Intelligence (Self-derived)
    timeline_critical_factors: List[str] = Field(..., description="List of risks discovered during sourcing (e.g., 'Flight controllers require import from China - Customs delay risk')")

class AgentState(TypedDict):
    query: str
    product_type: str
    bom_structure: List[str] # Intermediate list of component names
    sourcing_data: str
    final_report: dict

# ==========================================
# 2. NODES: The Logic Flow
# ==========================================

def strategist_node(state: AgentState):
    """
    Step 1: Understand the Physics of the product.
    Determine if we need 'Ingredients' or 'Parts'.
    """
    print(f"--- 🧭 STRATEGIZING FOR: {state['query']} ---")
    
    # Rapid classification
    class Classification(BaseModel):
        type: Literal["Mechanical/Electronics", "Chemical/Process"]
        
    classifier = llm.with_structured_output(Classification)
    res = classifier.invoke(f"Classify the manufacturing type of: {state['query']}")
    
    return {"product_type": res.type}

def bom_architect_node(state: AgentState):
    """
    Step 2: Define WHAT to buy (The Skeleton).
    We do not look for vendors yet, just technical specs.
    """
    print("--- 📐 ARCHITECTING BOM ---")
    ptype = state['product_type']
    
    # Search for the *Standard* BOM first
    q = f"standard bill of materials breakdown for {state['query']} {ptype} technical specs"
    search_res = search_tool.invoke(q)
    context = str([r['content'] for r in search_res])[:4000]
    
    # Extract list of critical components
    class BOMList(BaseModel):
        components: List[str] = Field(..., description="List of 5-7 MAJOR components/ingredients only")
        
    extractor = llm.with_structured_output(BOMList)
    prompt = f"Based on research: {context}. List the 5-7 most critical components for '{state['query']}'."
    res = extractor.invoke(prompt)
    
    return {"bom_structure": res.components}

def sourcing_specialist_node(state: AgentState):
    """
    Step 3: The Hunter.
    Takes the list from Step 2 and hunts for availability/timeline info.
    """
    print("--- 🛒 SOURCING VENDORS & TIMELINE DATA ---")
    
    components = state['bom_structure']
    aggregated_context = []
    
    # We loop through the critical components to find SPECIFIC sources
    # This ensures we get "Flight Controller" vendors, not just generic "Drone" vendors.
    for comp in components:
        # Optimized query for Sourcing + Timeline
        q = f"buy {comp} for {state['query']} India price availability lead time vendor"
        try:
            results = search_tool.invoke(q)
            for r in results:
                # We prioritize text that mentions 'stock', 'delivery', 'weeks', 'days'
                snippet = r['content'][:300]
                aggregated_context.append(f"Component: {comp} | Info: {snippet} | Source: {r['url']}")
        except: continue
        
    return {"sourcing_data": "\n".join(aggregated_context)[:15000]}

def procurement_analyst_node(state: AgentState):
    """
    Step 4: The Synthesizer.
    Combines BOM + Sourcing Data into the final generalized JSON.
    """
    print("--- 📝 FINALIZING PROCUREMENT REPORT ---")
    
    context = state['sourcing_data']
    
    system_prompt = f"""
    You are a Global Sourcing Manager.
    Generate a JSON report for '{state['query']}'.
    
    CRITICAL INSTRUCTIONS:
    1. **Mapping**: Match the research data to the BOM components.
    2. **Timeline Vital Info**: Look for keywords in the text like "ships from China", "backordered", "lead time 4 weeks", "ready stock". 
       - If a part is imported, mark 'estimated_lead_time' as high (e.g., 2-4 weeks).
       - If a part is 'ready stock', mark lead time low (e.g., 3 days).
    3. **Generalized**: This must work for Chemicals (suppliers of acid) or Drones (suppliers of motors).
    
    Output strictly using the MasterProcurementPlan schema.
    """
    
    structured_llm = llm.with_structured_output(MasterProcurementPlan)
    
    try:
        report = structured_llm.invoke([
            SystemMessage(content=system_prompt),
            HumanMessage(content=f"Sourcing Data:\n{context}")
        ])
        return {"final_report": report.model_dump()}
    except Exception as e:
        return {"final_report": {"error": str(e)}}

# ==========================================
# 3. GRAPH BUILD
# ==========================================

builder = StateGraph(AgentState)
builder.add_node("strategist", strategist_node)
builder.add_node("architect", bom_architect_node)
builder.add_node("sourcer", sourcing_specialist_node)
builder.add_node("analyst", procurement_analyst_node)

builder.set_entry_point("strategist")
builder.add_edge("strategist", "architect")
builder.add_edge("architect", "sourcer")
builder.add_edge("sourcer", "analyst")
builder.add_edge("analyst", END)

agent = builder.compile()

# ==========================================
# 4. EXECUTION
# ==========================================

if __name__ == "__main__":
    # TRY: "FPV Drone", "Portland Cement", "Electric Bicycle"
    query = input("Enter Product to Source: ")
    result = agent.invoke({"query": query})
    print(json.dumps(result['final_report'], indent=2))
