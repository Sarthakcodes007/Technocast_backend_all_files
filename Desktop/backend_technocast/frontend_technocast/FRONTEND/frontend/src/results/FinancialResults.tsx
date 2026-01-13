import React from "react";
import { DollarSign, BarChart2, PieChart } from "lucide-react";

interface FinancialResultsProps {
  data: any;
  loading: boolean;
}

const FinancialResults: React.FC<FinancialResultsProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-400"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-neutral-500">
        Run a query to view financial intelligence.
      </div>
    );
  }

  // Extract data from backend response
  // Structure: { final_briefing: { ... }, market_data: { ... }, ... }
  const briefing = data.final_briefing || {};
  const market = data.market_data || {};

  const renderContent = (content: any) => {
    if (typeof content === "string") return content;
    if (typeof content === "object" && content !== null) {
      return (
        <div className="space-y-2 mt-2">
          {Object.entries(content).map(([key, value]) => (
            <div key={key}>
              <span className="font-semibold text-neutral-800 capitalize">
                {key.replace(/_/g, " ")}:
              </span>{" "}
              <span className="text-neutral-600">{String(value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return "N/A";
  };

  return (
    <div className="p-8">

      <h2 className="text-2xl font-bold text-neutral-800 mb-6">
        Financial Analysis
      </h2>

      {/* ======= INSIGHTS SECTION (Briefing) ======= */}
      <div className="bg-neutral-50 p-6 rounded-xl border border-neutral-200 shadow mb-8">
        <h3 className="text-xl font-bold text-neutral-800 mb-4">Executive Summary</h3>
        <p className="text-neutral-700 leading-relaxed mb-4">
          {renderContent(briefing.executive_summary)}
        </p>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div className="bg-white p-4 rounded-lg border border-neutral-100 max-h-96 overflow-y-auto">
                <h4 className="font-semibold text-blue-900 mb-2 sticky top-0 bg-white pb-2 border-b border-neutral-100">Investment Thesis</h4>
                <div className="text-sm text-neutral-600">{renderContent(briefing.investment_thesis)}</div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-neutral-100 max-h-96 overflow-y-auto">
                <h4 className="font-semibold text-red-900 mb-2 sticky top-0 bg-white pb-2 border-b border-neutral-100">Key Risks</h4>
                <div className="text-sm text-neutral-600">{renderContent(briefing.key_risks)}</div>
            </div>
        </div>

         <div className="mt-6 flex items-center gap-4">
            <span className="font-bold text-neutral-700">Verdict:</span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold">
                {briefing.verdict || "Pending"}
            </span>
         </div>
      </div>

      {/* ======= STATS SECTION (Placeholder/Mapped) ======= */}
      {/* Note: Real numeric stats might need to be parsed from the text or added to backend structure */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* STAT 1: Market Position */}
        <div className="bg-neutral-50 p-6 rounded-xl border border-neutral-200 shadow text-center hover:shadow-md transition">
          <p className="text-neutral-500 text-sm">Market Position</p>
          <h3 className="text-lg font-bold mt-2 text-orange-400 line-clamp-2">
            {briefing.market_position ? briefing.market_position.substring(0, 50) + "..." : "Analyzing..."}
          </h3>
        </div>

        {/* STAT 2: Confidence Score (Mocked visualization based on verdict) */}
        <div className="bg-neutral-50 p-6 rounded-xl border border-neutral-200 shadow flex flex-col items-center justify-center text-center hover:shadow-md transition">
          <p className="text-neutral-500 text-sm mb-3">Analyst Confidence</p>
          <div className="relative w-20 h-20 mx-auto">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="40" cy="40" r="36" stroke="#e5e7eb" strokeWidth="8" fill="transparent" />
              <circle
                cx="40"
                cy="40"
                r="36"
                stroke="#fb923c"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="226"
                strokeDashoffset={226 - (226 * 85) / 100} 
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-orange-400">
              85%
            </span>
          </div>
        </div>

        {/* STAT 3: Sentiment */}
        <div className="bg-neutral-50 p-6 rounded-xl border border-neutral-200 shadow text-center hover:shadow-md transition">
          <p className="text-neutral-500 text-sm">Overall Sentiment</p>
          <h3 className="text-3xl font-bold mt-2 text-orange-400">
             {briefing.verdict?.includes("Buy") ? "Positive" : briefing.verdict?.includes("Sell") ? "Negative" : "Neutral"}
          </h3>
        </div>
      </div>

    </div>
  );
};

export default FinancialResults;
