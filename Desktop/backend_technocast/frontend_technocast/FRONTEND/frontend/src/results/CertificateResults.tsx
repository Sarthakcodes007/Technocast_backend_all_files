import React from "react";
import { Award, ShieldCheck, ExternalLink, AlertCircle } from "lucide-react";

interface CertificateResultsProps {
  data: any;
  loading: boolean;
}

const CertificateResults: React.FC<CertificateResultsProps> = ({ data, loading }) => {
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
        Run a query to find certifications and standards.
      </div>
    );
  }

  // Data structure: { certifications: [{ name, issuer, category, relevance, confidence, source }] }
  const certs = data.certifications || [];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-neutral-800 mb-6">
        Certifications & Compliance
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        {certs.length === 0 ? (
            <p className="col-span-2 text-neutral-500 italic text-center">No certifications found.</p>
        ) : (
            certs.map((cert: any, idx: number) => (
                <div key={idx} className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-3">
                            <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                                <Award className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-semibold bg-neutral-100 text-neutral-600 px-2 py-1 rounded">
                                {((cert.confidence || 0) * 100).toFixed(0)}% Conf.
                            </span>
                        </div>

                        <h3 className="text-lg font-bold text-neutral-800 mb-1">
                            {cert.name}
                        </h3>
                        <p className="text-sm font-medium text-blue-700 mb-3">
                            {cert.issuer}
                        </p>
                        
                        <div className="mb-4">
                            <span className="text-xs text-neutral-500 uppercase tracking-wide font-semibold">Category</span>
                            <p className="text-sm text-neutral-700">{cert.category}</p>
                        </div>

                        <div className="mb-4">
                            <span className="text-xs text-neutral-500 uppercase tracking-wide font-semibold">Why it matters</span>
                            <p className="text-sm text-neutral-600 leading-relaxed">
                                {cert.relevance}
                            </p>
                        </div>
                    </div>

                    {cert.source && (
                        <div className="pt-4 border-t border-neutral-100 mt-2">
                            <p className="text-xs text-neutral-400 mb-1">Source</p>
                            <a 
                                href={cert.source.startsWith("http") ? cert.source : "#"} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs text-blue-600 hover:underline truncate block"
                            >
                                {cert.source}
                            </a>
                        </div>
                    )}
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default CertificateResults;
