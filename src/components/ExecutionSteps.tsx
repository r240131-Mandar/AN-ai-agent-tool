import React, { useState } from 'react';
import {
  CheckCircle2,
  CircleDashed,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Cpu,
  GitCommit,
} from 'lucide-react';
import { ExecutionStep } from '../types';

interface ExecutionStepsProps {
  steps: ExecutionStep[];
}

export const ExecutionSteps: React.FC<ExecutionStepsProps> = ({ steps }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!steps || steps.length === 0) return null;

  return (
    <div className="my-2 rounded-xl border border-white/10 bg-white/5 overflow-hidden text-xs backdrop-blur-md">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3.5 py-2 text-slate-300 hover:text-white hover:bg-white/5 transition cursor-pointer"
      >
        <div className="flex items-center gap-2 font-medium">
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[11px] font-mono text-white/60">Reasoning Pipeline</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono">
            {steps.length} steps
          </span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-white/40">
          <span>{isOpen ? 'Hide trace' : 'View trace'}</span>
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
      </button>

      {isOpen && (
        <div className="px-4 py-3 border-t border-white/10 bg-black/40 space-y-3">
          <div className="relative pl-4 space-y-3 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
            {steps.map((step) => {
              const isDone = step.status === 'completed';
              const isErr = step.status === 'error';
              const isActive = step.status === 'active';

              return (
                <div key={step.id} className="relative flex items-start gap-2.5 group">
                  {/* Status dot */}
                  <div className="absolute -left-4 mt-0.5 bg-[#08090f] rounded-full p-0.5">
                    {isDone ? (
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500/30 border border-blue-400 flex items-center justify-center">
                        <div className="w-1 h-1 rounded-full bg-blue-400" />
                      </div>
                    ) : isErr ? (
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500/30 border border-rose-400 flex items-center justify-center">
                        <div className="w-1 h-1 rounded-full bg-rose-400" />
                      </div>
                    ) : isActive ? (
                      <div className="w-2.5 h-2.5 rounded-full bg-cyan-500/30 border border-cyan-400 flex items-center justify-center animate-ping">
                        <div className="w-1 h-1 rounded-full bg-cyan-400" />
                      </div>
                    ) : (
                      <div className="w-2.5 h-2.5 rounded-full bg-white/10 border border-white/20" />
                    )}
                  </div>

                  {/* Step label & detail */}
                  <div className="flex-1 min-w-0 pl-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${isErr ? 'text-rose-300' : isDone ? 'text-blue-300' : 'text-cyan-300'}`}>
                        {step.label}
                      </span>
                      <span className={`text-[9px] uppercase font-mono px-1.5 py-0.2 rounded border ${
                        isDone
                          ? 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                          : isErr
                          ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                          : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20'
                      }`}>
                        {step.status}
                      </span>
                    </div>

                    {step.detail && (
                      <p className="text-[10px] text-white/40 mt-0.5 font-mono break-all line-clamp-2">
                        {step.detail}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
