import React, { useState } from "react";
import PatentResults from "../results/PatentResults";
import ResearchResults from "../results/ResearchResults";
import MarketResults from "../results/MarketResults";
import FinancialResults from "../results/FinancialResults";
import IndigenousResults from "../results/IndigenousResults";
import ComponentResults from "../results/ComponentResults";
import TimelineResults from "../results/TimelineResults";
import CertificateResults from "../results/CertificateResults";
import ForecastingPrompt from "../components/ForecastingPrompt";
import TechNewsBanner from "../components/TechNewsBanner";
import { DndProvider } from "react-dnd";
import Footer from "../components/Footer"; 
import { HTML5Backend } from "react-dnd-html5-backend";
import ForecastingResults from "../components/ForecastingResults";
import { AgentService } from "../services/api"; // Import AgentService
import RiveDisplay from "../components/RiveDisplay";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Textarea } from "../components/ui/textarea";
import {
  HelpCircle,
  BarChart3,
  Wrench,
  Menu,
  FileSearch,
  BookOpen,
  TrendingUp,
  Globe,
  DollarSign,
  Layers,
  Award,
  User,
  Sparkles,
} from "lucide-react";


class ErrorBoundary extends React.Component<any, { hasError: boolean }> {
    constructor(props: any) {
      super(props);
      this.state = { hasError: false };
    }
    static getDerivedStateFromError(error: any) {
      return { hasError: true };
    }
    render() {
      if (this.state.hasError)
        return <div className="p-4 text-red-500">Forecasting component error!</div>;
      return this.props.children;
    }
  }

const agents = [
  {
    id: "financial",
    name: "Finance Agent",
    description: "Tracks funding rounds, market capitalization, and investment trends in the technology sector.",
    icon: DollarSign,
    image: "/financial_agent.png"
  },
  {
    id: "market",
    name: "Market Analysis Agent",
    description: "Analyzes market size, growth projections, and competitive landscape.",
    icon: TrendingUp,
    image: "/market_agent.png"
  },
  {
    id: "research",
    name: "Research Agent",
    description: "Retrieves latest academic papers, preprints, and research developments.",
    icon: BookOpen,
    image: "/research_agent.png"
  },
  {
    id: "patent",
    name: "Patents Agent",
    description: "Searches global patent databases for intellectual property and innovations.",
    icon: FileSearch,
    image: "/patent_agent.png"
  },
  {
    id: "existing_work",
    name: "Existing Work Agent",
    description: "Finds current implementations, prototypes, and indigenous developments.",
    icon: Globe,
    image: "/existing_work_agent.png"
  },
  {
    id: "components",
    name: "Components Breakdown Agent",
    description: "Deconstructs products into bill of materials and supply chain sources.",
    icon: Layers,
    image: "/components_agent.png"
  },
  {
    id: "timeline",
    name: "Timeline Agent",
    description: "Generates historical timelines and future technology roadmaps.",
    icon: BarChart3,
    image: "/timeline_agent.png"
  },
  {
    id: "certificate",
    name: "Certificate Agent",
    description: "Verifies and analyzes technology certifications and compliance standards.",
    icon: Award,
    image: "/certificate_agent.png"
  }
];

const Dashboard: React.FC = () => {
   const [forecastPayload, setForecastPayload] = useState<{
        query: string;
        fields: string[];
      } | null>(null);
      
  const [open, setOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState("tools");
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [pendingAgent, setPendingAgent] = useState<string | null>(null);

  // New State for Prompt Modal & Results
  const [prompt, setPrompt] = useState("");
  const [date, setDate] = useState("");
  const [region, setRegion] = useState("India");
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const handleRunQuery = async () => {
    if (!pendingAgent || !prompt) return;
    
    setLoading(true);
    setShowPromptModal(false);
    setSelectedAgent(pendingAgent);
    setResults(null); // Clear previous results

    try {
      let data;
      switch (pendingAgent) {
        case "financial":
          data = await AgentService.financial(prompt);
          break;
        case "market":
           data = await AgentService.market(prompt);
           break;
        case "research":
           data = await AgentService.research(prompt);
           break;
        case "patent":
           data = await AgentService.patent(prompt);
           break;
        case "existing_work":
           data = await AgentService.existingWork(prompt);
           break;
        case "components":
           data = await AgentService.bom(prompt);
           break;
        case "certificate":
            data = await AgentService.certificate(prompt);
            break;
        case "timeline":
            data = await AgentService.timeline(prompt);
            break;
        default:
          console.error("Unknown agent:", pendingAgent);
      }
      setResults(data);
    } catch (error) {
      console.error("Error running agent:", error);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#020617] text-white">

      {/* Sidebar */}
      <aside
        className={`${
          open ? "w-64" : "w-20"
        } transition-all duration-300 bg-[#0f173a] text-white flex flex-col border-r border-white/10`}
      >
        <div className="px-6 pt-6 pb-8 flex flex-col items-center gap-4">
        <div className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shadow-lg border-2 border-white/20">
             <RiveDisplay src="/rive/sidebar-avatar.riv" className="w-full h-full" />
        </div>
        {open && (
            <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            Sarthak
            </span>
        )}
        </div>


        <nav className="px-3 space-y-2 text-neutral-300">
          <SidebarItem
            label="Tools"
            icon={Wrench}
            active={activeMenu === "tools"}
            open={open}
            onClick={() => setActiveMenu("tools")}
          />
          <SidebarItem
            label="Forecasting"
            icon={BarChart3}
            active={activeMenu === "forecasting"}
            open={open}
            onClick={() => setActiveMenu("forecasting")}
          />
          <SidebarItem
            label="Support"
            icon={HelpCircle}
            active={activeMenu === "support"}
            open={open}
            onClick={() => setActiveMenu("support")}
          />
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col bg-[#020617]">

        {/* Top Bar */}
            <div className="h-16 flex items-center justify-between px-6 border-b border-white/10 bg-[#0f173a]">

            {/* Left: Sidebar toggle */}
            <button
            onClick={() => setOpen(!open)}
            className="p-2 rounded-md hover:bg-white/10 transition text-white"
            >
            <Menu className="w-6 h-6" />
            </button>

            {/* Right: Email for queries */}
            <a
                href="mailto:support@technocast.ai?subject=Query%20from%20Technocast%20Dashboard"
                className="
                    flex items-center gap-2
                    px-6 py-3
                    min-h-[44px]
                    min-w-[220px]
                    justify-center
                    rounded-lg
                    bg-blue-600
                    text-white
                    font-semibold
                    hover:bg-blue-500
                    transition
                "
                >
                ✉️ Email for queries
                </a>


            </div>


        {/* Content */}
        <div className="flex-1 flex overflow-hidden relative">

        {/* AGENT CARDS + RESULTS (TOOLS MODE) */}
        {activeMenu === "tools" && (
            <div className="flex-1 flex flex-col w-full h-full overflow-y-auto">
            
            {/* Greeting Section - Always at top when no agent selected */}
            {!selectedAgent && (
                <div className="w-full px-8 pt-8 mb-8">
                    <div className="bg-[#1e293b] rounded-2xl shadow-xl border border-white/10 p-8 flex flex-col md:flex-row items-center justify-between relative overflow-hidden">
                        <div className="z-10 max-w-2xl">
                            <h1 className="text-5xl font-bold text-white mb-4">{getGreeting()}</h1>
                            <p className="text-xl text-slate-300">
                                Welcome to Technocast, your end-to-end R&D solution.
                            </p>
                        </div>
                        <div className="w-[300px] h-[200px] md:w-[400px] md:h-[250px] flex-shrink-0">
                             <RiveDisplay src="/rive/dashboard-relaxing.riv" className="w-full h-full" />
                        </div>
                    </div>
                </div>
            )}

            <div className="flex-1 flex overflow-hidden">
            {/* Agent Cards */}
            <div
                className={`transition-all duration-300 p-8 pt-0 overflow-y-auto gap-6
                ${selectedAgent 
                    ? "w-[30%] flex flex-col" 
                    : "w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-fr"}
                `}
                >

                {agents.map((agent) => {
                const Icon = agent.icon;
                const isSelected = selectedAgent === agent.id;
                
                return (
                    <div
                    key={agent.id}
                    className={`
                        flex items-stretch
                        bg-[#1e293b]
                        rounded-xl
                        shadow-lg
                        hover:shadow-xl
                        transition-all
                        duration-300
                        overflow-hidden
                        border border-white/10
                        group
                        min-h-[250px]
                        ${isSelected ? "ring-2 ring-blue-500" : ""}
                    `}
                    >
                    {/* Left Icon Section */}
                    <div className="w-24 relative flex-shrink-0 bg-[#0f173a] p-4 flex items-center justify-center border-r border-white/10">
                        <div className="w-14 h-14 rounded-full bg-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                             <Icon className="w-7 h-7 text-blue-400" />
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="flex-1 p-5 flex flex-col justify-between bg-[#1e293b]/50">
                        <div>
                            <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors flex items-center gap-2">
                                <User className="w-5 h-5 text-blue-500 fill-blue-500/20" /> {/* Blue humanoid icon */}
                                {agent.name}
                            </h3>
                            {(!selectedAgent) && (
                                <p className="text-sm text-slate-400 mt-2 line-clamp-3">
                                    {agent.description}
                                </p>
                            )}
                        </div>

                        {/* Run Query Button */}
                        <button
                            onClick={() => {
                                if (selectedAgent === agent.id) {
                                    // Already selected, maybe just open prompt
                                    setPendingAgent(agent.id);
                                    setShowPromptModal(true);
                                } else {
                                    // Select agent and open prompt
                                    setSelectedAgent(agent.id);
                                    setPendingAgent(agent.id);
                                    setShowPromptModal(true);
                                }
                            }}
                            className={`
                                mt-4 px-4 py-2 rounded-lg text-sm font-semibold
                                transition-all duration-200
                                ${isSelected 
                                    ? "bg-blue-600 text-white w-full" 
                                    : "bg-slate-800 text-slate-300 hover:bg-orange-500 hover:text-white w-fit self-start border border-white/10"
                                }
                            `}
                        >
                            {isSelected ? "Active" : "Run Query →"}
                        </button>
                    </div>
                    </div>
                );
                })}
            </div>

            {/* Agent Results (Right Panel) */}
            {selectedAgent && (
                <div className="w-[70%] p-8 border-l border-white/10 bg-[#020617] relative transition-all duration-300 overflow-y-auto">
                <button
                    onClick={() => setSelectedAgent(null)}
                    className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-slate-400 transition"
                >
                    ✕
                </button>

                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    {agents.find(a => a.id === selectedAgent)?.icon && 
                        React.createElement(agents.find(a => a.id === selectedAgent)!.icon, { className: "w-6 h-6 text-blue-500" })
                    }
                    {agents.find(a => a.id === selectedAgent)?.name} Results
                </h2>

                <div className="text-slate-300">
                    {selectedAgent === "patent" && <PatentResults data={results} loading={loading} />}
                    {selectedAgent === "research" && <ResearchResults data={results} loading={loading} />}
                    {selectedAgent === "market" && <MarketResults data={results} loading={loading} />}
                    {selectedAgent === "existing_work" && <IndigenousResults data={results} loading={loading} />}
                    {selectedAgent === "financial" && <FinancialResults data={results} loading={loading} />}
                    {selectedAgent === "components" && <ComponentResults data={results} loading={loading} />}
                    {selectedAgent === "certificate" && <CertificateResults data={results} loading={loading} />}
                    {selectedAgent === "timeline" && <TimelineResults data={results} loading={loading} />}
                </div>
                </div>
            )}
            </div>
            </div>
        )}

        {/* FORECASTING MODE */}
        {activeMenu === "forecasting" && (
        <div className="flex-1 p-8 bg-[#020617] overflow-auto text-white">

            {/* BEFORE SUBMIT */}
        {!forecastPayload && (
        <>
            <DndProvider backend={HTML5Backend}>
            <ForecastingPrompt
                onSubmit={(query, fields) => {
                setForecastPayload({ query, fields });
                }}
            />
            </DndProvider>

            <TechNewsBanner />
        </>
        )}

        {/* AFTER SUBMIT */}
        {forecastPayload && (
        <ForecastingResults
            query={forecastPayload.query}
            fields={forecastPayload.fields}
            onBack={() => setForecastPayload(null)}
        />
        )}

    </div>
    )}

        </div>
      <Footer />
      </main>

      {/* ===== PROMPT MODAL (NEW) ===== */}
      {showPromptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="w-full max-w-xl bg-[#0f173a] border-white/10 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            
            <button
              onClick={() => setShowPromptModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              ✕
            </button>

            <CardHeader>
                <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-blue-500" />
                    {agents.find(a => a.id === pendingAgent)?.name || "Enter Prompt"}
                </CardTitle>
                <CardDescription className="text-slate-400">
                    Describe what you want to research or analyze.
                </CardDescription>
            </CardHeader>

            <CardContent>
                <Textarea
                    rows={6}
                    placeholder="E.g., Analyze the market trends for Quantum Computing in India for the next 5 years..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="bg-[#1e293b] border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-blue-500 resize-none text-base"
                />
            </CardContent>

            <CardFooter className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowPromptModal(false)}
                className="border-white/10 text-slate-300 hover:bg-white/5 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                onClick={handleRunQuery}
                className="bg-blue-600 hover:bg-blue-500 text-white px-8"
              >
                {loading ? "Processing..." : "Run Analysis"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>

      
  );
};


export default Dashboard;

/* Sidebar Item */
const SidebarItem = ({ label, icon: Icon, active, open, onClick }: any) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-4 w-full px-4 py-3 rounded-md
      text-lg font-semibold transition
      ${active ? "bg-white/10 text-white" : "hover:bg-white/5"}
    `}
  >
    <Icon className="w-6 h-6" />
    {open && <span>{label}</span>}
  </button>
);
