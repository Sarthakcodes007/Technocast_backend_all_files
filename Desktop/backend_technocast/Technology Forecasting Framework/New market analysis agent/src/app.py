import streamlit as st
import sys
import os

# Add project root to sys.path to allow imports from src
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import json
import time
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from src.agent import MarketAnalysisAgent
from src.models import Level0Output, Level1Output, Level2Output, Level3Output, Level4Output, Level5Output, Level6Output

# --- Page Config ---
st.set_page_config(
    page_title="R&D Market Analysis Agent",
    page_icon="🚀",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --- Custom CSS ---
st.markdown("""
<style>
    .main-header {
        font-size: 2.5rem;
        color: #1E88E5;
        text-align: center;
        margin-bottom: 1rem;
    }
    .sub-header {
        font-size: 1.5rem;
        color: #424242;
        margin-top: 2rem;
        border-bottom: 2px solid #E0E0E0;
    }
    .stButton>button {
        width: 100%;
        background-color: #1E88E5;
        color: white;
    }
    .success-box {
        padding: 1rem;
        background-color: #E8F5E9;
        border-left: 5px solid #4CAF50;
        border-radius: 4px;
        margin: 1rem 0;
    }
</style>
""", unsafe_allow_html=True)

# --- Sidebar ---
with st.sidebar:
    st.image("https://img.icons8.com/color/96/000000/artificial-intelligence.png", width=80)
    st.title("Agent Settings")
    st.markdown("---")
    
    st.subheader("Configuration")
    api_provider = st.selectbox("LLM Provider", ["OpenAI", "Gemini"], index=0)
    
    st.markdown("---")
    st.info("This agent performs a 6-level deep dive analysis for Indian R&D context.")
    st.markdown("Made with ❤️ for DRDO/ISRO/Strategic Sectors.")

# --- Main App ---
st.markdown('<div class="main-header">🚀 Agentic R&D Market Analysis Portal</div>', unsafe_allow_html=True)
st.markdown("Enter a technology topic below to generate a comprehensive market, technical, and risk analysis report.")

# Session State for storing results
if 'results' not in st.session_state:
    st.session_state.results = {}
if 'agent' not in st.session_state:
    st.session_state.agent = None

topic = st.text_input("Enter Technology Topic (e.g., 'Hypersonic Scramjet', 'Quantum Key Distribution')", "")

if st.button("🚀 Run Analysis"):
    if not topic:
        st.error("Please enter a topic first.")
    else:
        try:
            # Initialize Agent
            with st.spinner("Initializing Agent..."):
                agent = MarketAnalysisAgent()
                st.session_state.agent = agent
                st.session_state.results = {} # Reset results
            
            # --- LEVEL 0 ---
            st.markdown('<div class="sub-header">Level 0: Scope Lock</div>', unsafe_allow_html=True)
            with st.spinner("Executing Level 0 (Scope Definition)..."):
                l0_out = agent.execute_level_0(topic)
                st.session_state.results['l0'] = l0_out
                
                col1, col2 = st.columns([2, 1])
                with col1:
                    st.success(f"**Definition:** {l0_out.technology_definition}")
                    st.info(f"**Summary:** {l0_out.summary}")
                with col2:
                    st.write("**Applications:**")
                    for app in l0_out.application_domains:
                        st.markdown(f"- {app}")
            
            # --- LEVEL 1 ---
            st.markdown('<div class="sub-header">Level 1: Requirements & TRL</div>', unsafe_allow_html=True)
            with st.spinner("Executing Level 1 (Requirements & TRL)..."):
                l1_out = agent.execute_level_1(l0_out)
                st.session_state.results['l1'] = l1_out
                
                # TRL Gauge
                fig = go.Figure(go.Indicator(
                    mode = "gauge+number",
                    value = l1_out.trl_assessment.current_trl,
                    domain = {'x': [0, 1], 'y': [0, 1]},
                    title = {'text': "Current TRL"},
                    gauge = {
                        'axis': {'range': [1, 9]},
                        'bar': {'color': "#1E88E5"},
                        'steps': [
                            {'range': [1, 3], 'color': "#FFEBEE"},
                            {'range': [3, 6], 'color': "#E3F2FD"},
                            {'range': [6, 9], 'color': "#E8F5E9"}],
                    }
                ))
                st.plotly_chart(fig, use_container_width=True)
                
                st.write("**Key Requirements:**")
                req_df = pd.DataFrame([r.model_dump() for r in l1_out.requirements])
                st.dataframe(req_df[['id', 'type', 'description', 'target_value']], use_container_width=True)

            # --- LEVEL 2 ---
            st.markdown('<div class="sub-header">Level 2: Use-Cases & Gaps</div>', unsafe_allow_html=True)
            with st.spinner("Executing Level 2 (Capability Gaps)..."):
                l2_out = agent.execute_level_2(l0_out, l1_out)
                st.session_state.results['l2'] = l2_out
                
                for uc in l2_out.use_case_matrix:
                    with st.expander(f"Use Case: {uc.use_case}"):
                        st.markdown(f"**Current Capability:** {uc.current_capability}")
                        st.markdown(f"**Gap:** {uc.capability_gap}")
                        st.markdown(f"**Acceptance Threshold:** {uc.acceptance_threshold}")

            # --- LEVEL 3 ---
            st.markdown('<div class="sub-header">Level 3: Ecosystem</div>', unsafe_allow_html=True)
            with st.spinner("Executing Level 3 (Market Ecosystem)..."):
                l3_out = agent.execute_level_3(l0_out)
                st.session_state.results['l3'] = l3_out
                
                col1, col2 = st.columns(2)
                with col1:
                    st.write("### 🏛️ Users")
                    for u in l3_out.ecosystem_map.users:
                        st.markdown(f"- {u}")
                    
                    st.write("### 🏭 Suppliers")
                    for s in l3_out.ecosystem_map.suppliers:
                        st.markdown(f"- {s}")

                with col2:
                    st.write("### ⚔️ Competitors")
                    comp_data = []
                    for c in l3_out.ecosystem_map.competitors:
                        comp_data.append({"Name": c.name, "Tech": c.technology})
                    st.table(pd.DataFrame(comp_data))

            # --- LEVEL 4 ---
            st.markdown('<div class="sub-header">Level 4: IP & Regulatory</div>', unsafe_allow_html=True)
            with st.spinner("Executing Level 4 (IP & Compliance)..."):
                l4_out = agent.execute_level_4(l0_out)
                st.session_state.results['l4'] = l4_out
                
                st.warning(f"**Patent Landscape:** {l4_out.patent_landscape_summary}")
                
                c1, c2 = st.columns(2)
                with c1:
                    st.write("**Regulatory Risks:**")
                    for r in l4_out.regulatory_risks:
                        st.markdown(f"- ⚠️ {r}")
                with c2:
                    st.write("**Export Controls:**")
                    for e in l4_out.export_control_risks:
                        st.markdown(f"- 🚫 {e}")

            # --- LEVEL 5 ---
            st.markdown('<div class="sub-header">Level 5: Risk Register</div>', unsafe_allow_html=True)
            with st.spinner("Executing Level 5 (Risk Analysis)..."):
                l5_out = agent.execute_level_5(l0_out)
                st.session_state.results['l5'] = l5_out
                
                # Risk Matrix
                risks = []
                for r in l5_out.risk_register:
                    risks.append({
                        "Risk": r.description[:30] + "...",
                        "Likelihood": r.likelihood,
                        "Impact": r.impact,
                        "Category": r.category
                    })
                
                # Simple mapping for visualization
                map_val = {"Low": 1, "Medium": 2, "High": 3}
                risk_df = pd.DataFrame(risks)
                risk_df['L_Val'] = risk_df['Likelihood'].map(map_val)
                risk_df['I_Val'] = risk_df['Impact'].map(map_val)
                
                fig_risk = px.scatter(
                    risk_df, x="L_Val", y="I_Val", color="Category", hover_data=["Risk"],
                    size=[20]*len(risk_df),
                    title="Risk Matrix (Likelihood vs Impact)",
                    labels={"L_Val": "Likelihood (1-3)", "I_Val": "Impact (1-3)"}
                )
                fig_risk.update_xaxes(tickvals=[1, 2, 3], ticktext=["Low", "Medium", "High"])
                fig_risk.update_yaxes(tickvals=[1, 2, 3], ticktext=["Low", "Medium", "High"])
                st.plotly_chart(fig_risk, use_container_width=True)

            # --- LEVEL 6 ---
            st.markdown('<div class="sub-header">Level 6: Final Deliverable</div>', unsafe_allow_html=True)
            with st.spinner("Generating Final Consolidated Report..."):
                l6_out = agent.execute_level_6(l0_out, l1_out, l5_out)
                st.session_state.results['l6'] = l6_out
                
                st.markdown(f"""
                <div class="success-box">
                    <h3>📢 Readiness Statement: {l6_out.readiness_statement}</h3>
                </div>
                """, unsafe_allow_html=True)
                
                st.write("### Executive Summary")
                st.info(l6_out.executive_summary)
                
                # Download Button
                full_report = {
                    "topic": topic,
                    "level_0": l0_out.model_dump(),
                    "level_1": l1_out.model_dump(),
                    "level_2": l2_out.model_dump(),
                    "level_3": l3_out.model_dump(),
                    "level_4": l4_out.model_dump(),
                    "level_5": l5_out.model_dump(),
                    "level_6": l6_out.model_dump()
                }
                st.download_button(
                    label="📥 Download Full Report (JSON)",
                    data=json.dumps(full_report, indent=2),
                    file_name=f"{topic.replace(' ', '_')}_Analysis.json",
                    mime="application/json"
                )

        except Exception as e:
            st.error(f"An error occurred: {e}")
            st.exception(e)

# --- Footer ---
st.markdown("---")
st.markdown("© 2025 Market Analysis Agent | Powered by Gemini/OpenAI")
