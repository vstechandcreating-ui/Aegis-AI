import React, { useState } from "react";
import { useAegis } from "../context/AegisContext";
import { 
  Shield, 
  Database, 
  Cpu, 
  LogIn, 
  LogOut, 
  RefreshCw, 
  User, 
  Flame, 
  CheckCircle,
  HelpCircle,
  Code
} from "lucide-react";

export default function Settings() {
  const { 
    user, 
    signInWithGoogle, 
    logout, 
    resetAll, 
    goals, 
    plan 
  } = useAegis();

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setResetting(true);
    await resetAll();
    setConfirmReset(false);
    setResetting(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      {/* Settings Header */}
      <div className="border-b border-white/5 pb-6">
        <h1 className="text-2xl font-light tracking-tight text-white italic">
          System <span className="text-blue-400 font-normal not-italic font-display">Settings</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">Configure your temporal agent, connection settings, and view engine specs.</p>
      </div>

      {/* Auth Panel */}
      <div className="glass-card rounded-[30px] p-8 border-white/10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Identity & Access</h3>
            <p className="text-xs text-gray-400">Synchronize your goals across multiple browser nodes using Google Auth.</p>
          </div>
        </div>

        <div className="p-5 bg-white/[0.02] border border-white/5 rounded-[20px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-gray-500">CURRENT PRINCIPAL IDENTITY</p>
            {user?.isAnonymous ? (
              <div className="space-y-1">
                <p className="text-xs text-yellow-400 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                  Ephemeral Autonomous Node (Unlinked)
                </p>
                <p className="text-[10px] text-gray-500 font-mono">ID: {user?.uid.substring(0, 16)}...</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Authenticated User ({user?.email})
                </p>
                <p className="text-[10px] text-gray-500 font-mono">ID: {user?.uid.substring(0, 16)}...</p>
              </div>
            )}
          </div>

          <div>
            {user?.isAnonymous ? (
              <button
                onClick={signInWithGoogle}
                className="bg-white hover:bg-gray-200 text-black px-4 py-2.5 rounded-xl text-xs font-display font-semibold flex items-center gap-2 cursor-pointer transition"
              >
                <LogIn className="w-4 h-4" />
                <span>Link Google Account</span>
              </button>
            ) : (
              <button
                onClick={logout}
                className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-2.5 rounded-xl text-xs font-display font-semibold flex items-center gap-2 cursor-pointer transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Google Technology Stack Showcase (Feature requested by user) */}
      <div className="glass-card rounded-[30px] p-8 border-white/10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Google Cloud Core Stack</h3>
            <p className="text-xs text-gray-400">Underpinning Aegis AI with leading cloud orchestration and cognitive models.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-[20px] space-y-2">
            <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">COGNITIVE ENGINE</span>
            <h4 className="text-xs font-bold text-white">Gemini 2.5 Flash</h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Provides near-zero latency priority evaluation, temporal modeling, structured JSON scheduling, and responsive coach chat. Runs on Google AI Studio's server endpoints securely.
            </p>
          </div>

          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-[20px] space-y-2">
            <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">PERSISTENT CACHE</span>
            <h4 className="text-xs font-bold text-white">Cloud Firestore</h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Direct client-to-cloud reactive database. Saves every goal, planning model, and coach discussion securely. Restores your defense state on reload automatically.
            </p>
          </div>

          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-[20px] space-y-2">
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">AUTHENTICATION PROTOCOL</span>
            <h4 className="text-xs font-bold text-white">Firebase Auth (Google Identity)</h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Frictionless, cryptographic identity verification. Bootstraps session tokens anonymously on arrival and permits painless linking of full Google authentication profiles.
            </p>
          </div>

          <div className="p-5 bg-white/[0.02] border border-white/5 rounded-[20px] space-y-2">
            <span className="text-[10px] font-mono text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded">DEVELOPER FRAMEWORK</span>
            <h4 className="text-xs font-bold text-white">Google AI Studio Build</h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Fully optimized container deployment. Sandboxed reverse-proxy handling, dynamic credentials injection, and hot building, guaranteeing robust uptime and extreme reliability.
            </p>
          </div>
        </div>
      </div>

      {/* Database Operations / Reset */}
      <div className="glass-card rounded-[30px] p-8 border-white/10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Data Management</h3>
            <p className="text-xs text-gray-400">Wipe persistent records or flush cache databases safely.</p>
          </div>
        </div>

        <div className="p-5 bg-red-500/5 border border-red-500/10 rounded-[20px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-white">Factory Data Reset</h4>
            <p className="text-[11px] text-gray-400">This deletes all declared goals, flushes the AI defense plan, and wipes the Coach chat history in Firestore.</p>
          </div>

          <div>
            <button
              onClick={handleReset}
              disabled={resetting}
              className={`px-4 py-2.5 rounded-xl text-xs font-display font-semibold cursor-pointer transition ${
                confirmReset 
                  ? "bg-red-600 hover:bg-red-500 text-white animate-pulse" 
                  : "bg-white/5 hover:bg-white/10 text-red-400 border border-red-500/20"
              }`}
            >
              {resetting ? (
                <div className="flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Clearing Firestore...</span>
                </div>
              ) : confirmReset ? (
                "Click again to confirm delete"
              ) : (
                "Reset Database"
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Footer System Specs */}
      <div className="text-center font-mono text-[10px] text-gray-600 pt-4 flex items-center justify-center gap-2">
        <Shield className="w-3 h-3 text-blue-500/40" />
        <span>AEGIS SECURITY PARADIGM v1.4.2</span>
        <span>•</span>
        <span>ENCRYPTED SECURE TUNNEL</span>
      </div>
    </div>
  );
}
