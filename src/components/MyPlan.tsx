import React from "react";
import { useAegis } from "../context/AegisContext";
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle, 
  Calendar, 
  Flame, 
  Activity, 
  PlayCircle,
  HelpCircle,
  ChevronRight,
  TrendingDown,
  Clock,
  Sparkles,
  Zap,
  Info
} from "lucide-react";
import { motion } from "motion/react";

export default function MyPlan({ setTab }: { setTab: (tab: string) => void }) {
  const { 
    goals, 
    plan, 
    simulateWeek, 
    isSimulating, 
    simulation, 
    clearSimulation,
    toggleGoalCompleted,
    isGeneratingPlan
  } = useAegis();

  if (!plan) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-400">
          <Activity className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold font-display text-white">No Defense Plan Compiled</h2>
        <p className="text-gray-400 text-sm max-w-md mx-auto">
          We need to compile your declared deadlines and calculate risk coefficients before formulating your tactical defense plan.
        </p>
        <button
          onClick={() => setTab("home")}
          className="bg-blue-600 hover:bg-blue-500 text-white font-display px-6 py-3 rounded-xl text-sm transition font-semibold cursor-pointer"
        >
          Initialize Goals & Generate Plan
        </button>
      </div>
    );
  }

  // Group scheduled blocks by day for a beautiful timeline
  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
  
  // Find which days actually have scheduled blocks
  const scheduledDays = daysOfWeek.filter(day => 
    plan.tasks.some(task => 
      task.scheduledBlocks?.some(block => block.day === day)
    )
  );

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-2xl font-light tracking-tight text-white italic">
            Tactical <span className="text-blue-400 font-normal not-italic font-display">Defense Plan</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Reconstructed on {new Date(plan.createdAt).toLocaleDateString()} at {new Date(plan.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.
          </p>
          {plan.statusMessage && (
            <div className="text-xs font-mono text-yellow-400/90 mt-2 flex items-center gap-1.5 bg-yellow-400/5 px-2.5 py-1 rounded-md border border-yellow-400/10 w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
              {plan.statusMessage}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs font-mono bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-gray-400 font-medium">Autonomous Sync Enabled</span>
        </div>
      </div>

      {/* Grid: 1. Burnout Analyzer, 2. Simulation Trigger */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Feature 8: Burnout Analyzer Card */}
        <div className="md:col-span-7 glass-card rounded-[30px] p-8 border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-purple-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Flame className="w-3.5 h-3.5" /> Core Burnout Engine
              </p>
              <h3 className="text-2xl font-light tracking-tight text-white mt-2 italic">
                {plan.burnoutAnalysis.riskLevel}
              </h3>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
              plan.burnoutAnalysis.score > 70 
                ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                : plan.burnoutAnalysis.score > 40 
                  ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' 
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
            }`}>
              Fatigue Coefficient: {plan.burnoutAnalysis.score}%
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {/* Recommendations */}
            <div>
              <p className="text-xs font-mono text-gray-400 mb-2 uppercase tracking-wider">AI RE-ALIGNMENT RECOMMENDATIONS</p>
              <ul className="space-y-2">
                {plan.burnoutAnalysis.recommendations.map((rec, idx) => (
                  <li key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                    <span className="text-purple-400 font-bold mt-0.5">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Warning Factors */}
            <div>
              <p className="text-xs font-mono text-gray-400 mb-2 uppercase tracking-wider">DETECTED PRESSURE FACTORS</p>
              <div className="flex flex-wrap gap-2">
                {plan.burnoutAnalysis.reasons.map((r, idx) => (
                  <span key={idx} className="text-[11px] bg-white/5 border border-white/5 text-gray-400 px-2.5 py-1 rounded-md">
                    ⚠️ {r}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Feature 7: Predictive Simulation Card */}
        <div className="md:col-span-5 glass-card rounded-[30px] p-8 border-white/10 flex flex-col justify-between">
          <div className="space-y-3">
            <p className="text-xs font-mono text-blue-400 flex items-center gap-1.5 uppercase tracking-wider">
              <Activity className="w-3.5 h-3.5 animate-pulse" /> Future Risk Simulation
            </p>
            <h3 className="text-xl font-light tracking-tight text-white leading-snug">
              Predictive Modeling Engine
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Trigger a Monte Carlo-style schedule simulation. Detect potential deadline collision courses, fatigue overloads, or calendar failure states before they manifest.
            </p>
          </div>

          <div className="pt-6">
            {!simulation ? (
              <button
                onClick={simulateWeek}
                disabled={isSimulating}
                className="w-full bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 py-3.5 rounded-xl font-display font-medium text-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSimulating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing temporal friction...</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    <span>Simulate My Week</span>
                  </>
                )}
              </button>
            ) : (
              <div className="bg-blue-500/5 border border-blue-500/20 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-blue-400 font-bold">SIMULATION COMPLETE</span>
                  <button 
                    onClick={clearSimulation}
                    className="text-[10px] font-mono text-gray-500 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <p className="text-xs text-gray-200 italic leading-relaxed">
                  "{simulation.simulationSummary}"
                </p>
                {simulation.missedTasks?.length > 0 && (
                  <div className="text-[10px] space-y-1 bg-black/40 p-2.5 rounded border border-white/5">
                    <p className="font-mono text-red-400 uppercase tracking-wider font-bold">COLLISION RISK WARNING</p>
                    {simulation.missedTasks.slice(0, 2).map((mt, i) => (
                      <p key={i} className="text-gray-300">
                        • <strong className="text-white">{mt.taskTitle}</strong>: {mt.reason}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feature 3: Deadline Risk Engine (Priority / Risk Levels List) */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium font-display text-white">Target Coefficients & Integrity Scores</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plan.tasks.map((task) => {
            const isCompleted = goals.find(g => g.id === task.id)?.completed || false;
            
            return (
              <div 
                key={task.id} 
                className={`p-6 rounded-[30px] glass-card transition-all flex flex-col justify-between ${
                  isCompleted ? "opacity-50" : ""
                }`}
              >
                <div className="space-y-4">
                  {/* Task Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                        task.priority === "High" 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/10' 
                          : 'bg-blue-500/10 text-blue-400 border border-blue-500/10'
                      }`}>
                        Priority: {task.priority}
                      </span>
                      <h4 className={`text-base font-semibold text-white mt-3 leading-snug ${isCompleted ? 'line-through' : ''}`}>
                        {task.title}
                      </h4>
                    </div>
                    
                    {/* Risk Badge */}
                    <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                      task.riskLevel === "Critical" 
                        ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                        : task.riskLevel === "At Risk" 
                          ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" 
                          : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        task.riskLevel === "Critical" ? "bg-red-400" : task.riskLevel === "At Risk" ? "bg-yellow-400" : "bg-emerald-400"
                      }`} />
                      {task.riskLevel}
                    </span>
                  </div>

                  {/* Core Metric & Justification */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                      <span>COMPLETION PROBABILITY:</span>
                      <span className={`font-bold text-lg ${
                        task.probability > 75 ? 'text-emerald-400' : task.probability > 45 ? 'text-yellow-400' : 'text-red-400'
                      }`}>{task.probability}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          task.probability > 75 ? 'bg-emerald-400' : task.probability > 45 ? 'bg-yellow-400' : 'bg-red-400'
                        }`} 
                        style={{ width: `${task.probability}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      <strong>Risk Factor:</strong> {task.reason}
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/5 mt-5 pt-4 flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-500">Allocation: {task.timeAllocation}</span>
                  <button 
                    onClick={() => toggleGoalCompleted(task.id)}
                    className="text-blue-400 hover:text-blue-300 transition font-medium cursor-pointer"
                  >
                    {isCompleted ? "Mark Incomplete" : "Mark Accomplished"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature 6: Focus Sessions & Daily Work Blocks */}
      {plan.focusSessions && plan.focusSessions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium font-display text-white">Daily Focus Sessions</h3>
            <span className="text-xs font-mono text-gray-500">Actionable defense intervals</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {plan.focusSessions.map((fs) => (
              <div key={fs.id} className="p-5 rounded-[20px] border border-white/5 bg-white/[0.02] flex items-start gap-3.5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-blue-400 font-bold bg-blue-500/10 px-2 py-0.5 rounded-md">{fs.timeSlot}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">{fs.title}</h4>
                  <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed"><strong>Tactical Step:</strong> {fs.goal}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feature 2: Clean Timeline (Timeline view of daily allocation blocks) */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium font-display text-white">Interactive Defense Timeline</h3>
        
        {scheduledDays.length === 0 ? (
          <div className="p-8 border border-dashed border-white/10 rounded-[20px] text-center text-gray-500 text-sm">
            Temporal distribution model complete, no scheduled days returned.
          </div>
        ) : (
          <div className="space-y-8">
            {scheduledDays.map((day) => (
              <div key={day} className="relative pl-8 border-l border-white/10 space-y-4">
                {/* Node indicator */}
                <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <div className="w-1 h-1 rounded-full bg-white" />
                </div>

                <div className="flex items-baseline gap-2">
                  <h4 className="text-sm font-semibold font-display text-blue-400 uppercase tracking-widest">{day}</h4>
                  <span className="text-xs text-gray-500 font-mono">Tactical Allocation</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-2">
                  {plan.tasks.map(task => 
                    task.scheduledBlocks?.filter(block => block.day === day).map((block, bIdx) => (
                      <div 
                        key={`${task.id}-${day}-${bIdx}`}
                        className="bg-white/[0.02] border border-white/5 rounded-[20px] p-5 flex items-start gap-4 hover:border-white/20 transition-all duration-300"
                      >
                        <div className="text-purple-400 mt-1">
                          <Zap className="w-4 h-4" />
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono text-purple-400 font-semibold bg-purple-500/10 px-2.5 py-0.5 rounded-md">
                            {block.timeSlot}
                          </span>
                          <h5 className="text-xs font-bold text-white mt-2">{task.title}</h5>
                          <p className="text-[11px] text-gray-400 leading-relaxed">
                            {block.actionableStep}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Simple Helper spinner component
function RefreshCw(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}
