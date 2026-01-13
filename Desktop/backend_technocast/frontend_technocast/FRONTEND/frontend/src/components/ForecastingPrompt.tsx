import React, { useState } from "react";
import { useDrag, useDrop } from "react-dnd";
import RiveDisplay from "./RiveDisplay";

type ForecastingPromptProps = {
    onSubmit: (query: string, fields: string[]) => void;
  };
  
type TechExample = {
  id: number;
  name: string;
};

const examples: TechExample[] = [
  { id: 1, name: "AI/ML" },
  { id: 2, name: "UAVs" },
  { id: 3, name: "IoT" },
  { id: 4, name: "Robotics" },
  { id: 5, name: "AR/VR" },
  { id: 6, name: "Blockchain" },
  { id: 7, name: "Quantum Computing" },
  { id: 8, name: "Sensors" },
];

const ForecastingPrompt: React.FC<ForecastingPromptProps> = ({ onSubmit }) => {

  const [selectedExamples, setSelectedExamples] = useState<TechExample[]>([]);
  const [query, setQuery] = useState("");

  // Drop target
  const [{ isOver }, drop] = useDrop({
    accept: "tech",
    drop: (item: TechExample) => {
      if (!selectedExamples.find((ex) => ex.id === item.id)) {
        setSelectedExamples((prev) => [...prev, item]);
      }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  });

  // Remove from selected
  const removeExample = (id: number) => {
    setSelectedExamples((prev) => prev.filter((ex) => ex.id !== id));
  };

  const canSubmit = query.trim() !== "" || selectedExamples.length > 0;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      
      {/* Description Section */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-[#1e293b] p-8 rounded-2xl border border-white/10 shadow-lg">
        <div className="flex-1 space-y-4">
             <h2 className="text-3xl font-bold text-white">Technology Forecasting</h2>
             <p className="text-slate-300 text-lg leading-relaxed">
                 Technology Forecasting is the systematic process of predicting the future characteristics, useful applications, and effects of technology. For labs and R&D centers, it provides a strategic roadmap, enabling proactive decision-making, resource allocation, and competitive advantage by identifying emerging trends and potential disruptions before they occur.
             </p>
        </div>
        <div className="flex-1 h-[300px] w-full">
             <RiveDisplay src="/rive/technology-forecasting.riv" className="w-full h-full" />
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-[#1e293b] p-8 rounded-2xl shadow-lg shadow-blue-900/20 w-full border border-white/10">
      
      <h3 className="text-xl font-bold text-white mb-6">
        Enter Technology Prompt
      </h3>

      {/* Query input (first) */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Type your query..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-lg border border-slate-600 bg-white text-black px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-slate-500"
        />
      </div>

      {/* Drop area (Field) */}
      <div className="mb-4">
        <label className="block text-sm font-semibold text-blue-400 mb-2">Field</label>
        <div
          ref={drop}
          className={`min-h-[100px] border-2 rounded-xl p-4 flex flex-wrap gap-2 transition
            ${isOver ? "border-orange-400 bg-orange-50/10" : "border-slate-600 bg-slate-800/50"}`}
        >
          {selectedExamples.length === 0 && (
            <span className="text-slate-400">
              Drag and drop technologies here...
            </span>
          )}
          {selectedExamples.map((ex) => (
            <div
              key={ex.id}
              className="flex items-center gap-2 bg-blue-600 px-3 py-1 rounded-full shadow text-sm text-white"
            >
              {ex.name}
              <button
                onClick={() => removeExample(ex.id)}
                className="text-red-300 hover:text-red-100 font-bold"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Examples section */}
      <div className="mt-4">
        <h4 className="text-sm font-semibold text-blue-400 mb-2">Examples (drag 3)</h4>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex) => (
            <DraggableExample key={ex.id} ex={ex} />
          ))}
        </div>
      </div>

      {/* Submit footer */}
        <div className="mt-8 flex justify-end">
        <button
            type="button"
            disabled={!canSubmit}
            onClick={() =>
            onSubmit(
                query,
                selectedExamples.map((ex) => ex.name)
            )
            }
            className={`px-8 py-2 rounded-lg font-semibold transition 
            ${canSubmit
                ? "bg-blue-600 hover:bg-blue-500 text-white"
                : "bg-slate-700 text-slate-500 cursor-not-allowed"}`}
        >
            Submit
        </button>
        </div>

    </div>
    </div>
  );
};

// Draggable example component
const DraggableExample: React.FC<{ ex: TechExample }> = ({ ex }) => {
  const [{ isDragging }, drag] = useDrag({
    type: "tech",
    item: ex,
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      className={`bg-slate-700 hover:bg-slate-600 rounded-full px-3 py-1 shadow text-sm cursor-pointer select-none transition
        ${isDragging ? "opacity-50" : "opacity-100"} text-white border border-white/10`}
    >
      {ex.name}
    </div>
  );
};

export default ForecastingPrompt;
