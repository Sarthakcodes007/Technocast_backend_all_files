import React from "react";
import { Calendar, ArrowRight, Circle } from "lucide-react";

interface TimelineResultsProps {
  data: any;
  loading: boolean;
}

const TimelineResults: React.FC<TimelineResultsProps> = ({ data, loading }) => {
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
        Run a query to generate a timeline analysis.
      </div>
    );
  }

  // Data structure: { topic: str, events: [{ year, event, description, category }] }
  const events = data.events || [];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-neutral-800 mb-6">
        Timeline Analysis: {data.topic}
      </h2>

      <div className="relative border-l-2 border-blue-200 ml-4 space-y-8 pl-8 py-4">
        {events.length === 0 ? (
            <p className="text-neutral-500 italic">No timeline events found.</p>
        ) : (
            events.map((item: any, idx: number) => (
                <div key={idx} className="relative">
                    {/* Dot on line */}
                    <div className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-white border-4 border-blue-500"></div>
                    
                    <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl font-bold text-blue-700">{item.year}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${
                                item.category === "Past" ? "bg-neutral-100 text-neutral-600" :
                                item.category === "Present" ? "bg-green-100 text-green-700" :
                                "bg-purple-100 text-purple-700"
                            }`}>
                                {item.category}
                            </span>
                        </div>
                        <h3 className="text-lg font-bold text-neutral-800 mb-2">
                            {item.event}
                        </h3>
                        <p className="text-neutral-600 text-sm leading-relaxed">
                            {item.description}
                        </p>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default TimelineResults;
