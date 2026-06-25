import React, { useState } from "react";
import { AegisProvider, useAegis } from "./context/AegisContext";
import Home from "./components/Home";
import MyPlan from "./components/MyPlan";
import AICoach from "./components/AICoach";
import Settings from "./components/Settings";
import { 
  Shield, 
  Home as HomeIcon, 
  Calendar as CalendarIcon, 
  MessageSquare, 
  Settings as SettingsIcon,
  Sparkles,
  Info,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

function MainAppShell() {
  const [activeTab, setActiveTab] = useState("home");
  const { loading, error, plan, goals, user, isLocalMode } = useAegis();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030303] text-white flex flex-col items-center justify-center font-sans">
        <div className="space-y-4 text-center">
          <div className="relative flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border-2 border-blue-500/10 flex items-center justify-center text-blue-400">
              <Shield className="w-8 h-8 animate-pulse text-blue-500" />
            </div>
            {/* Pulsing ring */}
            <div className="absolute inset-0 rounded-full border border-blue-500/30 animate-ping opacity-70" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-display tracking-tight text-white">Aegis Core</h2>
            <p className="text-xs font-mono text-gray-500 mt-1 uppercase tracking-widest">Securing temporal parameters...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-gray-100 flex font-sans selection:bg-blue-500/30 relative overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Sidebar Navigation - Immersive Sidebar Layout for Desktop */}
      <nav className="w-24 border-r border-white/10 hidden md:flex flex-col items-center py-10 z-15 bg-black/40 backdrop-blur-xl shrink-0">
        <div className="w-12 h-12 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-xl mb-16 flex items-center justify-center shadow-lg shadow-blue-500/20 border border-white/10 cursor-pointer" onClick={() => setActiveTab("home")}>
          <Shield className="w-5 h-5 text-white" />
        </div>
        
        <div className="flex flex-col gap-10">
          <button 
            onClick={() => setActiveTab("home")}
            className={`transition-colors p-2 rounded-xl hover:bg-white/5 ${activeTab === "home" ? "text-blue-400" : "text-white/40 hover:text-white"}`}
            title="Home"
          >
            <HomeIcon className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => setActiveTab("plan")}
            className={`transition-colors p-2 rounded-xl hover:bg-white/5 relative ${activeTab === "plan" ? "text-blue-400" : "text-white/40 hover:text-white"}`}
            title="My Plan"
          >
            <CalendarIcon className="w-6 h-6" />
            {goals.length > 0 && !plan && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            )}
          </button>

          <button 
            onClick={() => setActiveTab("coach")}
            className={`transition-colors p-2 rounded-xl hover:bg-white/5 ${activeTab === "coach" ? "text-blue-400" : "text-white/40 hover:text-white"}`}
            title="AI Coach"
          >
            <MessageSquare className="w-6 h-6" />
          </button>

          <button 
            onClick={() => setActiveTab("settings")}
            className={`transition-colors p-2 rounded-xl hover:bg-white/5 ${activeTab === "settings" ? "text-blue-400" : "text-white/40 hover:text-white"}`}
            title="Settings"
          >
            <SettingsIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="mt-auto">
          <div className="w-10 h-10 rounded-full border border-white/20 bg-white/5 flex items-center justify-center" title={user?.email || "Anonymous Profile"}>
            <span className="text-xs font-bold opacity-60">
              {user?.email ? user.email.substring(0, 2).toUpperCase() : "AG"}
            </span>
          </div>
        </div>
      </nav>

      {/* Main Workspace Container */}
      <div className="flex-1 flex flex-col min-h-screen z-10 overflow-x-hidden">
        {/* Mobile Header Navigation - fallback for smaller screens */}
        <header className="md:hidden bg-black/60 backdrop-blur-md border-b border-white/5 py-4 px-6 flex items-center justify-between z-30 sticky top-0">
          <div className="flex items-center gap-2" onClick={() => setActiveTab("home")}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white">
              <Shield className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold font-display text-white tracking-tight">Aegis AI</span>
          </div>

          <nav className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab("home")}
              className={`p-2 rounded-lg ${activeTab === "home" ? "bg-white/10 text-white" : "text-gray-400"}`}
            >
              <HomeIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab("plan")}
              className={`p-2 rounded-lg relative ${activeTab === "plan" ? "bg-white/10 text-white" : "text-gray-400"}`}
            >
              <CalendarIcon className="w-4 h-4" />
              {goals.length > 0 && !plan && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-400" />}
            </button>
            <button
              onClick={() => setActiveTab("coach")}
              className={`p-2 rounded-lg ${activeTab === "coach" ? "bg-white/10 text-white" : "text-gray-400"}`}
            >
              <MessageSquare className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`p-2 rounded-lg ${activeTab === "settings" ? "bg-white/10 text-white" : "text-gray-400"}`}
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </nav>
        </header>

        {/* Global Banner and Main Content Workspace */}
        <main className="flex-grow p-6 md:p-12 flex flex-col max-w-7xl w-full mx-auto justify-between">
          <div>
            {/* Immersive Header Design */}
            <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-10 pb-6 border-b border-white/5">
              <div>
                <h2 className="text-white/50 text-xs tracking-[0.2em] uppercase font-semibold mb-1">
                  System Status: {isLocalMode ? <span className="text-blue-400 font-bold">Local Storage (AI Engine Online)</span> : <span className="text-emerald-400 font-bold">Cloud Sync Active</span>}
                </h2>
                <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white italic">
                  Aegis is monitoring your <span className="text-blue-400 font-normal not-italic font-display">deadlines</span>.
                </h1>
              </div>
              <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md self-start md:self-center">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-mono text-white/70">Gemini 3.5 Flash Active</span>
              </div>
            </header>

            {/* Global Error Notification */}
            {error && (
              <div className="mb-6 bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-2xl text-xs text-red-400 font-mono flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Main view injection */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                {activeTab === "home" && <Home setTab={setActiveTab} />}
                {activeTab === "plan" && <MyPlan setTab={setActiveTab} />}
                {activeTab === "coach" && <AICoach />}
                {activeTab === "settings" && <Settings />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer branding */}
          <footer className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row gap-4 justify-between items-center opacity-30 text-[10px] tracking-widest uppercase font-bold text-center sm:text-left">
            <div>Powered by Firebase & Google Cloud Platform</div>
            <div>Aegis AI v1.0 // Never Miss What Matters</div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AegisProvider>
      <MainAppShell />
    </AegisProvider>
  );
}
