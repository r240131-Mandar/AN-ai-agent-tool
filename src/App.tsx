import React, { useState, useMemo } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { InputArea } from './components/InputArea';
import { ArchitectureModal } from './components/ArchitectureModal';
import { ToolInspectorModal } from './components/ToolInspectorModal';
import { AuthModal } from './components/AuthModal';
import { BookingModal } from './components/BookingModal';
import { ChatMessage, AgentResponse, ExecutionStep, ToolType } from './types';

function MainApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isArchitectureOpen, setIsArchitectureOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Extract latest execution steps for the reasoning trace panel
  const latestSteps: ExecutionStep[] = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].steps && messages[i].steps!.length > 0) {
        return messages[i].steps!;
      }
    }
    return [];
  }, [messages]);

  // Extract latest active tool for the active tools highlight
  const activeTool: ToolType | undefined = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].toolExecution?.toolName) {
        return messages[i].toolExecution!.toolName;
      }
    }
    return undefined;
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isProcessing) return;

    // Check if the user is asking to book an appointment or check bookings in chat
    const lower = text.toLowerCase();
    if (
      (lower.includes('book') && (lower.includes('appointment') || lower.includes('session') || lower.includes('consultation'))) ||
      (lower.includes('schedule') && lower.includes('appointment'))
    ) {
      setIsBookingOpen(true);
    }

    const userMessageId = `user_${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsProcessing(true);

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text.trim() }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data: AgentResponse = await response.json();

      const assistantMessage: ChatMessage = {
        id: `agent_${Date.now()}`,
        role: 'assistant',
        content: data.reply || (data.success ? 'Request processed.' : 'Unable to complete request.'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        toolExecution: data.toolExecution,
        steps: data.steps,
        isError: !data.success,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: unknown) {
      console.error('Failed to communicate with AI Agent:', err);
      const errMsg = err instanceof Error ? err.message : 'Unknown communication error';

      const errorMessage: ChatMessage = {
        id: `agent_err_${Date.now()}`,
        role: 'assistant',
        content: `I encountered a communication issue while reaching the agent service: ${errMsg}. Please ensure the server is running.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#05060a] text-slate-200 antialiased overflow-hidden font-sans">
      {/* Header */}
      <Header
        onOpenArchitecture={() => setIsArchitectureOpen(true)}
        onOpenInspector={() => setIsInspectorOpen(true)}
        onOpenBooking={() => setIsBookingOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        isSidebarOpen={isSidebarOpen}
        isProcessing={isProcessing}
        activeToolName={activeTool}
      />

      {/* Main Workspace with Reasoning Sidebar + Chat Engine */}
      <main className="flex flex-1 overflow-hidden relative">
        {/* Left: Real-Time Reasoning Trace & Active Tools Panel */}
        <Sidebar
          steps={latestSteps}
          activeTool={activeTool}
          onSelectPrompt={handleSendMessage}
          onOpenBooking={() => setIsBookingOpen(true)}
          isOpen={isSidebarOpen}
        />

        {/* Right: Main Conversation and Floating Input Glass Panel */}
        <section className="flex-1 flex flex-col min-w-0 bg-[#08090f] relative overflow-hidden">
          <ChatArea
            messages={messages}
            isProcessing={isProcessing}
            onSelectPrompt={handleSendMessage}
          />

          <InputArea
            onSendMessage={handleSendMessage}
            onClearChat={handleClearChat}
            isProcessing={isProcessing}
            hasMessages={messages.length > 0}
          />
        </section>
      </main>

      {/* Modals */}
      <ArchitectureModal
        isOpen={isArchitectureOpen}
        onClose={() => setIsArchitectureOpen(false)}
      />

      <ToolInspectorModal
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => setIsAuthOpen(false)}
      />

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
