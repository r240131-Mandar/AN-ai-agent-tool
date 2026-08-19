import React, { useState } from 'react';
import {
  Calculator,
  CloudSun,
  FileText,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { ToolCallExecution } from '../types';

interface ToolCardProps {
  execution: ToolCallExecution;
}

export const ToolCard: React.FC<ToolCardProps> = ({ execution }) => {
  const [copied, setCopied] = useState(false);
  const { toolName, toolLabel, arguments: args, result, durationMs } = execution;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getToolSource = () => {
    switch (toolName) {
      case 'weather':
        return 'api.open-meteo.com';
      case 'currency_convert':
        return 'api.frankfurter.dev';
      case 'calculator':
        return 'local.ast_engine';
      case 'text_utility':
        return 'local.text_processor';
      default:
        return 'internal.tool';
    }
  };

  return (
    <div
      id={`tool-card-${toolName}`}
      className="my-3 bg-white/5 border border-white/10 rounded-xl overflow-hidden shadow-2xl backdrop-blur-md transition hover:border-cyan-500/30"
    >
      {/* Immersive Header Bar */}
      <div className="bg-white/5 border-b border-white/10 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">
            Tool Output: {toolLabel}
          </span>
          <span className="text-[9px] text-white/30 font-mono hidden sm:inline">
            ({durationMs}ms)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[9px] text-white/40 font-mono">
            {getToolSource()}
          </span>
          {result.success ? (
            <span className="flex items-center gap-1 text-emerald-400 text-[10px] font-medium">
              <CheckCircle2 className="w-3 h-3" />
              Success
            </span>
          ) : (
            <span className="flex items-center gap-1 text-rose-400 text-[10px] font-medium">
              <AlertTriangle className="w-3 h-3" />
              Error
            </span>
          )}
        </div>
      </div>

      {/* Body Content per Tool */}
      <div className="p-4 sm:p-5">
        {/* WEATHER TOOL */}
        {toolName === 'weather' && (
          <div>
            {result.success ? (
              <div className="flex items-center gap-6 sm:gap-8 flex-wrap">
                <div className="flex flex-col">
                  <span className="text-3xl font-light text-white tracking-tight">
                    {result.temperature}°C
                  </span>
                  <span className="text-xs text-white/40 mt-0.5">
                    {result.city} ({result.weather_condition})
                  </span>
                </div>

                <div className="h-10 w-px bg-white/10 hidden xs:block" />

                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[10px]">
                  <span className="text-white/30">Wind Speed</span>
                  <span className="text-white/80 font-mono">{result.wind_speed} km/h</span>

                  <span className="text-white/30">Weather Code</span>
                  <span className="text-white/80 font-mono">WMO {result.weather_code}</span>

                  <span className="text-white/30">Coordinates</span>
                  <span className="text-white/80 font-mono">
                    {result.latitude?.toFixed(2)}°, {result.longitude?.toFixed(2)}°
                  </span>

                  <span className="text-white/30">Observation</span>
                  <span className="text-white/80 font-mono truncate">{result.time}</span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                <div className="font-semibold text-rose-200">{result.error}</div>
                <div className="mt-0.5 text-rose-300/90">{result.message}</div>
              </div>
            )}
          </div>
        )}

        {/* CALCULATOR TOOL */}
        {toolName === 'calculator' && (
          <div>
            {result.success ? (
              <div className="flex items-center gap-6 sm:gap-8 flex-wrap">
                <div className="flex flex-col">
                  <span className="text-3xl font-light text-cyan-300 font-mono tracking-tight">
                    {String(result.result)}
                  </span>
                  <span className="text-xs text-white/40 mt-0.5">
                    Evaluated Result
                  </span>
                </div>

                <div className="h-10 w-px bg-white/10 hidden xs:block" />

                <div className="flex flex-col text-[10px]">
                  <span className="text-white/30">Expression Evaluated</span>
                  <span className="text-white/90 font-mono text-xs mt-0.5 font-medium">
                    {String(result.expression || args.expression)}
                  </span>
                  <span className="text-white/30 mt-1">Safe AST recursive-descent evaluation</span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                <p className="font-medium">{result.error}</p>
              </div>
            )}
          </div>
        )}

        {/* TEXT UTILITY TOOL */}
        {toolName === 'text_utility' && (
          <div>
            {result.success ? (
              <div className="space-y-3">
                <div className="flex items-center gap-6 flex-wrap">
                  <div className="flex flex-col">
                    <span className="text-2xl sm:text-3xl font-light text-white font-mono tracking-tight break-all">
                      {String(result.result)}
                    </span>
                    <span className="text-xs text-white/40 mt-0.5 uppercase tracking-wider font-mono text-[10px]">
                      Operation: <span className="text-cyan-400 font-semibold">{String(result.operation)}</span>
                    </span>
                  </div>
                </div>

                {result.details && (
                  <div className="pt-2 border-t border-white/10 flex items-center gap-4 text-[10px] text-white/40 font-mono">
                    {result.details.words !== undefined && <span>Words: <strong className="text-white/80">{result.details.words}</strong></span>}
                    {result.details.characters !== undefined && <span>Characters: <strong className="text-white/80">{result.details.characters}</strong></span>}
                    {result.details.sentences !== undefined && <span>Sentences: <strong className="text-white/80">{result.details.sentences}</strong></span>}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                <p className="font-medium">{result.error}</p>
              </div>
            )}
          </div>
        )}

        {/* CURRENCY CONVERTER TOOL */}
        {toolName === 'currency_convert' && (
          <div>
            {result.success ? (
              <div className="flex items-center gap-6 sm:gap-8 flex-wrap">
                <div className="flex flex-col">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-light text-cyan-300 font-mono tracking-tight">
                      {result.converted_amount}
                    </span>
                    <span className="text-sm font-semibold text-white/70">
                      {result.to}
                    </span>
                  </div>
                  <span className="text-xs text-white/40 mt-0.5">
                    From {result.amount} {result.from}
                  </span>
                </div>

                <div className="h-10 w-px bg-white/10 hidden xs:block" />

                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[10px]">
                  <span className="text-white/30">Exchange Rate</span>
                  <span className="text-white/80 font-mono">1 {result.from} = {result.rate} {result.to}</span>

                  <span className="text-white/30">Rate Date</span>
                  <span className="text-white/80 font-mono">{result.date || 'Latest'}</span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                <div className="font-semibold text-rose-200">{result.error}</div>
                <div className="mt-0.5 text-rose-300/90">{result.message}</div>
              </div>
            )}
          </div>
        )}

        {/* Footer info & copy */}
        <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/10 text-[10px] text-white/30">
          <span className="font-mono truncate max-w-[70%]">
            Args: {JSON.stringify(args)}
          </span>
          <button
            onClick={() => handleCopy(JSON.stringify(result, null, 2))}
            className="flex items-center gap-1 text-white/50 hover:text-cyan-300 transition cursor-pointer shrink-0"
            title="Copy structured JSON"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400 font-medium">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>JSON</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
