import React, { useRef, useEffect } from 'react';
import { Bot, User, Calculator, CloudSun, FileText, DollarSign, ArrowUpRight, Zap } from 'lucide-react';
import { ChatMessage } from '../types';
import { ToolCard } from './ToolCard';
import { ExecutionSteps } from './ExecutionSteps';

interface ChatAreaProps {
  messages: ChatMessage[];
  isProcessing: boolean;
  onSelectPrompt: (prompt: string) => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isProcessing,
  onSelectPrompt,
}) => {
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  return (
    <section className="flex-1 flex flex-col bg-[#08090f] relative overflow-hidden">
      {/* Ambient background glow orbs as specified in Immersive UI */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[450px] h-[450px] bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[450px] h-[450px] bg-cyan-600/10 rounded-full blur-[120px]" />
      </div>

      {messages.length === 0 ? (
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex items-center justify-center relative z-10">
          <div className="max-w-2xl w-full text-center space-y-6">
            {/* Welcome Tagline */}
            <div className="space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] mb-2">
                <span className="font-bold text-lg">S</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                SmartTool AI Agent
              </h2>
              <p className="text-xs sm:text-sm text-white/50 max-w-md mx-auto leading-relaxed">
                Autonomous LLM controller that selects the right tool, executes it with real APIs or safe evaluators, and delivers structured responses.
              </p>
            </div>

            {/* Quick Tools Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {/* Tool 1 */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/40 transition group backdrop-blur-md">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs mb-1">
                  <Calculator className="w-4 h-4" />
                  <span>1. Safe Math Calculator</span>
                </div>
                <p className="text-[11px] text-white/40 mb-2.5">
                  Safe recursive-descent math parser (+, -, *, /, %, ^, parentheses).
                </p>
                <button
                  onClick={() => onSelectPrompt('Calculate 1250 / 25 + 30')}
                  className="w-full text-left text-xs font-mono text-white/80 bg-black/40 hover:bg-black/60 p-2 rounded-lg border border-white/10 hover:border-cyan-500/40 flex items-center justify-between transition cursor-pointer"
                >
                  <span>"Calculate 1250 / 25 + 30"</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                </button>
              </div>

              {/* Tool 2 */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/40 transition group backdrop-blur-md">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs mb-1">
                  <CloudSun className="w-4 h-4" />
                  <span>2. Weather (Open-Meteo)</span>
                </div>
                <p className="text-[11px] text-white/40 mb-2.5">
                  Live meteorological conditions for major cities worldwide.
                </p>
                <button
                  onClick={() => onSelectPrompt("What's the current weather in Mumbai?")}
                  className="w-full text-left text-xs font-mono text-white/80 bg-black/40 hover:bg-black/60 p-2 rounded-lg border border-white/10 hover:border-cyan-500/40 flex items-center justify-between transition cursor-pointer"
                >
                  <span className="truncate">"What's the weather in Mumbai?"</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                </button>
              </div>

              {/* Tool 3 */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/40 transition group backdrop-blur-md">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs mb-1">
                  <FileText className="w-4 h-4" />
                  <span>3. Word / Text Utility</span>
                </div>
                <p className="text-[11px] text-white/40 mb-2.5">
                  Local word count, text reversal, uppercase/lowercase transformations.
                </p>
                <button
                  onClick={() => onSelectPrompt('Reverse this text: AI agents can use tools')}
                  className="w-full text-left text-xs font-mono text-white/80 bg-black/40 hover:bg-black/60 p-2 rounded-lg border border-white/10 hover:border-cyan-500/40 flex items-center justify-between transition cursor-pointer"
                >
                  <span className="truncate">"Reverse this text: AI agents can use tools"</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                </button>
              </div>

              {/* Tool 4 */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/40 transition group backdrop-blur-md">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs mb-1">
                  <DollarSign className="w-4 h-4" />
                  <span>4. Currency (Frankfurter)</span>
                </div>
                <p className="text-[11px] text-white/40 mb-2.5">
                  Live international exchange rate calculations via Frankfurter API.
                </p>
                <button
                  onClick={() => onSelectPrompt('Convert 100 USD to INR')}
                  className="w-full text-left text-xs font-mono text-white/80 bg-black/40 hover:bg-black/60 p-2 rounded-lg border border-white/10 hover:border-cyan-500/40 flex items-center justify-between transition cursor-pointer"
                >
                  <span>"Convert 100 USD to INR"</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                </button>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-center gap-2 text-xs text-white/30 font-mono">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Optimized for Pleximus AI Hackathon Live Demo</span>
            </div>
          </div>
        </div>
      ) : (
        <div id="chat-messages-container" className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 relative z-10">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';

              if (isUser) {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] sm:max-w-[70%] bg-blue-600/20 border border-blue-500/30 px-4 py-3 rounded-2xl rounded-tr-none shadow-lg">
                      <p className="text-sm text-blue-50 leading-relaxed font-normal">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex justify-start items-start gap-3.5">
                  {/* AI Avatar */}
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                    <span className="text-cyan-400 text-[10px] font-bold">AI</span>
                  </div>

                  {/* Assistant response body */}
                  <div className="space-y-3 max-w-[88%] sm:max-w-[80%] min-w-0">
                    {/* Tool Execution Card (if tool was invoked) */}
                    {msg.toolExecution && (
                      <ToolCard execution={msg.toolExecution} />
                    )}

                    {/* Natural Language Reply */}
                    <div className="bg-white/5 border border-white/5 px-4 py-3 rounded-2xl rounded-tl-none shadow-xl backdrop-blur-md">
                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                        {msg.content}
                      </p>
                    </div>

                    {/* Agent Reasoning Pipeline */}
                    {msg.steps && msg.steps.length > 0 && (
                      <ExecutionSteps steps={msg.steps} />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Live Thinking Status Indicator */}
            {isProcessing && (
              <div className="flex justify-start items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center shrink-0 animate-pulse">
                  <span className="text-cyan-400 text-[10px] font-bold">AI</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none px-4 py-3 text-cyan-300 text-xs font-mono flex items-center gap-3 shadow-lg">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  <span>Agent is analyzing intent & executing tool parameters...</span>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>
        </div>
      )}
    </section>
  );
};
