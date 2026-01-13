import React from "react";
import { BookOpen, ExternalLink, Calendar, FileText } from "lucide-react";

interface ResearchResultsProps {
  data: any;
  loading: boolean;
}

const ResearchResults: React.FC<ResearchResultsProps> = ({ data, loading }) => {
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
        Run a query to view research papers and academic insights.
      </div>
    );
  }

  // Data structure: { results: [...], subtopics: [...], keywords: [...] }
  const papers = data.results || [];
  const subtopics = data.subtopics || [];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-neutral-800 mb-6">
        Research Intelligence
      </h2>

      {/* SUBTOPICS */}
      {subtopics.length > 0 && (
        <div className="mb-8">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">
                Identified Subtopics
            </h3>
            <div className="flex flex-wrap gap-2">
                {subtopics.map((topic: string, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm border border-blue-100">
                        {topic}
                    </span>
                ))}
            </div>
        </div>
      )}

      {/* PAPERS LIST */}
      <div className="space-y-6">
        {papers.length === 0 ? (
            <p className="text-neutral-500 italic">No research papers found.</p>
        ) : (
            papers.map((paper: any, idx: number) => (
                <div key={idx} className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition group">
                    <div className="flex justify-between items-start gap-4">
                        <h3 className="text-lg font-bold text-neutral-800 group-hover:text-blue-700 transition-colors">
                            {paper.title}
                        </h3>
                        {paper.year && (
                            <span className="flex items-center gap-1 text-sm text-neutral-500 bg-neutral-100 px-2 py-1 rounded">
                                <Calendar className="w-3 h-3" /> {paper.year}
                            </span>
                        )}
                    </div>
                    
                    <p className="text-neutral-600 mt-3 text-sm leading-relaxed line-clamp-3">
                        {paper.summary || "No summary available."}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-orange-500 bg-orange-50 px-2 py-0.5 rounded border border-orange-100 uppercase">
                                {paper.source || "Source"}
                            </span>
                         </div>
                         
                         {paper.url && (
                             <a 
                                href={paper.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                             >
                                Read Paper <ExternalLink className="w-3 h-3" />
                             </a>
                         )}
                    </div>
                </div>
            ))
        )}
      </div>

    </div>
  );
};

export default ResearchResults;
