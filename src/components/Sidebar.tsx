import React from 'react';
import {
  Calculator,
  CloudSun,
  FileText,
  DollarSign,
  CheckCircle2,
  CircleDashed,
  AlertCircle,
  GitCommit,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { ExecutionStep, ToolType } from '../types';

interface SidebarProps {
  steps: ExecutionStep[];
  activeTool?: ToolType;
  onSelectPrompt: (prompt: string) => void;
  onOpenBooking?: () => void;
  isOpen?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  steps,
  activeTool,
  onSelectPrompt,
  onOpenBooking,
  isOpen = true,
}) => {
  const tools: { id: ToolType; name: string; icon: React.ReactNode; prompt: string }[] = [
    {
      id: 'calculator',
      name: 'Calculator',
      icon: <Calculator className="w-3.5 h-3.5" />,
      prompt: 'Calculate 1250 / 25 + 30',
    },
    {
      id: 'weather',
      name: 'Weather',
      icon: <CloudSun className="w-3.5 h-3.5" />,
      prompt: "What's the current weather in Mumbai?",
    },
    {
      id: 'text_utility',
      name: 'Text Util',
      icon: <FileText className="w-3.5 h-3.5" />,
      prompt: 'Reverse this text: AI agents can use tools',
    },
    {
      id: 'currency_convert',
      name: 'Currency',
      icon: <DollarSign className="w-3.5 h-3.5" />,
      prompt: 'Convert 100 USD to INR',
    },
  ];

  return (
    <aside
      className={`${
        isOpen ? 'flex' : 'hidden'
      } md:flex w-72 shrink-0 border-r border-white/10 bg-black/30 p-6 flex-col justify-between overflow-y-auto z-20 backdrop-blur-md transition-all`}
    >
      {/* Top: Reasoning Trace */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-bold">
            Reasoning Trace
          </h2>
          <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
            Live
          </span>
        </div>

        {steps && steps.length > 0 ? (
          <div className="space-y-4 pt-1">
            {steps.map((step, idx) => {
              const isLast = idx === steps.length - 1;
              const isDone = step.status === 'completed';
              const isErr = step.status === 'error';
              const isActive = step.status === 'active';

              return (
                <div key={step.id || idx} className="flex gap-3 relative group">
                  {!isLast && (
                    <div className="w-px h-full bg-white/10 absolute left-2.5 top-3" />
                  )}

                  {/* Dot Node */}
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center z-10 shrink-0 ${
                      isActive
                        ? 'bg-cyan-500/20 border border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.4)]'
                        : isDone
                        ? 'bg-blue-500/20 border border-blue-500/40'
                        : isErr
                        ? 'bg-rose-500/20 border border-rose-500/40'
                        : 'bg-white/10 border border-white/20'
                    }`}
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive
                          ? 'bg-cyan-400 animate-ping'
                          : isDone
                          ? 'bg-blue-400'
                          : isErr
                          ? 'bg-rose-400'
                          : 'bg-white/40'
                      }`}
                    />
                  </div>

                  {/* Step Text */}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-medium truncate ${
                        isActive
                          ? 'text-cyan-300 font-semibold'
                          : isDone
                          ? 'text-blue-300'
                          : isErr
                          ? 'text-rose-300'
                          : 'text-white/60'
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.detail && (
                      <p className="text-[10px] text-white/40 truncate mt-0.5 font-mono">
                        {step.detail}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-center space-y-2">
            <Sparkles className="w-4 h-4 text-cyan-400 mx-auto opacity-70" />
            <p className="text-xs text-white/60 font-medium">Ready for Input</p>
            <p className="text-[10px] text-white/40 leading-relaxed">
              Ask a question to see real-time autonomous tool routing traces.
            </p>
          </div>
        )}

        {/* Appointment Quick Booking Box */}
        {onOpenBooking && (
          <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 space-y-2">
            <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5" />
              <span>Firebase Appointments</span>
            </div>
            <p className="text-[10px] text-white/50 leading-tight">
              Schedule consultation sessions stored directly in your cloud Firestore database.
            </p>
            <button
              onClick={onOpenBooking}
              className="w-full py-1.5 px-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Schedule / View Bookings</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom: Active Tools Grid */}
      <div className="mt-8 pt-4 border-t border-white/10 space-y-3">
        <h2 className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-bold">
          Active Tools
        </h2>

        <div className="grid grid-cols-2 gap-2">
          {tools.map((t) => {
            const isSelected = activeTool === t.id;

            return (
              <button
                key={t.id}
                onClick={() => onSelectPrompt(t.prompt)}
                title={`Run sample prompt for ${t.name}`}
                className={`p-2.5 rounded-xl border text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.25)] font-semibold'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/70 hover:text-white'
                }`}
              >
                {t.icon}
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
