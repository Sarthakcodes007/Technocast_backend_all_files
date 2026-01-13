import React from "react";
import { FileSearch, ExternalLink, Lightbulb } from "lucide-react";

interface PatentResultsProps {
  data: any;
  loading: boolean;
}

const PatentResults: React.FC<PatentResultsProps> = ({ data, loading }) => {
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
        Run a query to search for patents.
      </div>
    );
  }

  // Data structure: { patents: [...], summaries: [...] }
  // patents: [{ title, url, snippet }, ...]
  const patents = data.patents || [];
  
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-neutral-800 mb-6">
        Patent Landscape
      </h2>

      <div className="space-y-6">
        {patents.length === 0 ? (
            <p className="text-neutral-500 italic">No patents found.</p>
        ) : (
            patents.map((patent: any, idx: number) => (
                <div key={idx} className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                        <div className="mt-1 bg-purple-100 p-2 rounded-lg text-purple-700">
                            <Lightbulb className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-neutral-800 mb-2">
                                {patent.title}
                            </h3>
                            <p className="text-sm text-neutral-600 leading-relaxed mb-3">
                                {patent.snippet || patent.abstract || "No abstract available."}
                            </p>
                            
                            {patent.url && (
                                <a 
                                    href={patent.url}
                                    target="_blank"
                                    rel="noopener noreferrer" 
                                    className="inline-flex items-center gap-1 text-sm font-semibold text-purple-700 hover:text-purple-900"
                                >
                                    View Patent <ExternalLink className="w-3 h-3" />
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default PatentResults;
