import React, { useState } from 'react';
import { Bot, Layers, Wrench, Sparkles, Terminal, Calendar, User, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  onOpenArchitecture: () => void;
  onOpenInspector: () => void;
  onOpenBooking: () => void;
  onOpenAuth: () => void;
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
  isProcessing: boolean;
  activeToolName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenArchitecture,
  onOpenInspector,
  onOpenBooking,
  onOpenAuth,
  onToggleSidebar,
  isSidebarOpen,
  isProcessing,
  activeToolName,
}) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="flex items-center justify-between px-4 sm:px-8 py-3.5 border-b border-white/10 bg-white/5 backdrop-blur-md sticky top-0 z-30 transition-all">
      {/* Left: Branding */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            title={isSidebarOpen ? 'Hide reasoning sidebar' : 'Show reasoning sidebar'}
            className="md:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white transition"
          >
            <Terminal className="w-4 h-4 text-cyan-400" />
          </button>
        )}

        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)] shrink-0">
          <span className="text-white font-bold text-sm tracking-tighter">S</span>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white">
              SmartTool AI
            </h1>
            <span className="text-[9px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 hidden xs:inline-block">
              Agent
            </span>
          </div>
          <p className="text-[10px] text-cyan-400 uppercase tracking-widest font-medium">
            Autonomous Agent Controller
          </p>
        </div>
      </div>

      {/* Right: Status Indicators & Actions */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Agent Status Pill with glow */}
        <div
          id="status-indicator"
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-sm"
        >
          <div
            className={`w-2 h-2 rounded-full ${
              isProcessing
                ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-pulse'
                : 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
            }`}
          />
          <span className="text-xs font-medium text-emerald-400">
            {isProcessing ? 'Routing...' : 'Agent Online'}
          </span>
        </div>

        {/* Appointment Booking Trigger */}
        <button
          id="open-booking-btn"
          onClick={onOpenBooking}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 font-semibold text-xs transition cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.4)]"
          title="Book Consultation & View Bookings"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Book Appointment</span>
        </button>

        {/* Architecture Modal Trigger */}
        <button
          id="open-architecture-btn"
          onClick={onOpenArchitecture}
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-medium transition cursor-pointer"
          title="View Agent Architecture & Workflow"
        >
          <Layers className="w-3.5 h-3.5 text-cyan-400" />
          <span>Architecture</span>
        </button>

        {/* Tool Inspector Modal Trigger */}
        <button
          id="open-inspector-btn"
          onClick={onOpenInspector}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-300 hover:text-cyan-200 border border-white/10 text-xs font-medium transition cursor-pointer"
          title="Explore & Test Active Tools"
        >
          <Wrench className="w-3.5 h-3.5 text-cyan-400" />
          <span>Inspector</span>
        </button>

        {/* Auth / User Profile Button */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white transition cursor-pointer"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-[10px] font-bold">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <span className="hidden sm:inline text-xs font-medium max-w-[100px] truncate">
                {user.displayName || user.email?.split('@')[0]}
              </span>
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-[#08090f] border border-white/10 rounded-xl shadow-xl py-1 z-50 text-xs animate-in fade-in duration-150">
                <div className="px-3 py-2 border-b border-white/10">
                  <p className="font-semibold text-white truncate">{user.displayName || 'Authenticated User'}</p>
                  <p className="text-[10px] text-white/50 truncate font-mono">{user.email}</p>
                </div>
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    onOpenBooking();
                  }}
                  className="w-full text-left px-3 py-2 text-white/80 hover:bg-white/5 flex items-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  <span>My Appointments</span>
                </button>
                <button
                  onClick={async () => {
                    setShowUserMenu(false);
                    await logout();
                  }}
                  className="w-full text-left px-3 py-2 text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 text-xs font-medium transition cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-cyan-400" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
