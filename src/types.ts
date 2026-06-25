export type GoalType = "Exam" | "Assignment" | "Interview" | "Project" | "Personal";

export interface Goal {
  id: string;
  title: string;
  deadline: string; // YYYY-MM-DD
  type: GoalType;
  details?: string;
  completed: boolean;
  createdAt: string;
}

export interface ScheduledBlock {
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  timeSlot: string;
  actionableStep: string;
}

export interface PlannedTask {
  id: string; // Matches original Goal id
  title: string;
  priority: "High" | "Medium" | "Low";
  riskLevel: "Safe" | "At Risk" | "Critical";
  probability: number; // 0 - 100
  reason: string;
  timeAllocation: string;
  scheduledBlocks: ScheduledBlock[];
}

export interface BurnoutAnalysis {
  riskLevel: "Low Burnout Risk" | "Medium Burnout Risk" | "High Burnout Risk";
  score: number; // 0 - 100
  reasons: string[];
  recommendations: string[];
}

export interface FocusSession {
  id: string;
  timeSlot: string;
  title: string;
  goal: string;
  targetTaskId: string;
}

export interface DefensePlan {
  tasks: PlannedTask[];
  burnoutAnalysis: BurnoutAnalysis;
  focusSessions: FocusSession[];
  statusMessage?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface SimulationResult {
  missedTasks: {
    taskTitle: string;
    likelihood: "High" | "Medium" | "Low";
    reason: string;
  }[];
  workloadOverloadDays: {
    day: string;
    hours: number;
    warning: string;
  }[];
  conflicts: {
    type: string;
    description: string;
  }[];
  simulationSummary: string;
}
