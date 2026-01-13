import React from "react";
import { Layers, Box, Truck, AlertTriangle, CheckCircle } from "lucide-react";

interface ComponentResultsProps {
  data: any;
  loading: boolean;
}

const ComponentResults: React.FC<ComponentResultsProps> = ({ data, loading }) => {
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
        Run a query to generate Bill of Materials (BOM) and vendor list.
      </div>
    );
  }

  // Data: TechnicalProcurementReport
  const { 
    manufacturing_process_summary, 
    bill_of_materials = [], 
    top_10_indian_vendors = [],
    total_production_cost_estimate
  } = data;

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-neutral-800 mb-6">
        Procurement & Components Breakdown
      </h2>

      {/* MANUFACTURING PROCESS */}
      <div className="bg-neutral-50 p-6 rounded-xl border border-neutral-200 shadow mb-8">
        <h3 className="text-lg font-bold text-neutral-800 mb-3 flex items-center gap-2">
            <Layers className="w-5 h-5 text-orange-500" /> Manufacturing Process
        </h3>
        <p className="text-neutral-700 whitespace-pre-line text-sm leading-relaxed">
            {manufacturing_process_summary || "No process summary available."}
        </p>
        {total_production_cost_estimate && (
            <div className="mt-4 pt-4 border-t border-neutral-200">
                <span className="font-semibold text-neutral-600 text-sm">Estimated Production Cost: </span>
                <span className="font-bold text-neutral-800">{total_production_cost_estimate}</span>
            </div>
        )}
      </div>

      {/* BILL OF MATERIALS */}
      <div className="mb-10">
        <h3 className="text-xl font-bold text-neutral-800 mb-4 flex items-center gap-2">
            <Box className="w-5 h-5 text-blue-600" /> Bill of Materials (BOM)
        </h3>
        <div className="overflow-x-auto border border-neutral-200 rounded-lg shadow-sm">
            <table className="min-w-full divide-y divide-neutral-200 bg-white text-sm">
                <thead className="bg-neutral-50">
                    <tr>
                        <th className="px-4 py-3 text-left font-medium text-neutral-500">Component</th>
                        <th className="px-4 py-3 text-left font-medium text-neutral-500">Function</th>
                        <th className="px-4 py-3 text-left font-medium text-neutral-500">Ratio</th>
                        <th className="px-4 py-3 text-left font-medium text-neutral-500">Est. Cost</th>
                        <th className="px-4 py-3 text-left font-medium text-neutral-500">Sourcing</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                    {bill_of_materials.map((item: any, idx: number) => (
                        <tr key={idx} className="hover:bg-neutral-50">
                            <td className="px-4 py-3 font-medium text-neutral-800">{item.component_name}</td>
                            <td className="px-4 py-3 text-neutral-600">{item.function}</td>
                            <td className="px-4 py-3 text-neutral-600">{item.ratio_percent}</td>
                            <td className="px-4 py-3 text-neutral-600">{item.est_cost_per_unit}</td>
                            <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                    item.sourcing_status?.toLowerCase().includes("local") 
                                    ? "bg-green-100 text-green-700" 
                                    : "bg-amber-100 text-amber-700"
                                }`}>
                                    {item.sourcing_status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

      {/* VENDORS */}
      <div>
        <h3 className="text-xl font-bold text-neutral-800 mb-4 flex items-center gap-2">
            <Truck className="w-5 h-5 text-purple-600" /> Recommended Vendors (India)
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
            {top_10_indian_vendors.map((vendor: any, idx: number) => (
                <div key={idx} className="bg-white p-5 rounded-lg border border-neutral-200 shadow-sm hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-neutral-800">{vendor.name}</h4>
                        <span className="text-xs bg-neutral-100 text-neutral-500 px-2 py-1 rounded">
                            {vendor.location}
                        </span>
                    </div>
                    <p className="text-xs text-purple-700 font-medium mb-2">{vendor.category}</p>
                    
                    <div className="text-sm text-neutral-600 space-y-1">
                         {vendor.certifications && (
                            <p className="flex items-start gap-1">
                                <CheckCircle className="w-3 h-3 mt-0.5 text-green-500" /> 
                                <span className="line-clamp-1">{vendor.certifications}</span>
                            </p>
                         )}
                         <p className="text-xs text-blue-600 truncate">{vendor.website_or_contact}</p>
                    </div>
                </div>
            ))}
        </div>
      </div>

    </div>
  );
};

export default ComponentResults;
