import React, { useState } from 'react';
import axios from 'axios';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { ChevronDown, ChevronUp, AlertTriangle, CheckCircle, Loader2, Download, Layers, Box, Cpu } from 'lucide-react';
import * as Accordion from '@radix-ui/react-accordion';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8001/api';

function App() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({});
  const [currentLevel, setCurrentLevel] = useState(0);
  const [error, setError] = useState(null);

  const runAnalysis = async () => {
    if (!topic) return;
    setLoading(true);
    setResults({});
    setCurrentLevel(0);
    setError(null);

    try {
      // Level 0
      setCurrentLevel(0);
      const l0 = await axios.post(`${API_BASE}/level0`, { topic });
      setResults(prev => ({ ...prev, l0: l0.data }));

      // Level 1
      setCurrentLevel(1);
      const l1 = await axios.post(`${API_BASE}/level1`, l0.data);
      setResults(prev => ({ ...prev, l1: l1.data }));

      // Level 2
      setCurrentLevel(2);
      const l2 = await axios.post(`${API_BASE}/level2`, { scope: l0.data, reqs: l1.data });
      setResults(prev => ({ ...prev, l2: l2.data }));

      // Level 3
      setCurrentLevel(3);
      const l3 = await axios.post(`${API_BASE}/level3`, l0.data);
      setResults(prev => ({ ...prev, l3: l3.data }));

      // Level 4
      setCurrentLevel(4);
      const l4 = await axios.post(`${API_BASE}/level4`, l0.data);
      setResults(prev => ({ ...prev, l4: l4.data }));

      // Level 5
      setCurrentLevel(5);
      const l5 = await axios.post(`${API_BASE}/level5`, l0.data);
      setResults(prev => ({ ...prev, l5: l5.data }));

      // Level 6
      setCurrentLevel(6);
      const l6 = await axios.post(`${API_BASE}/level6`, { scope: l0.data, reqs: l1.data, risk: l5.data });
      setResults(prev => ({ ...prev, l6: l6.data }));

    } catch (err) {
      console.error(err);
      const detail = err?.response?.data?.detail;
      setError(detail ? `Analysis failed: ${detail}` : "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
      setCurrentLevel(7);
    }
  };

  const downloadReport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${topic.replace(/\s+/g, '_')}_analysis.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-blue-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">🚀 Agentic R&D Market Analysis</h1>
            <p className="text-blue-100 mt-1">Deep-dive technical & market intelligence for strategic sectors</p>
          </div>
          <div className="text-right">
            <div className="text-sm bg-blue-700 px-3 py-1 rounded-full">v2.0 (React + FastAPI)</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        
        {/* Input Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-2">Research Topic</label>
          <div className="flex gap-4">
            <input 
              type="text" 
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g., Hypersonic Scramjet, Quantum Key Distribution, T-90 Tank"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={loading}
            />
            <button 
              onClick={runAnalysis}
              disabled={loading || !topic}
              className={`px-6 py-3 rounded-lg font-semibold text-white transition-all ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'}`}
            >
              {loading ? <div className="flex items-center gap-2"><Loader2 className="animate-spin" /> Analyzing...</div> : "Run Analysis"}
            </button>
          </div>
          {error && <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-center gap-2"><AlertTriangle size={18}/> {error}</div>}
        </div>

        {/* Progress Bar */}
        {loading && (
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-500 mb-2">
              <span>Progress</span>
              <span>Level {currentLevel} / 6</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all duration-500 ease-out"
                style={{ width: `${(currentLevel / 6) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Results */}
        {results.l0 && (
          <div className="space-y-6">
            
            {/* Level 0: Scope */}
            <Section title="Level 0: Scope Definition" level={0}>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                  <h3 className="font-semibold text-green-800 mb-2">Definition</h3>
                  <p className="text-gray-700">{results.l0.technology_definition}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <h3 className="font-semibold text-blue-800 mb-2">Summary</h3>
                  <p className="text-gray-700">{results.l0.summary}</p>
                </div>
              </div>
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">Applications</h4>
                <div className="flex flex-wrap gap-2">
                  {results.l0.application_domains.map((app, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm border border-gray-200">{app}</span>
                  ))}
                </div>
              </div>
              <Sources sources={results.l0.sources} />
            </Section>

            {/* Level 1: TRL */}
            {results.l1 && (
              <Section title="Level 1: Requirements & TRL" level={1}>
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="w-full md:w-1/3">
                    <div className="relative w-48 h-48 mx-auto">
                      {/* Simple CSS Gauge for TRL */}
                      <div className="absolute inset-0 rounded-full border-8 border-gray-100"></div>
                      <div 
                        className="absolute inset-0 rounded-full border-8 border-blue-500 border-t-transparent border-l-transparent transform -rotate-45 transition-all duration-1000"
                        style={{ transform: `rotate(${-45 + (results.l1.trl_assessment.current_trl / 9) * 270}deg)` }}
                      ></div>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold text-gray-900">{results.l1.trl_assessment.current_trl}</span>
                        <span className="text-sm text-gray-500">TRL Score</span>
                      </div>
                    </div>
                    <p className="text-center mt-4 text-sm text-gray-600 px-4">{results.l1.trl_assessment.justification}</p>
                  </div>
                  <div className="w-full md:w-2/3">
                    <h4 className="font-semibold mb-3">Key Requirements</h4>
                    <div className="space-y-3">
                      {results.l1.requirements.map((req, i) => (
                        <div key={i} className="flex justify-between items-start p-3 bg-gray-50 rounded border border-gray-100">
                          <div>
                            <span className="text-xs font-mono text-blue-600 bg-blue-50 px-1 py-0.5 rounded mr-2">{req.id}</span>
                            <span className="text-sm font-medium">{req.description}</span>
                          </div>
                          <span className="text-xs font-bold text-gray-500 whitespace-nowrap ml-2">{req.target_value}</span>
                        </div>
                      ))}
                    </div>
                    
                    {/* TRL Advancement Plan */}
                    {results.l1.trl_advancement_plan && results.l1.trl_advancement_plan.length > 0 && (
                      <div className="mt-6">
                        <h4 className="font-semibold mb-3 text-blue-800 flex items-center gap-2">
                          🚀 Path to Next TRL
                        </h4>
                        <ul className="space-y-2">
                          {results.l1.trl_advancement_plan.map((step, i) => (
                            <li key={i} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                                {i + 1}
                              </span>
                              <span className="text-sm text-blue-900">{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
                <Sources sources={results.l1.sources} />
              </Section>
            )}

            {/* Level 2: Gaps */}
            {results.l2 && (
              <Section title="Level 2: Capability Gaps" level={2}>
                <div className="grid gap-4">
                  {results.l2.use_case_matrix.map((uc, i) => (
                    <div key={i} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-lg text-gray-800">{uc.use_case}</h4>
                        <span className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded border border-red-100">Gap Identified</span>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="block text-gray-500 mb-1">Current Capability</span>
                          <p className="text-gray-700">{uc.current_capability}</p>
                        </div>
                        <div>
                          <span className="block text-gray-500 mb-1">Capability Gap</span>
                          <p className="text-red-700 font-medium">{uc.capability_gap}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Sources sources={results.l2.sources} />
              </Section>
            )}

            {/* Level 3: Ecosystem */}
            {results.l3 && (
              <Section title="Level 3: Market Ecosystem" level={3}>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                    <h4 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">🏛️ Users</h4>
                    <ul className="space-y-2 text-sm">
                      {results.l3.ecosystem_map.users.map((u, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-1.5"></span>
                          {u}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {/* Suppliers Section with Details */}
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 col-span-1 md:col-span-2">
                    <h4 className="font-semibold text-orange-800 mb-3 flex items-center gap-2">🏭 Suppliers</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Indian Suppliers */}
                      <div>
                        <h5 className="text-xs font-bold text-orange-600 uppercase mb-2">🇮🇳 Indian Suppliers</h5>
                        <div className="space-y-3">
                          {results.l3.ecosystem_map.suppliers.filter(s => s.origin === 'Indian').map((s, i) => (
                            <div key={i} className="bg-white p-3 rounded border border-orange-200 shadow-sm">
                              <div className="font-semibold text-gray-800">{s.name}</div>
                              <div className="text-xs text-gray-600 mt-1">{s.details}</div>
                            </div>
                          ))}
                          {results.l3.ecosystem_map.suppliers.filter(s => s.origin === 'Indian').length === 0 && (
                            <p className="text-sm text-gray-500 italic">No specific Indian suppliers identified.</p>
                          )}
                        </div>
                      </div>
                      
                      {/* Global Suppliers */}
                      <div>
                        <h5 className="text-xs font-bold text-blue-600 uppercase mb-2">🌍 Global Players</h5>
                        <div className="space-y-3">
                          {results.l3.ecosystem_map.suppliers.filter(s => s.origin === 'Global').map((s, i) => (
                            <div key={i} className="bg-white p-3 rounded border border-blue-200 shadow-sm">
                              <div className="font-semibold text-gray-800">{s.name}</div>
                              <div className="text-xs text-gray-600 mt-1">{s.details}</div>
                            </div>
                          ))}
                          {results.l3.ecosystem_map.suppliers.filter(s => s.origin === 'Global').length === 0 && (
                            <p className="text-sm text-gray-500 italic">No specific Global suppliers identified.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-red-50 p-4 rounded-lg border border-red-100 col-span-1 md:col-span-3">
                    <h4 className="font-semibold text-red-800 mb-3 flex items-center gap-2">⚔️ Competitors</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      {results.l3.ecosystem_map.competitors.map((c, i) => (
                        <div key={i} className="bg-white p-3 rounded border border-red-200 shadow-sm">
                          <div className="font-medium text-red-900">{c.name}</div>
                          <div className="text-xs font-semibold text-gray-500 mb-2">{c.technology}</div>
                          <ul className="text-xs text-gray-600 list-disc list-inside">
                            {c.key_features.map((f, j) => (
                              <li key={j}>{f}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Subsystems Breakdown */}
                  {results.l3.subsystems && results.l3.subsystems.length > 0 && (
                    <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-100 col-span-1 md:col-span-3 mt-4">
                      <h4 className="font-bold text-indigo-900 mb-4 flex items-center gap-2 text-lg">
                        <Layers size={20} /> System Breakdown & Component Suppliers
                      </h4>
                      
                      <div className="space-y-4">
                        {results.l3.subsystems.map((sub, i) => (
                          <div key={i} className="bg-white rounded-lg border border-indigo-200 overflow-hidden shadow-sm">
                            <div className="bg-indigo-100 px-4 py-3 border-b border-indigo-200 flex justify-between items-center">
                              <div className="flex items-center gap-2 font-semibold text-indigo-900">
                                <Box size={18} /> {sub.name}
                              </div>
                              <span className="text-xs text-indigo-600 bg-white px-2 py-1 rounded-full border border-indigo-200">
                                Subsystem
                              </span>
                            </div>
                            
                            <div className="p-4">
                              <p className="text-sm text-gray-600 mb-3 italic">{sub.description}</p>
                              
                              <div className="grid md:grid-cols-2 gap-6">
                                {/* Components */}
                                <div>
                                  <h6 className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1">
                                    <Cpu size={14} /> Key Components
                                  </h6>
                                  <div className="flex flex-wrap gap-2">
                                    {sub.key_components.map((comp, j) => (
                                      <span key={j} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded border border-gray-200">
                                        {comp}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                                
                                {/* Component Suppliers */}
                                <div>
                                  <h6 className="text-xs font-bold text-gray-500 uppercase mb-2">Source From</h6>
                                  <ul className="space-y-2">
                                    {sub.suppliers.map((sup, k) => (
                                      <li key={k} className="text-sm border-l-2 border-indigo-300 pl-3">
                                        <div className="font-medium text-gray-900">{sup.name}</div>
                                        <div className="text-xs text-gray-500">{sup.details}</div>
                                      </li>
                                    ))}
                                    {sub.suppliers.length === 0 && (
                                      <li className="text-xs text-gray-400 italic">No specific suppliers listed.</li>
                                    )}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <Sources sources={results.l3.sources} />
              </Section>
            )}

            {/* Level 5: Risk */}
            {results.l5 && (
              <Section title="Level 5: Risk Analysis" level={5}>
                <div className="h-80 w-full mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={results.l5.risk_register.map(r => ({
                      subject: r.category,
                      A: r.likelihood === 'High' ? 3 : r.likelihood === 'Medium' ? 2 : 1,
                      B: r.impact === 'High' ? 3 : r.impact === 'Medium' ? 2 : 1,
                      fullMark: 3,
                    }))}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" />
                      <PolarRadiusAxis angle={30} domain={[0, 3]} />
                      <Radar name="Likelihood" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                      <Radar name="Impact" dataKey="B" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
                      <Legend />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {results.l5.risk_register.map((risk, i) => (
                    <div key={i} className="flex items-start p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                      <div className={`mt-1 mr-3 p-1 rounded-full ${risk.impact === 'High' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                        <AlertTriangle size={16} />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{risk.description}</div>
                        <div className="text-sm text-gray-500 mt-1">
                          Mitigation: <span className="text-gray-700">{risk.mitigation}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Sources sources={results.l5.sources} />
              </Section>
            )}

            {/* Level 6: Final */}
            {results.l6 && (
              <Section title="Level 6: Executive Deliverable" level={6}>
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 rounded-xl shadow-lg mb-6">
                  <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                    <CheckCircle /> Readiness Statement
                  </h3>
                  <p className="text-lg opacity-90">{results.l6.readiness_statement}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-4">Executive Summary</h3>
                  <p className="text-gray-700 leading-relaxed">{results.l6.executive_summary}</p>
                </div>
                
                <div className="mt-8 flex justify-center">
                  <button 
                    onClick={downloadReport}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-full font-semibold shadow-md transition-all hover:scale-105"
                  >
                    <Download size={20} /> Download Full Report
                  </button>
                </div>
                <Sources sources={results.l6.sources} />
              </Section>
            )}

          </div>
        )}
      </main>
    </div>
  );
}

const Section = ({ title, level, children }) => (
  <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      <span className="text-xs font-mono text-gray-400">L{level}</span>
    </div>
    <div className="p-6">
      {children}
    </div>
  </section>
);

const Sources = ({ sources }) => {
  if (!sources || sources.length === 0) return null;
  return (
    <div className="mt-6 pt-4 border-t border-gray-100">
      <h5 className="text-xs font-bold text-gray-400 uppercase mb-2">Sources</h5>
      <ul className="text-xs text-blue-600 space-y-1">
        {sources.map((s, i) => (
          <li key={i}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline truncate block max-w-xl">
              {s.title || s.url}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default App;
