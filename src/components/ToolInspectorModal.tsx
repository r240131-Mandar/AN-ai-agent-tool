import React, { useState } from 'react';
import {
  X,
  Wrench,
  Calculator,
  CloudSun,
  FileText,
  DollarSign,
  Play,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { ToolType } from '../types';

interface ToolInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ToolInspectorModal: React.FC<ToolInspectorModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<ToolType>('calculator');
  const [calcInput, setCalcInput] = useState('(45 + 55) * 3');
  const [weatherCity, setWeatherCity] = useState('Mumbai');
  const [textOp, setTextOp] = useState('reverse');
  const [textInput, setTextInput] = useState('Artificial Intelligence');
  const [currAmount, setCurrAmount] = useState('100');
  const [currFrom, setCurrFrom] = useState('USD');
  const [currTo, setCurrTo] = useState('INR');

  const [isLoading, setIsLoading] = useState(false);
  const [output, setOutput] = useState<any>(null);

  if (!isOpen) return null;

  const handleTestTool = async () => {
    setIsLoading(true);
    setOutput(null);

    try {
      let endpoint = '';
      let body: any = {};

      if (activeTab === 'calculator') {
        endpoint = '/api/tools/calculator';
        body = { expression: calcInput };
      } else if (activeTab === 'weather') {
        endpoint = '/api/tools/weather';
        body = { city: weatherCity };
      } else if (activeTab === 'text_utility') {
        endpoint = '/api/tools/text-utility';
        body = { operation: textOp, text: textInput };
      } else if (activeTab === 'currency_convert') {
        endpoint = '/api/tools/currency';
        body = { amount: parseFloat(currAmount), from: currFrom, to: currTo };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      setOutput(data);
    } catch (err: any) {
      setOutput({ success: false, error: err.message || 'Failed to call tool endpoint' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-[#08090f] border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">Direct Tool Inspector</h3>
              <p className="text-[11px] text-cyan-400 uppercase tracking-widest font-medium">Test & verify tool endpoints directly</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center border-b border-white/10 bg-black/30 px-6 gap-2 overflow-x-auto">
          <button
            onClick={() => { setActiveTab('calculator'); setOutput(null); }}
            className={`flex items-center gap-2 px-3.5 py-3 border-b-2 font-medium text-xs transition cursor-pointer ${
              activeTab === 'calculator'
                ? 'border-cyan-400 text-cyan-300 font-semibold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Calculator</span>
          </button>
          <button
            onClick={() => { setActiveTab('weather'); setOutput(null); }}
            className={`flex items-center gap-2 px-3.5 py-3 border-b-2 font-medium text-xs transition cursor-pointer ${
              activeTab === 'weather'
                ? 'border-cyan-400 text-cyan-300 font-semibold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <CloudSun className="w-3.5 h-3.5" />
            <span>Weather (Open-Meteo)</span>
          </button>
          <button
            onClick={() => { setActiveTab('text_utility'); setOutput(null); }}
            className={`flex items-center gap-2 px-3.5 py-3 border-b-2 font-medium text-xs transition cursor-pointer ${
              activeTab === 'text_utility'
                ? 'border-cyan-400 text-cyan-300 font-semibold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Text Utility</span>
          </button>
          <button
            onClick={() => { setActiveTab('currency_convert'); setOutput(null); }}
            className={`flex items-center gap-2 px-3.5 py-3 border-b-2 font-medium text-xs transition cursor-pointer ${
              activeTab === 'currency_convert'
                ? 'border-cyan-400 text-cyan-300 font-semibold'
                : 'border-transparent text-white/50 hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Currency (Frankfurter)</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Controls per tool */}
          {activeTab === 'calculator' && (
            <div className="space-y-3">
              <label className="block text-white/80 font-medium">Mathematical Expression</label>
              <input
                type="text"
                value={calcInput}
                onChange={(e) => setCalcInput(e.target.value)}
                placeholder="e.g. 1250 / 25 + 30 or 15% of 2400"
                className="w-full bg-black/50 border border-white/10 text-white px-3.5 py-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
              />
              <div className="flex gap-2 flex-wrap">
                {['1250 / 25 + 30', '15% of 2400', '(45 + 55) * 3', 'sqrt(144) + 2^4'].map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setCalcInput(ex)}
                    className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-mono text-white/70 hover:text-white border border-white/10 transition cursor-pointer"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'weather' && (
            <div className="space-y-3">
              <label className="block text-white/80 font-medium">City Name</label>
              <input
                type="text"
                value={weatherCity}
                onChange={(e) => setWeatherCity(e.target.value)}
                placeholder="e.g. Mumbai, Delhi, Pune, London"
                className="w-full bg-black/50 border border-white/10 text-white px-3.5 py-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
              />
              <div className="flex gap-2 flex-wrap">
                {['Mumbai', 'Delhi', 'Pune', 'London', 'Tokyo', 'Atlantis'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setWeatherCity(c)}
                    className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-mono text-white/70 hover:text-white border border-white/10 transition cursor-pointer"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'text_utility' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/80 font-medium mb-1">Operation</label>
                  <select
                    value={textOp}
                    onChange={(e) => setTextOp(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 text-white px-3 py-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  >
                    <option value="word_count" className="bg-[#08090f]">word_count</option>
                    <option value="character_count" className="bg-[#08090f]">character_count</option>
                    <option value="reverse" className="bg-[#08090f]">reverse</option>
                    <option value="uppercase" className="bg-[#08090f]">uppercase</option>
                    <option value="lowercase" className="bg-[#08090f]">lowercase</option>
                    <option value="sentence_count" className="bg-[#08090f]">sentence_count</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white/80 font-medium mb-1">Input Text</label>
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Enter text to analyze"
                    className="w-full bg-black/50 border border-white/10 text-white px-3 py-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'currency_convert' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-white/80 font-medium mb-1">Amount</label>
                  <input
                    type="number"
                    value={currAmount}
                    onChange={(e) => setCurrAmount(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 text-white px-3 py-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-white/80 font-medium mb-1">From Currency</label>
                  <input
                    type="text"
                    value={currFrom}
                    onChange={(e) => setCurrFrom(e.target.value)}
                    placeholder="USD"
                    className="w-full bg-black/50 border border-white/10 text-white px-3 py-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none uppercase"
                  />
                </div>
                <div>
                  <label className="block text-white/80 font-medium mb-1">To Currency</label>
                  <input
                    type="text"
                    value={currTo}
                    onChange={(e) => setCurrTo(e.target.value)}
                    placeholder="INR"
                    className="w-full bg-black/50 border border-white/10 text-white px-3 py-2.5 rounded-xl font-mono text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none uppercase"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Test Button */}
          <button
            onClick={handleTestTool}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-white/10 text-black font-semibold transition cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)]"
          >
            {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>Execute Tool Directly</span>
          </button>

          {/* Output Display */}
          {output && (
            <div className="mt-4 p-4 rounded-xl bg-black/50 border border-white/10 font-mono text-xs">
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/10">
                <span className="text-white/40 font-semibold uppercase tracking-wider text-[10px]">
                  Tool Execution Response
                </span>
                {output.success ? (
                  <span className="text-emerald-400 flex items-center gap-1 font-semibold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Success
                  </span>
                ) : (
                  <span className="text-rose-400 flex items-center gap-1 font-semibold text-[11px]">
                    <AlertTriangle className="w-3.5 h-3.5" /> Error
                  </span>
                )}
              </div>
              <pre className="text-cyan-200 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(output, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
