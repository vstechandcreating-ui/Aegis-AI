import React, { useState, useRef, useEffect } from "react";
import { useAegis } from "../context/AegisContext";
import { Send, Sparkles, User, Shield, HelpCircle, ArrowDown } from "lucide-react";
import Markdown from "react-markdown";

export default function AICoach() {
  const { 
    chatMessages, 
    sendCoachMessage, 
    isCoachTyping, 
    goals, 
    plan 
  } = useAegis();

  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Suggested quick prompts
  const suggestions = [
    "What should I do today?",
    "Am I falling behind?",
    "Can I finish my projects?",
    "What should I prioritize?"
  ];

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    setInput("");
    await sendCoachMessage(text);
  };

  // Scroll to bottom when messages are appended
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isCoachTyping]);

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-180px)] flex flex-col justify-between pb-4">
      {/* Head Panel */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h1 className="text-xl font-bold font-display text-white flex items-center gap-2">
            Aegis AI Coach <Shield className="w-4 h-4 text-blue-400" />
          </h1>
          <p className="text-xs text-gray-400">
            Strategic chief of staff. Fully attuned to your {goals.length} declared milestones and active defense timeline.
          </p>
        </div>
        <div className="text-[10px] font-mono bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-1 rounded">
          Active Engine: Gemini 2.5 Flash
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto my-4 pr-1 space-y-4 custom-scrollbar">
        {chatMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4 p-6">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-base font-bold text-white">Initiate Dialogue</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Ask about workload pressure, request concrete prioritization advice, or ask if your current velocity is enough to clear your nearest deadlines.
            </p>
            <div className="grid grid-cols-2 gap-2.5 w-full pt-4">
              {suggestions.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="p-4 text-left bg-white/[0.02] border border-white/5 rounded-[20px] hover:bg-white/[0.05] hover:border-blue-500/30 transition text-xs text-gray-300 font-medium cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* System welcome greeting in chat */}
            <div className="flex gap-3 max-w-3xl">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 text-blue-400" />
              </div>
              <div className="bg-white/[0.03] border border-white/10 rounded-[20px] p-5 text-xs text-gray-300 leading-relaxed">
                Greetings. I have analyzed your tactical timeline. Ask me anything about your current workload or let's optimize your schedules dynamically.
              </div>
            </div>

            {chatMessages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.role === 'user' 
                    ? 'bg-purple-500/10 border border-purple-500/20 text-purple-400' 
                    : 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`rounded-[20px] p-5 text-xs leading-relaxed max-w-[85%] sm:max-w-xl ${
                  msg.role === 'user' 
                    ? 'bg-purple-950/20 border border-purple-500/20 text-gray-200' 
                    : 'bg-white/[0.03] border border-white/10 text-gray-300'
                }`}>
                  {msg.role === 'assistant' ? (
                    <div className="markdown-body space-y-2">
                      <Markdown>{msg.content}</Markdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}

            {isCoachTyping && (
              <div className="flex gap-3 max-w-3xl">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4 text-blue-400" />
                </div>
                <div className="bg-white/5 border border-white/5 rounded-2xl px-4 py-3 text-xs text-gray-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="font-mono text-[10px] ml-1 text-gray-500">Aegis is formulating defense...</span>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested chips above input */}
      {chatMessages.length > 0 && !isCoachTyping && (
        <div className="flex flex-wrap gap-2 py-2">
          {suggestions.slice(0, 3).map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="text-[11px] bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-blue-500/30 text-gray-400 hover:text-white px-3.5 py-1.5 rounded-full transition cursor-pointer font-mono"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
        className="relative flex items-center"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isCoachTyping}
          placeholder="Ask Aegis to analyze overload, plan shifts, or outline defense actions..."
          className="w-full bg-white/5 border border-white/10 rounded-2xl pl-5 pr-14 py-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isCoachTyping}
          className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition disabled:opacity-50 disabled:bg-transparent disabled:text-gray-600 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
