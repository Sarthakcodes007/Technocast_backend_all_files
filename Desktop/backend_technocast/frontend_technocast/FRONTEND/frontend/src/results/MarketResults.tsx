import React from "react";
import { 
  Target, 
  CheckCircle2, 
  Layers, 
  Globe, 
  ShieldAlert, 
  AlertTriangle, 
  FileText,
  ChevronRight,
  ExternalLink,
  Zap,
  Box
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

interface MarketResultsProps {
  data: any;
  loading: boolean;
}

const MarketResults: React.FC<MarketResultsProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <p className="text-slate-400 animate-pulse">Generating 6-Level Deep Market Analysis...</p>
      </div>
    );
  }

  if (!data || (!data.level0 && !data.level6)) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-500">
        <Box className="w-16 h-16 mb-4 opacity-20" />
        <p>Run a query to generate the deep-dive market report.</p>
      </div>
    );
  }

  // Helper to safely access data
  const l0 = data.level0 || {};
  const l1 = data.level1 || {};
  const l2 = data.level2 || {};
  const l3 = data.level3 || {};
  const l4 = data.level4 || {};
  const l5 = data.level5 || {};
  const l6 = data.level6 || {};

  return (
    <div className="p-6 space-y-12 max-w-5xl mx-auto pb-20">
      
      {/* HEADER: Level 6 (Executive Summary) */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-2">
            <FileText className="w-8 h-8 text-blue-500" />
            <h1 className="text-3xl font-bold text-white">Market & R&D Intelligence Report</h1>
        </div>
        
        <Card className="bg-gradient-to-br from-blue-900/50 to-slate-900/50 border-blue-500/30">
            <CardHeader>
                <CardTitle className="text-xl text-blue-300">Executive Summary</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                    {l6.executive_summary || l0.summary || "Summary pending..."}
                </p>
                {l6.readiness_statement && (
                    <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                        <span className="font-semibold text-blue-400">Readiness Verdict: </span>
                        <span className="text-white font-medium">{l6.readiness_statement}</span>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>

      {/* LEVEL 0: SCOPE DEFINITION */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <Target className="w-6 h-6 text-emerald-400" />
            <h2 className="text-2xl font-bold text-white">Level 0: Scope Definition</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-slate-900/50 border-white/10">
                <CardHeader><CardTitle className="text-lg">Technology Definition</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-slate-300">{l0.technology_definition}</p>
                </CardContent>
            </Card>
            
            <Card className="bg-slate-900/50 border-white/10">
                <CardHeader><CardTitle className="text-lg">Application Domains</CardTitle></CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {l0.application_domains?.map((d: string, i: number) => (
                            <Badge key={i} variant="secondary" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                                {d}
                            </Badge>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-900/30 p-4 rounded-lg border border-white/5">
                <h4 className="font-semibold text-slate-400 mb-2">Assumptions</h4>
                <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {l0.assumptions?.map((a: string, i: number) => <li key={i}>{a}</li>)}
                </ul>
            </div>
            <div className="bg-slate-900/30 p-4 rounded-lg border border-white/5">
                <h4 className="font-semibold text-slate-400 mb-2">Exclusions</h4>
                <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {l0.exclusions?.map((e: string, i: number) => <li key={i}>{e}</li>)}
                </ul>
            </div>
        </div>
      </section>

      {/* LEVEL 1: REQUIREMENTS & TRL */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <CheckCircle2 className="w-6 h-6 text-purple-400" />
            <h2 className="text-2xl font-bold text-white">Level 1: Requirements & TRL</h2>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
            {/* TRL CARD */}
            <Card className="flex-1 bg-purple-900/10 border-purple-500/30">
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Current TRL</span>
                        <span className="text-4xl font-bold text-purple-400">{l1.trl_assessment?.current_trl || "?"}</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-slate-300 italic">"{l1.trl_assessment?.justification}"</p>
                    <div>
                        <h4 className="text-sm font-semibold text-purple-300 mb-2">Advancement Plan</h4>
                        <ul className="space-y-2">
                            {l1.trl_advancement_plan?.map((step: string, i: number) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                    <ChevronRight className="w-4 h-4 text-purple-500 mt-0.5" />
                                    {step}
                                </li>
                            ))}
                        </ul>
                    </div>
                </CardContent>
            </Card>

            {/* REQUIREMENTS LIST */}
            <Card className="flex-[2] bg-slate-900/50 border-white/10">
                <CardHeader><CardTitle>Key Technical Requirements</CardTitle></CardHeader>
                <CardContent>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                        {l1.requirements?.map((req: any, i: number) => (
                            <div key={i} className="p-3 rounded bg-white/5 border border-white/5">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="font-mono text-xs text-slate-500">{req.id}</span>
                                    <Badge variant="outline" className="text-xs border-white/20 text-slate-300">{req.type}</Badge>
                                </div>
                                <p className="text-sm font-medium text-white mb-1">{req.description}</p>
                                {req.target_value && (
                                    <div className="text-xs text-purple-300">
                                        Target: <span className="font-mono">{req.target_value}</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
      </section>

      {/* LEVEL 2: USE CASES */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <Zap className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Level 2: Use Cases & Gaps</h2>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {l2.use_case_matrix?.map((uc: any, i: number) => (
                <Card key={i} className="bg-slate-900/50 border-white/10 hover:border-yellow-500/30 transition-colors">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base text-yellow-100">{uc.use_case}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        <div>
                            <span className="text-slate-500 text-xs uppercase tracking-wider">Current Capability</span>
                            <p className="text-slate-300">{uc.current_capability}</p>
                        </div>
                        <div>
                            <span className="text-slate-500 text-xs uppercase tracking-wider">Capability Gap</span>
                            <p className="text-red-300">{uc.capability_gap}</p>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
      </section>

      {/* LEVEL 3: ECOSYSTEM */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <Globe className="w-6 h-6 text-blue-400" />
            <h2 className="text-2xl font-bold text-white">Level 3: Ecosystem & Supply Chain</h2>
        </div>

        {/* SUBSYSTEMS */}
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-300">Subsystem Breakdown</h3>
            <div className="grid gap-4">
                {l3.subsystems?.map((sub: any, i: number) => (
                    <div key={i} className="bg-slate-800/50 rounded-lg p-4 border border-white/5">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                            <div>
                                <h4 className="text-lg font-bold text-white">{sub.name}</h4>
                                <p className="text-sm text-slate-400">{sub.description}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {sub.key_components?.map((kc: string, j: number) => (
                                    <Badge key={j} variant="secondary" className="bg-slate-700 text-slate-300">
                                        {kc}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                        
                        {/* Suppliers for this subsystem */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {sub.suppliers?.map((sup: any, k: number) => (
                                <div key={k} className="bg-slate-900 p-3 rounded border border-white/5 flex flex-col gap-1">
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold text-blue-300">{sup.name}</span>
                                        <Badge variant="outline" className={`text-[10px] h-5 ${sup.origin === 'Indian' ? 'border-orange-500 text-orange-400' : 'border-blue-500 text-blue-400'}`}>
                                            {sup.origin}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-slate-500 truncate">{sup.details}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* COMPETITORS */}
        <div className="mt-6">
            <h3 className="text-lg font-semibold text-slate-300 mb-4">Competitors & Stakeholders</h3>
            <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-slate-900/50 border-white/10">
                    <CardHeader><CardTitle className="text-base">Competitors</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                        {l3.ecosystem_map?.competitors?.map((comp: any, i: number) => (
                            <div key={i} className="pb-3 border-b border-white/5 last:border-0">
                                <div className="font-semibold text-white">{comp.name}</div>
                                <div className="text-xs text-slate-400">{comp.technology}</div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
                <Card className="bg-slate-900/50 border-white/10">
                    <CardHeader><CardTitle className="text-base">Key Stakeholders</CardTitle></CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {l3.ecosystem_map?.stakeholders?.map((st: string, i: number) => (
                                <Badge key={i} variant="outline" className="border-slate-600 text-slate-300">{st}</Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
      </section>

      {/* LEVEL 4: IP & COMPLIANCE */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <ShieldAlert className="w-6 h-6 text-red-400" />
            <h2 className="text-2xl font-bold text-white">Level 4: IP & Compliance</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-slate-900/50 border-white/10">
                <CardHeader><CardTitle className="text-lg">Patent Landscape</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-slate-300 text-sm leading-relaxed">{l4.patent_landscape_summary}</p>
                </CardContent>
            </Card>

            <div className="space-y-4">
                <div className="bg-slate-900/50 p-4 rounded-lg border border-white/10">
                    <h4 className="font-semibold text-white mb-2">Export Control Risks</h4>
                    <ul className="space-y-1">
                        {l4.export_control_risks?.map((r: string, i: number) => (
                            <li key={i} className="text-sm text-red-300 flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                                {r}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-white/10">
                    <h4 className="font-semibold text-white mb-2">Standards</h4>
                    <div className="flex flex-wrap gap-2">
                        {l4.standards_checklist?.map((s: string, i: number) => (
                            <Badge key={i} variant="secondary" className="bg-slate-800 text-slate-300">{s}</Badge>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* LEVEL 5: RISKS */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <AlertTriangle className="w-6 h-6 text-orange-400" />
            <h2 className="text-2xl font-bold text-white">Level 5: Risk Register</h2>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
                <thead className="text-xs uppercase bg-slate-900 text-slate-400">
                    <tr>
                        <th className="px-4 py-3">Risk Description</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Likelihood</th>
                        <th className="px-4 py-3">Impact</th>
                        <th className="px-4 py-3">Mitigation</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {l5.risk_register?.map((risk: any, i: number) => (
                        <tr key={i} className="bg-slate-800/20 hover:bg-slate-800/40">
                            <td className="px-4 py-3 font-medium text-white">{risk.description}</td>
                            <td className="px-4 py-3">{risk.category}</td>
                            <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs ${risk.likelihood === 'High' ? 'bg-red-900/50 text-red-300' : 'bg-slate-700 text-slate-300'}`}>
                                    {risk.likelihood}
                                </span>
                            </td>
                            <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs ${risk.impact === 'High' ? 'bg-red-900/50 text-red-300' : 'bg-slate-700 text-slate-300'}`}>
                                    {risk.impact}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-slate-400 italic">{risk.mitigation}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </section>

      {/* SOURCES FOOTER */}
      <div className="mt-12 pt-6 border-t border-white/10">
        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Referenced Sources</h4>
        <div className="flex flex-wrap gap-4">
            {l0.sources?.concat(l1.sources || [], l3.sources || []).slice(0, 10).map((s: any, i: number) => (
                <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-blue-400 hover:underline bg-blue-900/10 px-2 py-1 rounded border border-blue-900/20">
                    <ExternalLink className="w-3 h-3" />
                    {s.title.substring(0, 30)}...
                </a>
            ))}
        </div>
      </div>

    </div>
  );
};

export default MarketResults;

