import React, { useState, useRef, useEffect } from 'react';
import { Send, Trash2, ArrowRight } from 'lucide-react';

interface InputAreaProps {
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  isProcessing: boolean;
  hasMessages: boolean;
}

export const DEMO_PRESETS = [
  { label: 'Calculate 1250 / 25 + 30', prompt: 'Calculate 1250 / 25 + 30' },
  { label: 'Weather in Mumbai', prompt: "What's the current weather in Mumbai?" },
  { label: 'Reverse: AI agents can use tools', prompt: 'Reverse this text: AI agents can use tools' },
  { label: 'Convert 100 USD to INR', prompt: 'Convert 100 USD to INR' },
  { label: 'Weather in Atlantis', prompt: "What's the weather in Atlantis?" },
];

export const InputArea: React.FC<InputAreaProps> = ({
  onSendMessage,
  onClearChat,
  isProcessing,
  hasMessages,
}) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    onSendMessage(input);
    setInput('');
  };

  const handleSelectPreset = (prompt: string) => {
    if (isProcessing) return;
    onSendMessage(prompt);
  };

  return (
    <div className="p-4 sm:p-8 pt-0 bg-transparent relative z-20">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-2 flex flex-col gap-2.5 shadow-2xl backdrop-blur-xl">
          {/* Main Input Line */}
          <form onSubmit={handleSubmit} className="flex items-center px-3 py-1 gap-3">
            <input
              ref={inputRef}
              id="chat-user-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the agent to perform a task (e.g. 'Convert 100 USD to INR')..."
              disabled={isProcessing}
              className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-white/20 text-white selection:bg-cyan-500 selection:text-black py-1"
            />

            <div className="flex items-center gap-2 shrink-0">
              {hasMessages && (
                <button
                  id="clear-chat-btn"
                  type="button"
                  onClick={onClearChat}
                  disabled={isProcessing}
                  title="Clear conversation"
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <button
                id="send-message-btn"
                type="submit"
                disabled={!input.trim() || isProcessing}
                className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-white/10 disabled:text-white/20 text-black p-2.5 rounded-xl flex items-center justify-center transition-all shadow-[0_0_15px_rgba(6,182,212,0.35)] cursor-pointer disabled:cursor-not-allowed"
                title="Send query"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Quick Tasks Pills Row */}
          <div className="flex items-center gap-2 px-2 pb-1 overflow-x-auto no-scrollbar">
            <span className="text-[10px] text-white/30 font-bold uppercase tracking-tight px-1 shrink-0">
              Quick Tasks:
            </span>

            <div className="flex items-center gap-1.5 flex-nowrap">
              {DEMO_PRESETS.map((preset) => (
                <button
                  key={preset.prompt}
                  type="button"
                  onClick={() => handleSelectPreset(preset.prompt)}
                  disabled={isProcessing}
                  className="text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-3 py-1 text-white/60 hover:text-white transition-all whitespace-nowrap cursor-pointer disabled:opacity-40"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
