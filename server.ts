import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI client
  const getAI = () => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    return new GoogleGenAI({ 
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  // Global track of models that have hit quota limits
  const quotaExceededModels = new Set<string>();

  // Robust backoff retries for Gemini calls with secondary model fallback
  async function callGeminiWithRetry(
    ai: any,
    params: {
      model: string;
      contents: any;
      config?: any;
    },
    retries = 5,
    delay = 1000
  ): Promise<any> {
    let lastError: any;
    const baseModelPool = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
    
    // Build an ordered pool: prioritize models that haven't hit quota yet
    const modelPool: string[] = [];
    
    // First, try the requested model if it hasn't hit quota
    if (!quotaExceededModels.has(params.model)) {
      modelPool.push(params.model);
    }
    
    // Add other base models that haven't hit quota
    for (const m of baseModelPool) {
      if (!modelPool.includes(m) && !quotaExceededModels.has(m)) {
        modelPool.push(m);
      }
    }
    
    // If all models have hit quota, we must try them anyway as a last resort
    if (modelPool.length === 0) {
      modelPool.push(...baseModelPool);
    }

    let modelIndex = 0;
    
    for (let i = 0; i < retries; i++) {
      const currentModel = modelPool[modelIndex % modelPool.length];
      try {
        console.info(`Attempting Gemini call ${i + 1}/${retries} using model: ${currentModel}`);
        const response = await ai.models.generateContent({
          ...params,
          model: currentModel
        });
        
        // If successful, we can optionally clear the model from quotaExceededModels if it was there
        if (quotaExceededModels.has(currentModel)) {
          console.info(`Model ${currentModel} succeeded; removing from quota exceeded tracking.`);
          quotaExceededModels.delete(currentModel);
        }
        
        return response;
      } catch (err: any) {
        lastError = err;
        console.warn(`Gemini API call failed for model ${currentModel} (attempt ${i + 1}/${retries}). Error: ${err.message || err}`);
        
        const errorText = String(err.message || err);
        const isQuotaExceeded = err.status === 429 || errorText.includes("429") || errorText.includes("quota") || errorText.includes("QUOTA") || errorText.includes("exhausted") || errorText.includes("EXHAUSTED");
        const isTransient = isQuotaExceeded || !err.status || err.status >= 500 || errorText.includes("503") || errorText.includes("UNAVAILABLE") || errorText.includes("demand");
        
        if (isQuotaExceeded) {
          quotaExceededModels.add(currentModel);
        }

        if (!isTransient) {
          throw err;
        }

        // Cycle to the next model in the pool for the next attempt
        modelIndex++;
        
        if (i === retries - 1) {
          throw err;
        }
        
        // If it was a quota error, we can try immediately with the next model without sleeping
        if (isQuotaExceeded) {
          console.info(`Quota exceeded on ${currentModel}. Immediately retrying with ${modelPool[modelIndex % modelPool.length]}`);
          continue;
        }

        await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, i)));
      }
    }
    throw lastError;
  }

  // Graceful offline fallback fallback plan generator
  function generateFallbackPlan(goals: any[]) {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const tasks = goals.map((g: any, index: number) => {
      const priority = index % 3 === 0 ? "High" : index % 3 === 1 ? "Medium" : "Low";
      const riskLevel = priority === "High" ? "Critical" : priority === "Medium" ? "At Risk" : "Safe";
      const probability = priority === "High" ? 65 : priority === "Medium" ? 82 : 96;
      
      const scheduledBlocks = [];
      const day1 = days[index % days.length];
      const day2 = days[(index + 3) % days.length];
      
      scheduledBlocks.push({
        day: day1,
        timeSlot: "09:00 AM - 11:30 AM",
        actionableStep: `Initiate active preparation and resource structuring for ${g.title}.`
      });
      
      if (priority === "High") {
        scheduledBlocks.push({
          day: day2,
          timeSlot: "02:00 PM - 04:30 PM",
          actionableStep: `Execute rigorous review of milestone dependencies for ${g.title}.`
        });
      }

      return {
        id: g.id || `fallback-task-${index}`,
        title: g.title,
        priority,
        riskLevel,
        probability,
        reason: `Automated Sandbox Guard: High priority workload tracking relative to upcoming target on ${g.deadline || 'schedule'}.`,
        timeAllocation: priority === "High" ? "8 hrs / week" : "4 hrs / week",
        scheduledBlocks
      };
    });

    const focusSessions = goals.map((g: any, index: number) => {
      return {
        id: `fs-fallback-${index}`,
        timeSlot: index % 2 === 0 ? "08:00 AM - 09:30 AM" : "01:00 PM - 02:30 PM",
        title: `Deep Work: ${g.title}`,
        goal: `Execute focused sprints to secure targets and prevent deadline friction.`,
        targetTaskId: g.id || `fallback-task-${index}`
      };
    });

    return {
      tasks,
      burnoutAnalysis: {
        riskLevel: goals.length > 3 ? "High Burnout Risk" : "Medium Burnout Risk",
        score: goals.length > 3 ? 84 : 58,
        reasons: [
          "Multiple concurrent high-impact milestones requiring parallel focus.",
          "Compressed timeline scheduling relative to calendar constraints."
        ],
        recommendations: [
          "Enforce strict 50/10 Pomodoro splits during high-focus sessions.",
          "Reserve Sunday evenings fully for offline physical recovery and screen rest."
        ]
      },
      focusSessions,
      statusMessage: "⚠️ Local Sandboxed Defense Plan Active (Cloud Cognitive Engine Offline)"
    };
  }

  // Graceful offline fallback simulation generator
  function generateFallbackSimulation(goals: any[], plan: any) {
    const missedTasks = (plan.tasks || []).map((t: any) => ({
      taskTitle: t.title,
      likelihood: t.priority === "High" ? "Medium" : "Low",
      reason: `Temporal bottleneck risk on scheduled weekdays. Ensure early execution of critical blocks.`
    }));

    return {
      missedTasks: missedTasks.slice(0, 2),
      workloadOverloadDays: [
        {
          day: "Monday",
          hours: 6.5,
          warning: "High volume cognitive load due to multiple milestone initiations."
        },
        {
          day: "Thursday",
          hours: 7.0,
          warning: "Peak schedule density preparing for upcoming weekly targets."
        }
      ],
      conflicts: [
        {
          type: "Milestone Congestion",
          description: "Multiple goals demand simultaneous focus. Ensure strict task partitioning."
        }
      ],
      simulationSummary: "⚠️ Sandbox Guard Simulation Active. Workload parameters remain viable. Focus heavily on high-integrity targets."
    };
  }

  // Graceful offline fallback coach chat generator
  function generateFallbackChat(message: string, goals: any[]) {
    const hasGoals = goals && goals.length > 0;
    let reply = `Greetings! I am the local Aegis Coach fallback assistant.

I received your prompt: *"${message}"*

Here is your sandboxed deadline defense directive:
`;

    if (hasGoals) {
      reply += `\n• **Core Objective**: Put your immediate focus on **${goals[0].title}** to neutralize early scheduling bottlenecks.
• **Time Blocking**: Allocate a dedicated, distraction-free 90-minute morning sprint for your high-priority items.
• **Burnout Shield**: Practice proper pacing today to ensure sustained cognitive capacity.`;
    } else {
      reply += `\n• Declare your upcoming goals or deadlines first in the **Defense Hub** tab so I can build your customized target vectors!`;
    }

    reply += `\n\n*(Note: Gemini cloud is currently offline or experiencing high demand. I've initiated Sandbox Guard to keep your workflow secure.)*`;
    return reply;
  }

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", gemini_configured: !!process.env.GEMINI_API_KEY });
  });

  // AI Planning Engine & Deadline Risk Engine (Feature 2, 3, 6, 8)
  app.post("/api/generate-plan", async (req, res) => {
    let goals: any[] = [];
    try {
      const body = req.body;
      goals = body.goals;
      const replan = body.replan;
      const previousPlan = body.previousPlan;
      const ai = getAI();

      if (!goals || !Array.isArray(goals) || goals.length === 0) {
        return res.status(400).json({ error: "Goals list is required" });
      }

      // Generate prompt for AI
      let prompt = `You are the Aegis AI chief of staff and chief productivity officer. 
Your goal is to build an AUTONOMOUS DEADLINE DEFENSE PLAN for a user based on their high-stakes upcoming events/goals.

The user's goal items are:
${JSON.stringify(goals, null, 2)}

${replan ? `Note: This is a REPLANNING operation. The user marked some tasks incomplete or modified their schedule.
Here was the previous plan:
${JSON.stringify(previousPlan, null, 2)}
Please reorganize the remaining workload, adapt the priorities, shift scheduled slots, and recalculate risk levels gracefully so they don't fall behind. Ensure we mark this as "Plan Rebuilt and Optimized".` : ""}

Analyze these items:
1. Deadlines (prioritize items closer in time, or higher complexity like Hackathons or Exams).
2. Rank priorities as High, Medium, or Low.
3. Compute Completion Probability (0 to 100) based on remaining time and estimated complexity.
4. Set Risk Level: "Safe" (green), "At Risk" (yellow), or "Critical" (red). Provide a brief, highly realistic human-like justification ("reason").
5. Create a clean daily and weekly schedule allocating work slots for each goal.
6. Generate actionable Focus Sessions (specific, timed, highly concrete blocks, e.g., "8:00 AM - 9:30 AM: Complete physics problems 1-10").
7. Analyze Burnout Risk (Low, Medium, High) based on intensity of deadlines and generate actionable recommendations.

You MUST respond in JSON format conforming EXACTLY to the following structure:
{
  "tasks": [
    {
      "id": "unique-id", // Match the original goal id
      "title": "Goal title",
      "priority": "High" | "Medium" | "Low",
      "riskLevel": "Safe" | "At Risk" | "Critical",
      "probability": number, // 0 - 100
      "reason": "String explaining the risk, e.g., 'Current progress is insufficient for remaining time'",
      "timeAllocation": "String explanation of how much time to spend",
      "scheduledBlocks": [
        {
          "day": "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday",
          "timeSlot": "e.g. 8:00 AM - 10:00 AM",
          "actionableStep": "e.g. Complete section A and B"
        }
      ]
    }
  ],
  "burnoutAnalysis": {
    "riskLevel": "Low Burnout Risk" | "Medium Burnout Risk" | "High Burnout Risk",
    "score": number, // 0 - 100
    "reasons": ["string reasons"],
    "recommendations": ["string recommendations"]
  },
  "focusSessions": [
    {
      "id": "fs-unique-id",
      "timeSlot": "e.g. 8:00 AM - 8:30 AM",
      "title": "e.g. Complete Physics Problems 1-10",
      "goal": "e.g. Finish Chapter Revision",
      "targetTaskId": "associated goal id"
    }
  ],
  "statusMessage": "e.g. Optimized schedule generated successfully"
}`;

      const response = await callGeminiWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response content from Gemini API");
      }

      const planData = JSON.parse(responseText);
      res.json(planData);
    } catch (error: any) {
      console.error("AI plan generation failed:", error.message || error);
      res.status(500).json({ error: `Gemini AI Engine is currently unavailable: ${error.message || error}. Please verify your API keys and configuration in Settings > Secrets.` });
    }
  });

  // Future Risk Simulation Engine (Feature 7)
  app.post("/api/simulate", async (req, res) => {
    let goals: any[] = [];
    let plan: any = null;
    try {
      const body = req.body;
      goals = body.goals;
      plan = body.plan;
      const ai = getAI();

      if (!goals || !plan) {
        return res.status(400).json({ error: "Goals and current plan are required" });
      }

      const prompt = `You are Aegis AI, the defense simulator. Your job is to run a deep predictive simulation of the user's upcoming week based on their goals and scheduled workload.
Detect:
1. Workload bottlenecks (days where work exceeds cognitive capacity, e.g. > 6-8 hours).
2. Schedule conflicts (e.g. multiple big deadlines, exams overlapping prep).
3. Missed tasks risk: identify which tasks are likely to be missed if the user does not take defense action.

Goals context:
${JSON.stringify(goals, null, 2)}

Current plan context:
${JSON.stringify(plan, null, 2)}

Predict specific, realistic bottlenecks. Be extremely helpful and construct a supportive tone.
You MUST respond in JSON format conforming EXACTLY to the following structure:
{
  "missedTasks": [
    {
      "taskTitle": "Title of the goal at risk",
      "likelihood": "High" | "Medium" | "Low",
      "reason": "Realistic description of why they might fail to finish this task on time."
    }
  ],
  "workloadOverloadDays": [
    {
      "day": "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday",
      "hours": number, // Estimated daily effort hours
      "warning": "Description of why this day is overloaded"
    }
  ],
  "conflicts": [
    {
      "type": "String conflict type (e.g., Preparation Overlap, Last-Minute Squeeze)",
      "description": "Clear explanation of the conflict"
    }
  ],
  "simulationSummary": "A powerful 2-3 sentence overview of the simulation results, offering a protective, motivating strategic advice."
}`;

      const response = await callGeminiWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response from Gemini API for simulation");
      }

      const simulationResult = JSON.parse(responseText);
      res.json(simulationResult);
    } catch (error: any) {
      console.error("AI simulation failed:", error.message || error);
      res.status(500).json({ error: `Gemini AI Engine is currently unavailable: ${error.message || error}. Please verify your API keys and configuration in Settings > Secrets.` });
    }
  });

  // AI Coach Chat Interface (Feature 4)
  app.post("/api/coach-chat", async (req, res) => {
    let goals: any[] = [];
    let message = "";
    try {
      const body = req.body;
      message = body.message;
      const history = body.history;
      goals = body.goals;
      const plan = body.plan;
      const ai = getAI();

      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const systemPrompt = `You are Aegis AI, an elite productivity companion and personal Chief of Staff.
Your personality is highly protective of the user's time. You are focused, deeply strategic, encouraging but direct, and structured. 
You think like a Linear project lead mixed with a personal high-performance coach.
You never give fluffy or generic corporate advice. You give hyper-specific, highly actionable, time-bounded advice.

Context on the User's Current Deadlines and Goals:
${JSON.stringify(goals || [], null, 2)}

Context on the User's Current Defense Plan:
${JSON.stringify(plan || {}, null, 2)}

Respond to the user's message concisely and actionably. Use bullet points or short paragraphs. 
Focus on what concrete action they should take right now or today to defend their deadlines.`;

      const contents: any[] = [];

      if (history && Array.isArray(history) && history.length > 0) {
        let lastRole = "";
        history.forEach((chat: any) => {
          const role = (chat.role === "assistant" || chat.role === "model") ? "model" : "user";
          if (role !== lastRole && chat.content && chat.content.trim()) {
            contents.push({
              role: role,
              parts: [{ text: chat.content }],
            });
            lastRole = role;
          }
        });
      }

      if (contents.length === 0) {
        contents.push({
          role: "user",
          parts: [{ text: message }],
        });
      } else {
        const lastTurn = contents[contents.length - 1];
        if (lastTurn.role === "model") {
          contents.push({
            role: "user",
            parts: [{ text: message }],
          });
        }
      }

      const response = await callGeminiWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemPrompt
        }
      });

      res.json({ response: response.text });
    } catch (error: any) {
      console.error("AI Coach Chat failed:", error.message || error);
      res.status(500).json({ error: `Gemini AI Engine is currently unavailable: ${error.message || error}. Please verify your API keys and configuration in Settings > Secrets.` });
    }
  });

  // Serve static assets in production, otherwise mount Vite in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
