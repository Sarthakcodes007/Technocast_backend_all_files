import concurrent.futures
import json
import os
import datetime
from typing import Dict, Any

# Adapters
from pipeline.research_adapter import ResearchAgentAdapter
from pipeline.financial_adapter import FinancialAgentAdapter
from pipeline.market_adapter import MarketAgentAdapter
from pipeline.bom_adapter import BOMAgentAdapter
from pipeline.patent_adapter import PatentAgentAdapter

# Toolbox
from tools_for_trl.trl_calculator import TRLCalculator
from tools_for_trl.s_curve_generator import SCurveGenerator
from tools_for_trl.hype_cycle_plotter import HypeCyclePlotter
from tools_for_trl.signal_analysis import SignalAnalysis
from tools_for_trl.market_forecast import MarketSizePredictor
from tools_for_trl.tech_convergence import TechConvergenceDetector

class TechnoCastPipeline:
    def __init__(self):
        print("Initializing Agents...")
        self.research = ResearchAgentAdapter()
        self.financial = FinancialAgentAdapter()
        self.market = MarketAgentAdapter()
        self.bom = BOMAgentAdapter()
        self.patent = PatentAgentAdapter()
        
        print("Initializing Toolbox...")
        self.trl_tool = TRLCalculator()
        self.scurve_tool = SCurveGenerator()
        self.hype_tool = HypeCyclePlotter()
        self.signal_tool = SignalAnalysis()
        self.forecast_tool = MarketSizePredictor()
        self.convergence_tool = TechConvergenceDetector()

    def run_pipeline(self, topic: str) -> Dict[str, Any]:
        print(f"\n>>> STARTING PIPELINE FOR: {topic} <<<\n")
        
        # 1. PARALLEL AGENT EXECUTION (Limited to 5 worker to avoid Rate Limits)
        results = {}
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            # Submit all tasks
            future_map = {
                executor.submit(self.research.run, topic): "research",
                executor.submit(self.financial.run, topic): "financial",
                executor.submit(self.market.run, topic): "market",
                executor.submit(self.bom.run, topic): "bom",
                executor.submit(self.patent.run, topic): "patent"
            }
            
            # Wait for completion with a global timeout (e.g. 5 minutes total)
            # or handle each individually. Let's do as_completed to monitor progress.
            try:
                for future in concurrent.futures.as_completed(future_map, timeout=300): # 5 min timeout
                    agent_name = future_map[future]
                    try:
                        data = future.result()
                        results[agent_name] = data
                        print(f">>> {agent_name.upper()} Agent Finished.")
                    except Exception as exc:
                        print(f">>> {agent_name.upper()} Agent Generated an Exception: {exc}")
                        results[agent_name] = {"error": str(exc)}
            except concurrent.futures.TimeoutError:
                print(">>> PIPELINE TIMEOUT: Some agents took too long. Proceeding with partial data.")
                # Cancel remaining
                for f in future_map:
                    if not f.done():
                        f.cancel()
                        results[future_map[f]] = {"error": "Timeout"}
                        
        # Fill missing keys with empty dicts or errors to prevent key errors later
        for key in ["research", "financial", "market", "bom", "patent"]:
            if key not in results:
                results[key] = {"error": "Did not run or timed out"}


        print("\n>>> AGENTS FINISHED. PROCESSING METRICS... <<<\n")
        
        # 2. EXTRACT DATA FOR METRICS
        
        # TRL Calculation (from Research Papers + Market Requirements)
        evidence = []
        if "papers" in results["research"]:
            evidence.extend([p.get("abstract", "") for p in results["research"]["papers"]])
        if "requirements_trl" in results["market"]:
            # Market agent has its own TRL, we can combine or validate
            evidence.append(str(results["market"]["requirements_trl"]))
            
        trl_metrics = self.trl_tool.assess_trl(evidence[:10]) # Limit to 10 for speed
        
        # S-Curve (Using Paper Counts by Year)
        years = []
        counts = []
        if "papers" in results["research"]:
            year_map = {}
            for p in results["research"]["papers"]:
                y = p.get("year")
                if y:
                    year_map[y] = year_map.get(y, 0) + 1
            if year_map:
                sorted_years = sorted(year_map.keys())
                # Cumulative
                cum = 0
                for y in sorted_years:
                    cum += year_map[y]
                    years.append(y)
                    counts.append(cum)
        
        scurve_metrics = self.scurve_tool.fit_curve(years, counts)
        
        # Hype Cycle (Using Financial Sentiment + News Volume)
        sentiment = 0.0
        fin_data = results["financial"]
        
        # Check company_data first
        if "company_data" in fin_data and fin_data["company_data"]:
             s_text = fin_data["company_data"].get("sentiment", "")
             if "positive" in s_text.lower(): sentiment = 0.6
             elif "negative" in s_text.lower(): sentiment = -0.4
        
        # Fallback to technology_data growth signal if company_data missing
        elif "technology_data" in fin_data and fin_data["technology_data"]:
             growth = fin_data["technology_data"].get("growth_signal", "").lower()
             if "high" in growth: sentiment = 0.7
             elif "medium" in growth: sentiment = 0.3
             elif "low" in growth: sentiment = -0.2
        
        # Volume heuristic from paper count
        volume = min(len(results["research"].get("papers", [])) / 50.0, 1.0)
        
        hype_metrics = self.hype_tool.determine_phase(sentiment, volume, 0.1) # Growth fixed for now
        
        # Market Forecast (Using Financial Ecosystem Data)
        # Try to find market size numbers in text
        market_metrics = {}
        if "technology_data" in fin_data and fin_data["technology_data"]:
            size_txt = fin_data["technology_data"].get("ecosystem_size_estimate", "")
            # Mocking historic data for demo if not parsed
            market_metrics = {"raw_estimate": size_txt, "note": "Structured historic data not found for regression."}
            
        # Tech Convergence (Research Keywords vs Patent Keywords/Titles)
        res_keywords = results["research"].get("keywords", [])
        
        # Fallback if no keywords from Research Agent
        if not res_keywords and "subtopics" in results["research"]:
             res_keywords = results["research"]["subtopics"]
        
        if not res_keywords:
             # Last resort: use topic tokens
             res_keywords = topic.split()

        pat_keywords = []
        if "patents" in results["patent"]:
             # Extract some tokens from patent titles if no explicit keywords
             for p in results["patent"]["patents"]:
                 pat_keywords.extend(p.get("title", "").split())
        
        convergence_metrics = self.convergence_tool.detect_convergence(res_keywords, pat_keywords)

        # Signal Analysis (Using Research Keywords Co-occurrence - Mocking relations for now based on list)
        # We create a simple star graph or complete graph of top keywords to find centrality
        relations = []
        if res_keywords:
            # Create edges between first keyword and others
            center = res_keywords[0]
            for k in res_keywords[1:]:
                relations.append((center, k, 0.8)) # Strong relation assumption
        
        self.signal_tool.build_graph(res_keywords, relations)
        signal_metrics = self.signal_tool.identify_signals()

        # 3. COMPILE FINAL REPORT DATA
        final_output = {
            "topic": topic,
            "timestamp": str(datetime.datetime.now()),
            "metrics": {
                "trl": trl_metrics,
                "s_curve": scurve_metrics,
                "hype_cycle": hype_metrics,
                "market_forecast": market_metrics,
                "convergence": convergence_metrics,
                "signals": signal_metrics
            },
            "agent_data": results
        }
        
        return final_output

    def generate_report_markdown(self, data: Dict[str, Any], filename: str = "REPORT.md"):
        topic = data["topic"]
        metrics = data["metrics"]
        agents = data["agent_data"]
        
        md = f"# Comprehensive Techno-Cast Report: {topic}\n"
        md += f"**Date:** {data['timestamp']}\n\n"
        
        # --- 1. METRICS DASHBOARD ---
        md += "## 1. Executive Metrics Dashboard\n"
        md += "| Metric | Value | Status |\n"
        md += "|---|---|---|\n"
        md += f"| **TRL** | {metrics['trl']['estimated_trl']}/9 | {metrics['trl'].get('status', 'N/A')} |\n"
        md += f"| **Hype Cycle** | {metrics['hype_cycle']['phase']} | Sentiment: {metrics['hype_cycle']['metrics']['sentiment']} |\n"
        md += f"| **Convergence** | {metrics['convergence']['convergence_score']} | {metrics['convergence']['status']} |\n"
        if "error" not in metrics['s_curve']:
             md += f"| **S-Curve (M)** | {metrics['s_curve']['params'].get('M'):.2f} | Growth (a): {metrics['s_curve']['params'].get('a'):.2f} |\n"
        else:
             md += f"| **S-Curve** | N/A | Insufficient Data |\n"
        md += "\n"

        # --- 2. TECHNOLOGY CONVERGENCE & SIGNALS ---
        md += "## 2. Technology Convergence & Signals\n"
        md += f"**Convergence Score:** {metrics['convergence']['convergence_score']}\n"
        md += f"- **Converging Topics (Research ∩ Patents):** {', '.join(metrics['convergence']['converging_topics'])}\n\n"
        
        md += "**Signal Analysis (Key Concepts):**\n"
        if "key_concepts" in metrics['signals']:
            for k, v in metrics['signals']['key_concepts']:
                md += f"- {k} (Centrality: {v:.2f})\n"
        
        # --- 3. MARKET ANALYSIS (RAW) ---
        md += "\n## 3. Market Analysis (Detailed)\n"
        if "market" in agents:
            mkt = agents["market"]
            if "market_ecosystem" in mkt:
                md += "### Market Ecosystem\n"
                md += "```json\n"
                md += json.dumps(mkt["market_ecosystem"], indent=2)
                md += "\n```\n"
            if "requirements" in mkt:
                md += "### Key Requirements\n"
                for r in mkt["requirements"]:
                    md += f"- {r}\n"
        
        # --- 4. BOM & COSTING ---
        md += "\n## 4. Bill of Materials & Costing (Indian Competitors)\n"
        if "bom" in agents and "final_report" in agents["bom"]:
            bom = agents["bom"]["final_report"]
            if "error" not in bom:
                md += f"### Production Cost Estimate: {bom.get('total_production_cost_estimate')}\n"
                md += "**Manufacturing Process:**\n"
                md += f"{bom.get('manufacturing_process_summary')}\n\n"
                
                md += "**Bill of Materials:**\n"
                md += "| Component | Function | Ratio | Cost | Source |\n"
                md += "|---|---|---|---|---|\n"
                for item in bom.get("bill_of_materials", []):
                    md += f"| {item.get('component_name')} | {item.get('function')} | {item.get('ratio_percent')} | {item.get('est_cost_per_unit')} | {item.get('sourcing_status')} |\n"
                
                md += "\n**Top Indian Vendors:**\n"
                for v in bom.get("top_10_indian_vendors", []):
                    md += f"- **{v.get('name')}** ({v.get('location')}): {v.get('category')}\n"
            else:
                md += f"Error in BOM Analysis: {bom.get('error')}\n"

        # --- 5. PATENT LANDSCAPE ---
        md += "\n## 5. Patent Landscape\n"
        if "patent" in agents and "patents" in agents["patent"]:
             patents = agents["patent"]["patents"]
             if patents:
                 for i, p in enumerate(patents[:15]): # List top 15
                     md += f"### {i+1}. {p.get('title', 'Unknown Title')}\n"
                     md += f"- **Patent Number:** {p.get('publication_number', 'N/A')}\n"
                     md += f"- **Assignee:** {p.get('assignee', 'N/A')}\n"
                     md += f"- **Abstract:** {p.get('snippet', p.get('abstract', 'No abstract available'))}\n\n"
             else:
                 md += "No specific patents found or returned by agent.\n"
        
        # --- 6. RESEARCH BIBLIOGRAPHY ---
        md += "\n## 6. Research Bibliography\n"
        if "research" in agents:
            for p in agents["research"].get("papers", [])[:15]:
                md += f"- [{p.get('year')}] **{p.get('title')}** ({p.get('venue')}) - [Link]({p.get('url')})\n"
                
        with open(filename, "w", encoding="utf-8") as f:
            f.write(md)
        print(f"\n>>> Report saved to {filename} <<<")

if __name__ == "__main__":
    pipeline = TechnoCastPipeline()
    topic = input("Enter Technology Topic: ")
    data = pipeline.run_pipeline(topic)
    pipeline.generate_report_markdown(data)
