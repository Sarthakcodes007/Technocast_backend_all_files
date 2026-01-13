import streamlit as st
import json
import os
import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
from pipeline.orchestrator import TechnoCastPipeline

st.set_page_config(page_title="TechnoCast Intelligence", layout="wide", page_icon="🚀")

st.title("🚀 TechnoCast: Technology Intelligence Pipeline")
st.markdown("""
**TechnoCast** runs a parallel multi-agent pipeline to analyze technologies across 5 dimensions:
*Research, Financial, Market, BOM (Supply Chain), and Patents.*
It then calculates key metrics like **TRL**, **S-Curve**, and **Hype Cycle Phase**.
""")

# Sidebar
with st.sidebar:
    st.header("Settings")
    st.info("API Keys are loaded from environment variables (.env)")
    
    st.header("Pipeline Agents")
    st.checkbox("Research Agent", value=True, disabled=True)
    st.checkbox("Financial Agent", value=True, disabled=True)
    st.checkbox("Market Agent", value=True, disabled=True)
    st.checkbox("BOM Agent", value=True, disabled=True)
    st.checkbox("Patent Agent", value=True, disabled=True)

# Main Input
topic = st.text_input("Enter Technology Topic", placeholder="e.g. Hypersonic Missiles, Perovskite Solar Cells, Solid State Batteries")

if st.button("Run Full Analysis", type="primary"):
    if not topic:
        st.error("Please enter a topic.")
    else:
        status_container = st.container()
        
        with st.spinner(f"Running Multi-Agent Pipeline for '{topic}'... (This may take 1-2 minutes)"):
            try:
                # Initialize Pipeline
                pipeline = TechnoCastPipeline()
                
                # Run Pipeline
                data = pipeline.run_pipeline(topic)
                
                # Generate Report File
                report_filename = f"Report_{topic.replace(' ', '_')}.md"
                pipeline.generate_report_markdown(data, filename=report_filename)
                
                st.success("Analysis Complete!")
                
                # --- Dashboard ---
                metrics = data["metrics"]
                agents = data["agent_data"]
                
                # Top Metrics Row
                col1, col2, col3, col4 = st.columns(4)
                with col1:
                    st.metric("Estimated TRL", f"{metrics['trl']['estimated_trl']}/9")
                with col2:
                    st.metric("Hype Cycle", metrics['hype_cycle']['phase'])
                with col3:
                    cost = "N/A"
                    if "bom" in agents and "final_report" in agents["bom"]:
                        cost = agents["bom"]["final_report"].get("total_production_cost_estimate", "N/A")
                    st.metric("Est. Unit Cost", cost)
                with col4:
                    papers = len(agents["research"].get("papers", [])) if "research" in agents else 0
                    st.metric("Papers Found", papers)

                # --- Visualizations ---
                st.divider()
                st.subheader("📈 Technology Forecasting & Convergence")
                
                col_scurve, col_hype = st.columns(2)
                
                with col_scurve:
                    st.write("**S-Curve Projection (Market Penetration/Maturity)**")
                    if "error" not in metrics['s_curve']:
                        years = metrics['s_curve']['years']
                        values = metrics['s_curve']['values']
                        
                        df_scurve = pd.DataFrame({"Year": years, "Adoption/Count": values})
                        st.line_chart(df_scurve.set_index("Year"))
                        
                        st.caption(f"Growth Param (a): {metrics['s_curve']['params'].get('a'):.2f}, Saturation (M): {metrics['s_curve']['params'].get('M'):.2f}")
                    else:
                        st.warning("Not enough data to generate S-Curve.")

                with col_hype:
                    st.write("**Hype Cycle Phase Analysis**")
                    hc_metrics = metrics['hype_cycle']['metrics']
                    
                    # Simple radar or bar chart for factors
                    df_hype = pd.DataFrame({
                        "Factor": ["Sentiment", "Media Volume", "Growth Rate"],
                        "Value": [hc_metrics.get("sentiment", 0), hc_metrics.get("volume", 0), hc_metrics.get("growth", 0)]
                    })
                    st.bar_chart(df_hype.set_index("Factor"))
                    st.info(f"Phase: **{metrics['hype_cycle']['phase']}**")
                    st.caption(metrics['hype_cycle']['description'])

                # --- Convergence & Signals Row ---
                st.divider()
                col_conv, col_sig = st.columns(2)
                
                with col_conv:
                    st.subheader("🔗 Tech Convergence")
                    conv = metrics.get("convergence", {})
                    st.metric("Convergence Score", conv.get("convergence_score", 0), conv.get("status", "N/A"))
                    st.write("**Overlapping Keywords (Research ∩ Patents):**")
                    st.write(", ".join(conv.get("converging_topics", [])) if conv.get("converging_topics") else "No significant overlap found.")

                with col_sig:
                    st.subheader("📡 Signal Analysis")
                    sigs = metrics.get("signals", {})
                    st.write("**Key Central Concepts:**")
                    if "key_concepts" in sigs:
                        for k, v in sigs["key_concepts"]:
                            st.write(f"- {k} (Centrality: {v:.2f})")
                    else:
                        st.write("No signal analysis available.")

                # --- Detailed Data Tabs ---
                st.divider()
                st.subheader("🔍 Deep Dive Data")
                
                tab1, tab2, tab3, tab4, tab5 = st.tabs(["📄 Research", "💰 Financial & Ecosystem", "🏭 BOM & Supply Chain", "⚖️ Patents", "🌍 Market"])
                
                with tab1:
                    st.write("### Relevant Research Papers")
                    if "research" in agents:
                        papers = agents["research"].get("papers", [])
                        for p in papers:
                            with st.expander(f"{p.get('title')} ({p.get('year')})"):
                                st.write(f"**Venue:** {p.get('venue')}")
                                st.write(f"**Authors:** {', '.join(p.get('authors', []))}")
                                st.write(f"**Link:** {p.get('url')}")
                                st.write(f"**Abstract:** {p.get('abstract')}")

                with tab2:
                    st.write("### Financial Intelligence")
                    if "financial" in agents:
                        fin = agents["financial"]
                        if "company_data" in fin:
                            st.json(fin["company_data"])
                        if "technology_data" in fin:
                            st.write("**Ecosystem:**")
                            tech = fin["technology_data"]
                            cols = st.columns(2)
                            with cols[0]:
                                st.write("**Startups:**")
                                for s in tech.get("startups", []):
                                    st.write(f"- {s.get('name')}")
                            with cols[1]:
                                st.write("**Research Labs:**")
                                for l in tech.get("research_labs", []):
                                    st.write(f"- {l.get('name')}")

                with tab3:
                    st.write("### Bill of Materials (BOM) Estimation")
                    if "bom" in agents and "final_report" in agents["bom"]:
                        bom_data = agents["bom"]["final_report"]
                        st.write(f"**Total Cost Estimate:** {bom_data.get('total_production_cost_estimate')}")
                        
                        bom_items = bom_data.get("bill_of_materials", [])
                        if bom_items:
                            df_bom = pd.DataFrame(bom_items)
                            st.dataframe(df_bom)
                    else:
                        st.write("No BOM data available.")

                with tab4:
                    st.write("### Patent Landscape")
                    if "patent" in agents:
                        st.json(agents["patent"])

                with tab5:
                    st.write("### Market Requirements & TRL")
                    if "market" in agents:
                        st.write(f"**Requirements TRL:** {agents['market'].get('requirements_trl')}")
                        st.write("**Key Requirements:**")
                        for req in agents["market"].get("requirements", []):
                            st.write(f"- {req}")
                        
                        if "market_ecosystem" in agents["market"]:
                            st.write("**Market Ecosystem:**")
                            st.json(agents["market"]["market_ecosystem"])

                # --- Download Report ---
                st.divider()
                with open(report_filename, "r", encoding="utf-8") as f:
                    report_content = f.read()
                
                st.download_button(
                    label="📥 Download Full Comprehensive Report (Markdown)",
                    data=report_content,
                    file_name=report_filename,
                    mime="text/markdown"
                )

            except Exception as e:
                st.error(f"An error occurred during the pipeline execution: {str(e)}")
                st.exception(e)

