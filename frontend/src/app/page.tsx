"use client";

import { useState } from "react";
import A3Dashboard, { A3Data } from "@/components/A3Dashboard";

export default function Home() {
  const [notes, setNotes] = useState("");
  const [a3Data, setA3Data] = useState<A3Data | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async (isRefinement = false) => {
    if (!notes.trim()) {
      setError("Please enter some clinical observation notes.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // If refining, we could theoretically send the current a3Data back.
      // For now, we'll implement the "Fresh Generation" vs "Refinement" logic.
      const response = await fetch("http://localhost:8000/api/generate-a3", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // In a real 'refinement' we'd pass a3Data as context to the backend.
        // For this stateless version, we'll re-send the prompt.
        body: JSON.stringify({ 
          notes: isRefinement && a3Data 
            ? `Original Notes: ${notes}\n\nCurrent A3 State: ${JSON.stringify(a3Data)}\n\nPlease refine and improve the A3 based on the current state.`
            : notes 
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate A3. Please ensure the backend is running.");
      }

      const data = await response.json();
      setA3Data(data);
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="bg-slate-900 text-white p-4 rounded-lg shadow-lg border-b-4 border-slate-700 flex justify-between items-center no-print">
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase italic">
              A3 Iteration Workspace
            </h1>
            <p className="text-slate-400 font-mono text-[10px] uppercase tracking-widest">
              Clinical Quality Improvement / Stateless Protocol
            </p>
          </div>
          <div className="flex gap-2">
             <button 
                onClick={() => window.print()}
                className="text-[10px] font-bold uppercase px-4 py-2 bg-white text-slate-900 hover:bg-slate-200 transition-all shadow-sm"
              >
                Print Final A3
              </button>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Input Panel */}
          <section className="xl:col-span-4 bg-white p-4 border-2 border-slate-800 shadow-md rounded-sm no-print sticky top-4">
            <h2 className="text-lg font-extrabold uppercase mb-3 border-b-2 border-slate-200 pb-1 flex justify-between">
              Input Control
              <span className="text-[10px] text-slate-400 font-mono">v3.2</span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">Clinical Observation Notes</label>
                <textarea
                  className="w-full h-64 p-3 bg-slate-50 border-2 border-slate-200 focus:border-slate-800 focus:ring-0 text-xs font-medium placeholder-slate-400 transition-all resize-none"
                  placeholder="Paste clinical observations here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                ></textarea>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleGenerate(false)}
                  disabled={loading}
                  className={`w-full py-3 font-black uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-800 active:scale-95 transition-all shadow-md text-xs ${
                    loading ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {loading ? "Thinking..." : "Fresh AI Generation"}
                </button>
                
                {a3Data && (
                  <button
                    onClick={() => handleGenerate(true)}
                    disabled={loading}
                    className="w-full py-3 font-black uppercase tracking-wider text-slate-900 border-2 border-slate-900 hover:bg-slate-50 active:scale-95 transition-all text-xs"
                  >
                    AI Refinement of Edits
                  </button>
                )}
              </div>

              {error && <div className="p-2 bg-red-50 border-l-4 border-red-500 text-red-700 text-[10px] font-bold uppercase">{error}</div>}
              
              <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded-r">
                <p className="text-[9px] text-blue-800 font-medium leading-relaxed">
                  <strong>PRO TIP:</strong> You can edit the A3 directly on the right. 
                  Click "Refine" to have the AI analyze your manual changes against the original notes.
                </p>
              </div>
            </div>
          </section>

          {/* Dashboard Panel */}
          <section className="xl:col-span-8">
            {a3Data ? (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <A3Dashboard 
                  data={a3Data} 
                  onChange={(newData) => setA3Data(newData)} 
                />
              </div>
            ) : (
              <div className="h-[800px] border-4 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 bg-white/50">
                <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="font-black uppercase tracking-widest text-sm">Waiting for Clinical Input</p>
                <p className="text-xs font-mono mt-2 uppercase">Protocol: A3-GEN-V3.2</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
