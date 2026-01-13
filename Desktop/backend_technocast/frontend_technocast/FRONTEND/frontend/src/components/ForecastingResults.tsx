import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  Activity,
  BarChart3,
  AlertTriangle,
  Layers,
  Loader2,
} from "lucide-react";
import { AgentService } from "../services/api";

type Props = {
  query: string;
  fields: string[];
  onBack: () => void;
};

const ForecastingResults: React.FC<Props> = ({ query, fields, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await AgentService.forecast(query, fields);
        setData(result.data); // The backend returns { status, data: { ... }, topic }
      } catch (err: any) {
        console.error("Forecasting Error:", err);
        setError("Failed to fetch forecasting data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [query, fields]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
        <p className="text-xl font-medium text-neutral-600">
          Orchestrating Agents & Calculating Forecast...
        </p>
        <p className="text-sm text-neutral-400">
          This may take up to a minute as we analyze patents, research, and market data.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="bg-red-50 p-6 rounded-xl text-red-600 border border-red-200 max-w-lg text-center">
            <h3 className="font-bold text-lg mb-2">Analysis Failed</h3>
            <p>{error}</p>
        </div>
        <button
          onClick={onBack}
          className="px-6 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { metrics, agent_data } = data;
  const trl = metrics.trl?.estimated_trl || "N/A";
  const phase = metrics.hype_cycle?.phase || "Unknown";
  // Safely access market data
  const marketSize = metrics.market_forecast?.raw_estimate || "N/A";
  const confidence = "High"; // Calculated or mocked

  // Agent data counts for stats
  const patentCount = agent_data.patent?.patents?.length || 0;
  const paperCount = agent_data.research?.papers?.length || 0;
  const marketReportCount = agent_data.market?.reports?.length || 0;

  return (
    <div className="space-y-10">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-5xl font-extrabold text-blue-900">
            Technology Forecast
          </h1>
          <p className="text-neutral-600 mt-1 text-lg">
            {query} · {fields.join(", ")}
          </p>
        </div>

        <button
          onClick={onBack}
          className="px-4 py-2 rounded-lg border border-neutral-300 hover:bg-neutral-100"
        >
          ← Modify Prompt
        </button>
      </div>

      {/* KPI STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPI title="TRL Level" value={`TRL ${trl}`} icon={<Activity />} />
        <KPI title="Lifecycle Phase" value={phase} icon={<TrendingUp />} />
        <KPI title="Market Outlook" value={marketSize.substring(0, 15) + (marketSize.length > 15 ? "..." : "")} icon={<BarChart3 />} />
        <KPI title="Confidence" value={confidence} icon={<AlertTriangle />} />
      </div>

      <Section title="Signal Analysis">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Dynamically render signals if available, or fallbacks */}
                {metrics.signals?.key_concepts?.slice(0, 3).map((sig: any, idx: number) => (
                     <SignalCard
                     key={idx}
                     status="positive"
                     title={`Key Concept: ${sig[0]}`}
                     description={`Centrality Score: ${sig[1].toFixed(2)}. Indicates strong relevance in research corpus.`}
                     />
                ))}
                
                {(!metrics.signals?.key_concepts || metrics.signals.key_concepts.length === 0) && (
                    <div className="col-span-3 text-neutral-500 italic">No specific signal data available.</div>
                )}
            </div>
      </Section>

      {/* S-CURVE */}
      <Section title="Technology S-Curve">
         <div className="bg-white p-6 rounded-xl shadow-md shadow-blue-100 ring-1 ring-black/5">
            {metrics.s_curve?.error ? (
                <div className="h-72 flex items-center justify-center text-neutral-400 italic">
                    {metrics.s_curve.error}
                </div>
            ) : (
                <div className="h-72 flex flex-col items-center justify-center text-neutral-600">
                    <p className="text-lg font-bold mb-2">Growth Parameter (a): {metrics.s_curve?.params?.a?.toFixed(2) || "N/A"}</p>
                    <p className="text-lg font-bold mb-2">Midpoint (M): {metrics.s_curve?.params?.M?.toFixed(2) || "N/A"}</p>
                    <p className="text-sm text-neutral-400 mt-4">Graph visualization would be rendered here using Recharts/Chart.js</p>
                </div>
            )}
         </div>
      </Section>

      {/* HYPE CYCLE */}
      <Section title="Gartner Hype Cycle Position">
         <div className="bg-white p-6 rounded-xl shadow-md shadow-blue-100 ring-1 ring-black/5">
             <div className="flex flex-col gap-4">
                 <div className="flex justify-between border-b pb-2">
                     <span className="font-semibold text-neutral-700">Calculated Phase</span>
                     <span className="text-blue-700 font-bold">{metrics.hype_cycle?.phase}</span>
                 </div>
                 <div className="flex justify-between border-b pb-2">
                     <span className="font-semibold text-neutral-700">Sentiment Score</span>
                     <span className="text-blue-700 font-bold">{metrics.hype_cycle?.metrics?.sentiment?.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between">
                     <span className="font-semibold text-neutral-700">Publication Volume</span>
                     <span className="text-blue-700 font-bold">{(metrics.hype_cycle?.metrics?.volume * 100).toFixed(0)}% (Normalized)</span>
                 </div>
             </div>
         </div>
      </Section>

      {/* TECHNOLOGY CONVERGENCE */}
      <Section title="Technology Convergence">
         <div className="bg-white p-6 rounded-xl shadow-md shadow-blue-100 ring-1 ring-black/5">
            <h3 className="text-lg font-bold mb-4">Convergence Score: {metrics.convergence?.convergence_score}</h3>
            <div className="space-y-2">
                <p className="font-semibold text-neutral-700">Converging Topics (Intersection of Patents & Research):</p>
                <div className="flex flex-wrap gap-2">
                    {metrics.convergence?.converging_topics?.length > 0 ? (
                        metrics.convergence.converging_topics.map((t: string, i: number) => (
                            <span key={i} className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm">
                                {t}
                            </span>
                        ))
                    ) : (
                        <span className="text-neutral-500 italic">No direct convergence found yet.</span>
                    )}
                </div>
            </div>
         </div>
      </Section>

      {/* MARKET & STRATEGY */}
      <Section title="Market & Strategic Outlook">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Stat label="Patents Analyzed" value={patentCount} />
          <Stat label="Research Papers" value={paperCount} />
          <Stat label="Market Reports" value={marketReportCount} />
        </div>
      </Section>

    </div>
  );
};

export default ForecastingResults;

/* ----------------- helpers ----------------- */

const KPI = ({ title, value, icon }: any) => (
    <div className="bg-white rounded-xl p-5 shadow-md shadow-blue-100 ring-1 ring-black/5">
      <div className="flex items-center gap-2 text-blue-900 font-semibold">
        {icon}
        {title}
      </div>
      <div className="text-2xl font-bold mt-2 text-orange-400">
        {value}
      </div>
    </div>
  );

const Section = ({ title, children }: any) => (
  <div>
    <h2 className="text-xl font-bold text-blue-900 mb-4">{title}</h2>
    {children}
  </div>
);

const Stat = ({ label, value }: any) => (
    <div className="bg-white p-5 rounded-xl shadow-md shadow-blue-100 ring-1 ring-black/5">
      <div className="text-neutral-500 text-sm">{label}</div>
      <div className="text-2xl font-bold text-orange-400 mt-1">
        {value}
      </div>
    </div>
  );
  
  const SignalCard = ({ status, title, description }: any) => {
    const colorMap: any = {
      positive: "bg-green-50 text-green-700",
      warning: "bg-orange-50 text-orange-700",
    };
  
    return (
      <div className="bg-white p-6 rounded-xl shadow-md shadow-blue-100 ring-1 ring-black/5">
        <div
          className={`inline-block px-3 py-1 text-xs font-semibold rounded-full mb-3 ${colorMap[status]}`}
        >
          {status === "positive" ? "Positive Signal" : "Caution"}
        </div>
  
        <h3 className="text-lg font-bold text-blue-900 mb-2">
          {title}
        </h3>
  
        <p className="text-sm text-neutral-700 leading-relaxed">
          {description}
        </p>
      </div>
    );
  };
