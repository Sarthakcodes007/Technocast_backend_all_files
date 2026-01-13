import React from "react";
import { Globe, ExternalLink, MapPin, Building2, CheckCircle } from "lucide-react";

interface IndigenousResultsProps {
  data: any;
  loading: boolean;
}

const IndigenousResults: React.FC<IndigenousResultsProps> = ({ data, loading }) => {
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
        Run a query to find existing indigenous work.
      </div>
    );
  }

  // Data structure: { companies: [CompanySchema], ... }
  // CompanySchema: company_name, product_description, geography, evidence_urls, match_score
  const companies = data.companies || data.final || [];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-neutral-800 mb-6">
        Existing Work & Competitors
      </h2>

      <div className="space-y-6">
        {companies.length === 0 ? (
            <p className="text-neutral-500 italic">No matching companies found.</p>
        ) : (
            companies.map((company: any, idx: number) => (
                <div key={idx} className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                            <div className="bg-green-100 p-2 rounded-lg text-green-700">
                                <Building2 className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-neutral-800">
                                    {company.company_name}
                                </h3>
                                <div className="flex items-center gap-2 text-xs text-neutral-500 mt-1">
                                    {company.geography && (
                                        <span className="flex items-center gap-1">
                                            <MapPin className="w-3 h-3" /> {company.geography}
                                        </span>
                                    )}
                                    {company.match_score && (
                                        <span className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded border border-green-100">
                                            <CheckCircle className="w-3 h-3" /> {(company.match_score * 100).toFixed(0)}% Match
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <p className="text-neutral-700 text-sm leading-relaxed mb-4">
                        {company.product_description}
                    </p>

                    {company.evidence_urls && company.evidence_urls.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {company.evidence_urls.map((url: string, i: number) => (
                                <a 
                                    key={i}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded hover:bg-neutral-200 transition"
                                >
                                    <Globe className="w-3 h-3" /> Website {i+1}
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default IndigenousResults;
