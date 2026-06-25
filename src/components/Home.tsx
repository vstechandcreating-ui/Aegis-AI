import React, { useState } from "react";
import { useAegis } from "../context/AegisContext";
import { GoalType } from "../types";
import { 
  Plus, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Zap, 
  TrendingUp, 
  ChevronRight,
  Sparkles,
  RefreshCw,
  Trash2
} from "lucide-react";
import { motion } from "motion/react";

export default function Home({ setTab }: { setTab: (tab: string) => void }) {
  const { 
    goals, 
    plan, 
    addGoal, 
    deleteGoal, 
    toggleGoalCompleted, 
    generateDefensePlan, 
    isGeneratingPlan, 
    user 
  } = useAegis();

  // Form states
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [type, setType] = useState<GoalType>("Assignment");
  const [details, setDetails] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  // Quick seed data helper for user demo convenience
  const handleSeedSamples = async () => {
    const samples = [
      { title: "Hackathon Project Submission", deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: "Project" as GoalType, details: "Final AI Studio demo due" },
      { title: "Technical Coding Interview", deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: "Interview" as GoalType, details: "Focus on Graph Algorithms and DP" },
      { title: "Calculus Assignment 4", deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: "Assignment" as GoalType, details: "Surface integrals and vector fields" },
    ];
    for (const s of samples) {
      await addGoal(s.title, s.deadline, s.type, s.details);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !deadline) return;
    await addGoal(title, deadline, type, details);
    setTitle("");
    setDeadline("");
    setDetails("");
    setIsAdding(false);
  };

  // Compute stats
  const incompleteGoals = goals.filter(g => !g.completed);
  const nextDeadline = incompleteGoals.length > 0 
    ? [...incompleteGoals].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())[0]
    : null;

  // Average probability from plan
  const avgProb = plan && plan.tasks.length > 0
    ? Math.round(plan.tasks.reduce((sum, t) => sum + t.probability, 0) / plan.tasks.length)
    : null;

  const topPriorityTask = plan && plan.tasks.length > 0
    ? plan.tasks.find(t => t.priority === "High" && !goals.find(g => g.id === t.id)?.completed) || plan.tasks[0]
    : null;

  const todayFocusSession = plan && plan.focusSessions && plan.focusSessions.length > 0
    ? plan.focusSessions[0]
    : null;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Dynamic Welcome Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight text-white flex items-center gap-2">
            Aegis Intelligence <Sparkles className="text-blue-400 w-5 h-5 animate-pulse" />
          </h1>
          <p className="text-gray-400 mt-1">
            {user?.displayName ? `Welcome, ${user.displayName}.` : "Welcome back, Agent."} Secure your commitments.
          </p>
        </div>
        <div className="text-xs font-mono text-gray-500 bg-white/5 px-3 py-1.5 rounded-full border border-white/5 flex items-center gap-2 self-start md:self-center">
          <Clock className="w-3.5 h-3.5 text-blue-400" />
          <span>Local Time: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      {/* Grid Indicators (Feature 3 indicators, probability, upcoming) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1: Today's Focus */}
        <div className="glass-card rounded-[30px] p-6 flex flex-col justify-between h-44">
          <div>
            <p className="text-xs font-mono text-gray-400 flex items-center gap-1.5 tracking-wider">
              <Zap className="w-3.5 h-3.5 text-blue-400" /> TODAY'S FOCUS
            </p>
            <h3 className="text-base font-medium text-white mt-4 line-clamp-2 leading-snug">
              {todayFocusSession ? todayFocusSession.title : "No active plan yet."}
            </h3>
          </div>
          <span className="text-xs font-mono text-gray-500 block">
            {todayFocusSession ? `${todayFocusSession.timeSlot}` : "Generate plan below"}
          </span>
        </div>

        {/* Metric 2: Top Priority */}
        <div className="glass-card rounded-[30px] p-6 flex flex-col justify-between h-44">
          <div>
            <p className="text-xs font-mono text-gray-400 flex items-center gap-1.5 tracking-wider">
              <AlertTriangle className="w-3.5 h-3.5 text-purple-400" /> TOP DEFENSE PRIORITY
            </p>
            <h3 className="text-base font-medium text-white mt-4 line-clamp-2 leading-snug">
              {topPriorityTask ? topPriorityTask.title : "None declared."}
            </h3>
          </div>
          <span className="text-xs font-mono text-gray-500 block">
            {topPriorityTask ? `Priority: ${topPriorityTask.priority}` : "Goals are fully cleared"}
          </span>
        </div>

        {/* Metric 3: Defense Probability */}
        <div className="glass-card rounded-[30px] p-6 flex flex-col justify-between h-44">
          <div>
            <p className="text-xs font-mono text-gray-400 flex items-center gap-1.5 tracking-wider">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> COMPLETION PROBABILITY
            </p>
            <div className="flex items-baseline gap-2 mt-4">
              <span className={`text-4xl font-light tracking-tight ${
                avgProb && avgProb > 75 ? 'text-emerald-400' : avgProb && avgProb > 50 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {avgProb !== null ? `${avgProb}%` : "N/A"}
              </span>
              <span className="text-xs text-gray-400">average</span>
            </div>
          </div>
          <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${
                avgProb && avgProb > 75 ? 'bg-emerald-400' : avgProb && avgProb > 50 ? 'bg-yellow-400' : 'bg-red-400'
              }`}
              style={{ width: `${avgProb || 0}%` }}
            />
          </div>
        </div>

        {/* Metric 4: Nearest Deadline */}
        <div className="glass-card rounded-[30px] p-6 flex flex-col justify-between h-44">
          <div>
            <p className="text-xs font-mono text-gray-400 flex items-center gap-1.5 tracking-wider">
              <Calendar className="w-3.5 h-3.5 text-pink-400" /> NEAREST DEADLINE
            </p>
            <h3 className="text-base font-medium text-white mt-4 line-clamp-2 leading-snug">
              {nextDeadline ? nextDeadline.title : "All clear."}
            </h3>
          </div>
          <span className="text-xs font-mono text-pink-400/80 block">
            {nextDeadline ? `Due: ${nextDeadline.deadline}` : "No deadlines set"}
          </span>
        </div>
      </div>

      {/* Main Execution Button (Generate My Plan) */}
      <div className="glass-card rounded-[40px] p-10 relative overflow-hidden flex flex-col items-center text-center border-white/10">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-xl space-y-6 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mx-auto border border-blue-500/20 text-blue-400">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-light tracking-tight text-white italic">
              Autonomous <span className="text-blue-400 font-normal not-italic font-display">Defense Engine</span>
            </h2>
            <p className="text-gray-400 text-sm max-w-md mx-auto leading-relaxed">
              Analyze critical path threats, generate hourly scheduling defenses, and guarantee maximum deadline resilience.
            </p>
          </div>

          <div className="pt-2 w-full max-w-md mx-auto">
            {goals.length === 0 ? (
              <button 
                onClick={handleSeedSamples}
                className="w-full text-xs font-mono text-blue-400 hover:text-blue-300 transition underline cursor-pointer mb-3 block"
              >
                No goals entered? Click here to seed sample milestones instantly.
              </button>
            ) : null}

            <button
              onClick={() => generateDefensePlan(false)}
              disabled={isGeneratingPlan || goals.length === 0}
              className={`w-full h-24 rounded-[30px] font-display font-medium text-base transition-all duration-300 flex items-center justify-center gap-4 shadow-xl shadow-blue-950/20 cursor-pointer ${
                goals.length === 0 
                  ? "bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed" 
                  : "bg-gradient-to-r from-blue-600 to-purple-700 text-white hover:from-blue-500 hover:to-purple-600 hover:scale-[1.01]"
              }`}
            >
              {isGeneratingPlan ? (
                <>
                  <RefreshCw className="w-6 h-6 animate-spin text-white" />
                  <span>Configuring Defense Parameters...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  <span>{plan ? "Optimize & Re-align Active Defense" : "Activate Autonomous Defense Plan"}</span>
                </>
              )}
            </button>
          </div>

          {plan ? (
            <button
              onClick={() => setTab("plan")}
              className="text-xs text-gray-400 hover:text-white transition flex items-center gap-1.5 mx-auto mt-2 cursor-pointer font-mono"
            >
              View Optimized Action Plan <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="text-xs font-mono text-gray-500 block">
              {goals.length === 0 ? "⚠️ Declare at least one upcoming commitment below" : "Ready for execution"}
            </span>
          )}
        </div>
      </div>

      {/* Feature 1: Goal Input Form and Active Submissions */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Goal Input Form */}
        <div className="md:col-span-5 glass-card rounded-[30px] p-8 self-start">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium font-display text-white">Declare Goal</h3>
            <span className="text-xs font-mono bg-white/5 text-gray-400 px-3 py-1 rounded-full border border-white/5">
              {goals.length} declared
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-2 tracking-wider">GOAL TITLE</label>
              <input
                type="text"
                required
                placeholder="e.g., JEE Exam Prep, Hackathon Pitch"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-gray-400 mb-2 tracking-wider">EVENT TYPE</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as GoalType)}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="Exam">🎓 Exam</option>
                  <option value="Assignment">📝 Assignment</option>
                  <option value="Interview">💼 Interview</option>
                  <option value="Project">💻 Project</option>
                  <option value="Personal">🌟 Personal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 mb-2 tracking-wider">DEADLINE DATE</label>
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-2 tracking-wider">DETAILS / TOPICS</label>
              <textarea
                placeholder="e.g., Focus on surface integrals, study graphs..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={2}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-white text-black hover:bg-gray-200 py-3 rounded-xl font-display font-medium text-sm transition flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Goal</span>
            </button>
          </form>
        </div>

        {/* Goals List Panel */}
        <div className="md:col-span-7 glass-card rounded-[30px] p-8">
          <h3 className="text-lg font-medium font-display text-white mb-6">Active Submissions & Milestones</h3>
          
          {goals.length === 0 ? (
            <div className="h-64 border border-dashed border-white/10 rounded-[20px] flex flex-col items-center justify-center text-center p-6">
              <Calendar className="w-10 h-10 text-gray-600 mb-3" />
              <p className="text-gray-400 text-sm">No goals declared yet.</p>
              <p className="text-gray-500 text-xs mt-1.5 max-w-xs">Use the left form parameters to register your targets, or seed ready-made milestone tasks.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {goals.map((g) => (
                <div 
                  key={g.id} 
                  className={`p-4 rounded-[20px] border transition-all flex items-center justify-between gap-4 ${
                    g.completed 
                      ? "bg-emerald-500/5 border-emerald-500/20 opacity-60" 
                      : "bg-white/[0.02] border-white/5 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button 
                      onClick={() => toggleGoalCompleted(g.id)}
                      className="mt-0.5 text-gray-500 hover:text-emerald-400 transition cursor-pointer"
                    >
                      <CheckCircle className={`w-5 h-5 ${g.completed ? "text-emerald-400 fill-emerald-400/20" : "text-gray-500"}`} />
                    </button>
                    <div>
                      <h4 className={`text-sm font-semibold leading-snug ${g.completed ? "line-through text-gray-500" : "text-white"}`}>
                        {g.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-gray-400">
                        <span className="font-mono bg-white/5 px-2.5 py-0.5 rounded border border-white/5">
                          {g.type === "Exam" && "🎓 Exam"}
                          {g.type === "Assignment" && "📝 Assignment"}
                          {g.type === "Interview" && "💼 Interview"}
                          {g.type === "Project" && "💻 Project"}
                          {g.type === "Personal" && "🌟 Personal"}
                        </span>
                        <span className="flex items-center gap-1 text-gray-400">
                          <Calendar className="w-3.5 h-3.5" /> Due {g.deadline}
                        </span>
                      </div>
                      {g.details && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-1 italic">{g.details}</p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteGoal(g.id)}
                    className="text-gray-500 hover:text-red-400 transition p-1 cursor-pointer"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
