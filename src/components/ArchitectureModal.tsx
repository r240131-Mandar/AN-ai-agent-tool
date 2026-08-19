import React from 'react';
import { X, Layers, Cpu, Database, CheckCircle2, Globe, Shield } from 'lucide-react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#08090f] border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">SmartTool AI Agent Architecture</h3>
              <p className="text-[11px] text-cyan-400 uppercase tracking-widest font-medium">Autonomous Tool Routing Pipeline</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Visual Architecture Flow Diagram */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 font-mono text-xs text-white/80">
            <div className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold mb-3">
              Execution Architecture & Flow
            </div>
            <pre className="text-cyan-300 leading-relaxed overflow-x-auto text-[11px]">
{`User Prompt
   │
   ▼
LLM Agent Controller (Gemini 3.7 Flash)
   │
   ▼
Intent Detection & Tool Selection Layer
   │
   ├─► [Tool 1] Calculator (Safe Local AST Parser)
   ├─► [Tool 2] Weather (Open-Meteo REST API)
   ├─► [Tool 3] Text Utility (Local Text Processor)
   └─► [Tool 4] Currency Converter (Frankfurter REST API)
   │
   ▼
Structured Tool Result (JSON)
   │
   ▼
LLM Agent Response Synthesis
   │
   ▼
Final Natural Language Answer + Execution Card`}
            </pre>
          </div>

          {/* Key Principles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs mb-1">
                <Shield className="w-4 h-4" />
                <span>Safe Evaluation</span>
              </div>
              <p className="text-xs text-white/50">
                Calculator uses strict recursive-descent tokenization without eval() or arbitrary execution.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs mb-1">
                <Globe className="w-4 h-4" />
                <span>Real Public APIs</span>
              </div>
              <p className="text-xs text-white/50">
                Direct integration with Open-Meteo & Frankfurter APIs with HTTP timeouts and structured fallbacks.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-cyan-300 font-semibold text-xs mb-1">
                <Cpu className="w-4 h-4" />
                <span>Autonomous Routing</span>
              </div>
              <p className="text-xs text-white/50">
                Gemini identifies tool requirements via Function Declarations and extracts parameters automatically.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Graceful Edge Handling</span>
              </div>
              <p className="text-xs text-white/50">
                Strict error handling for unsupported locations and invalid formats without fabricating fake data.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-white/5 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs transition cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
          >
            Close Architecture
          </button>
        </div>
      </div>
    </div>
  );
};
