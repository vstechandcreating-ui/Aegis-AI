import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  signInAnonymously, 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  User 
} from "firebase/auth";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  onSnapshot, 
  query, 
  orderBy 
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { Goal, DefensePlan, ChatMessage, SimulationResult, GoalType } from "../types";

// Firebase Integration Skill: Mandatory Custom Standardized Error Enforcements
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface AegisContextType {
  user: User | null;
  loading: boolean;
  isLocalMode: boolean;
  goals: Goal[];
  plan: DefensePlan | null;
  chatMessages: ChatMessage[];
  simulation: SimulationResult | null;
  isGeneratingPlan: boolean;
  isSimulating: boolean;
  isCoachTyping: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  addGoal: (title: string, deadline: string, type: GoalType, details?: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  toggleGoalCompleted: (id: string) => Promise<void>;
  generateDefensePlan: (isReplan?: boolean) => Promise<void>;
  simulateWeek: () => Promise<void>;
  sendCoachMessage: (text: string) => Promise<void>;
  resetAll: () => Promise<void>;
  clearSimulation: () => void;
}

const AegisContext = createContext<AegisContextType | undefined>(undefined);

export function AegisProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLocalMode, setIsLocalMode] = useState(false);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [plan, setPlan] = useState<DefensePlan | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isCoachTyping, setIsCoachTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Authenticate user on mount
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setIsLocalMode(false);
        setLoading(false);
      } else {
        // Sign in anonymously by default for frictionless real DB storage
        try {
          const credentials = await signInAnonymously(auth);
          setUser(credentials.user);
          setIsLocalMode(false);
        } catch (err: any) {
          console.warn("Firebase anonymous auth is disabled or restricted. Activating Local Mode sandbox fallback gracefully:", err.message);
          // Fallback to offline/local sandbox mode
          setIsLocalMode(true);
          setUser({ uid: "local_sandbox", email: null, isAnonymous: true } as any);
        } finally {
          setLoading(false);
        }
      }
    });
    return unsubscribe;
  }, []);

  // Sync Goals, Plan, and Chat from Firestore or Local Storage
  useEffect(() => {
    if (!user) return;

    if (isLocalMode) {
      // Load offline data from localStorage
      try {
        const storedGoals = localStorage.getItem("aegis_local_goals");
        setGoals(storedGoals ? JSON.parse(storedGoals) : []);
        
        const storedPlan = localStorage.getItem("aegis_local_plan");
        setPlan(storedPlan ? JSON.parse(storedPlan) : null);
        
        const storedChats = localStorage.getItem("aegis_local_chats");
        setChatMessages(storedChats ? JSON.parse(storedChats) : []);
      } catch (err) {
        console.error("Local storage read error", err);
      }
      return;
    }

    // Realtime Goals listener from Cloud Firestore
    const goalsRef = collection(db, "users", user.uid, "goals");
    const goalsQuery = query(goalsRef, orderBy("createdAt", "desc"));
    const unsubscribeGoals = onSnapshot(goalsQuery, (snapshot) => {
      const goalsList: Goal[] = [];
      snapshot.forEach((docSnap) => {
        goalsList.push({ id: docSnap.id, ...docSnap.data() } as Goal);
      });
      setGoals(goalsList);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${user.uid}/goals`);
    });

    // Realtime Plan listener from Cloud Firestore
    const planDocRef = doc(db, "users", user.uid, "plans", "current");
    const unsubscribePlan = onSnapshot(planDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setPlan(docSnap.data() as DefensePlan);
      } else {
        setPlan(null);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${user.uid}/plans/current`);
    });

    // Realtime Chat listener from Cloud Firestore
    const chatRef = collection(db, "users", user.uid, "chats");
    const chatQuery = query(chatRef, orderBy("timestamp", "asc"));
    const unsubscribeChat = onSnapshot(chatQuery, (snapshot) => {
      const chatList: ChatMessage[] = [];
      snapshot.forEach((docSnap) => {
        chatList.push({ id: docSnap.id, ...docSnap.data() } as ChatMessage);
      });
      setChatMessages(chatList);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${user.uid}/chats`);
    });

    return () => {
      unsubscribeGoals();
      unsubscribePlan();
      unsubscribeChat();
    };
  }, [user, isLocalMode]);

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const credentials = await signInWithPopup(auth, provider);
      setUser(credentials.user);
      setIsLocalMode(false);
    } catch (err: any) {
      console.error("Google Sign-In Error:", err);
      setError("Google Sign-In failed: " + err.message);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setGoals([]);
      setPlan(null);
      setChatMessages([]);
      setSimulation(null);
    } catch (err: any) {
      console.error("Sign-out Error:", err);
    }
  };

  const addGoal = async (title: string, deadline: string, type: GoalType, details?: string) => {
    if (!user) return;
    
    const newGoal: Goal = {
      id: isLocalMode ? Math.random().toString(36).substring(2, 11) : "",
      title,
      deadline,
      type,
      details: details || "",
      completed: false,
      createdAt: new Date().toISOString(),
    };

    if (isLocalMode) {
      const updatedGoals = [newGoal, ...goals];
      setGoals(updatedGoals);
      localStorage.setItem("aegis_local_goals", JSON.stringify(updatedGoals));
      return;
    }

    try {
      const goalsRef = collection(db, "users", user.uid, "goals");
      const { id, ...goalData } = newGoal;
      await addDoc(goalsRef, goalData);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/goals`);
    }
  };

  const deleteGoal = async (id: string) => {
    if (!user) return;

    if (isLocalMode) {
      const updatedGoals = goals.filter(g => g.id !== id);
      setGoals(updatedGoals);
      localStorage.setItem("aegis_local_goals", JSON.stringify(updatedGoals));
      return;
    }

    try {
      const goalDocRef = doc(db, "users", user.uid, "goals", id);
      await deleteDoc(goalDocRef);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/goals/${id}`);
    }
  };

  const toggleGoalCompleted = async (id: string) => {
    if (!user) return;

    if (isLocalMode) {
      const updatedGoals = goals.map(g => {
        if (g.id === id) {
          return { ...g, completed: !g.completed };
        }
        return g;
      });
      setGoals(updatedGoals);
      localStorage.setItem("aegis_local_goals", JSON.stringify(updatedGoals));
      
      // Automatic replanning in local mode
      if (plan) {
        await generateDefensePlan(true);
      }
      return;
    }

    try {
      const goalDocRef = doc(db, "users", user.uid, "goals", id);
      const goalSnap = await getDoc(goalDocRef);
      if (goalSnap.exists()) {
        const nextState = !goalSnap.data().completed;
        await updateDoc(goalDocRef, { completed: nextState });

        if (plan) {
          await generateDefensePlan(true);
        }
      }
    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/goals/${id}`);
    }
  };

  const generateDefensePlan = async (isReplan = false) => {
    if (!user) return;
    setIsGeneratingPlan(true);
    setError(null);

    try {
      let currentGoals: Goal[] = [];
      if (isLocalMode) {
        currentGoals = goals;
      } else {
        try {
          const goalsRef = collection(db, "users", user.uid, "goals");
          const snapshot = await getDocs(goalsRef);
          snapshot.forEach((d) => {
            currentGoals.push({ id: d.id, ...d.data() } as Goal);
          });
        } catch (err: any) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}/goals`);
        }
      }

      if (currentGoals.length === 0) {
        throw new Error("Please enter at least one goal or task before generating a defense plan.");
      }

      const payload = {
        goals: currentGoals.map(g => ({
          id: g.id,
          title: g.title,
          deadline: g.deadline,
          type: g.type,
          details: g.details,
          completed: g.completed
        })),
        replan: isReplan,
        previousPlan: plan ? { tasks: plan.tasks } : null
      };

      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Plan generation endpoint returned an error");
      }

      const generatedPlan = await response.json();
      const savedPlanData: DefensePlan = {
        ...generatedPlan,
        createdAt: new Date().toISOString()
      };

      if (isLocalMode) {
        setPlan(savedPlanData);
        localStorage.setItem("aegis_local_plan", JSON.stringify(savedPlanData));
      } else {
        try {
          const planDocRef = doc(db, "users", user.uid, "plans", "current");
          await setDoc(planDocRef, savedPlanData);
        } catch (err: any) {
          handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/plans/current`);
        }
      }
    } catch (err: any) {
      console.error("Plan Generation Error:", err);
      setError(err.message || "Failed to generate AI defense plan");
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const simulateWeek = async () => {
    if (!user || !plan) return;
    setIsSimulating(true);
    setError(null);
    try {
      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goals, plan }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Simulation endpoint error");
      }

      const simResult = await response.json();
      setSimulation(simResult);
    } catch (err: any) {
      console.error("Simulation error:", err);
      setError("Future Risk Simulation failed: " + err.message);
    } finally {
      setIsSimulating(false);
    }
  };

  const clearSimulation = () => {
    setSimulation(null);
  };

  const sendCoachMessage = async (text: string) => {
    if (!user) return;
    setError(null);

    const userMessage: ChatMessage = {
      id: Math.random().toString(36).substring(2, 11),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    
    const updatedChats = [...chatMessages, userMessage];
    setChatMessages(updatedChats);

    if (isLocalMode) {
      localStorage.setItem("aegis_local_chats", JSON.stringify(updatedChats));
    } else {
      try {
        const chatsRef = collection(db, "users", user.uid, "chats");
        const { id, ...chatData } = userMessage;
        await addDoc(chatsRef, chatData);
      } catch (err: any) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/chats`);
      }
    }

    setIsCoachTyping(true);

    try {
      const historyPayload = updatedChats.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await fetch("/api/coach-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          goals: goals.map(g => ({ title: g.title, deadline: g.deadline, type: g.type, completed: g.completed })),
          plan: plan ? { tasks: plan.tasks, burnout: plan.burnoutAnalysis } : null
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Coach chat endpoint error");
      }

      const result = await response.json();

      const coachMessage: ChatMessage = {
        id: Math.random().toString(36).substring(2, 11),
        role: "assistant",
        content: result.response,
        timestamp: new Date().toISOString(),
      };

      const finalChats = [...updatedChats, coachMessage];
      setChatMessages(finalChats);

      if (isLocalMode) {
        localStorage.setItem("aegis_local_chats", JSON.stringify(finalChats));
      } else {
        try {
          const chatsRef = collection(db, "users", user.uid, "chats");
          const { id, ...chatData } = coachMessage;
          await addDoc(chatsRef, chatData);
        } catch (err: any) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/chats`);
        }
      }
    } catch (err: any) {
      console.error("Coach message error:", err);
      const errMessage: ChatMessage = {
        id: Math.random().toString(36).substring(2, 11),
        role: "assistant",
        content: "🚨 Apologies, my cognitive connection to Gemini was interrupted. Let me regroup. Please try asking again.",
        timestamp: new Date().toISOString()
      };
      
      const finalChats = [...updatedChats, errMessage];
      setChatMessages(finalChats);

      if (isLocalMode) {
        localStorage.setItem("aegis_local_chats", JSON.stringify(finalChats));
      } else {
        try {
          const chatsRef = collection(db, "users", user.uid, "chats");
          const { id, ...chatData } = errMessage;
          await addDoc(chatsRef, chatData);
        } catch (err: any) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/chats`);
        }
      }
    } finally {
      setIsCoachTyping(false);
    }
  };

  const resetAll = async () => {
    if (!user) return;
    try {
      if (isLocalMode) {
        setGoals([]);
        setPlan(null);
        setChatMessages([]);
        setSimulation(null);
        localStorage.removeItem("aegis_local_goals");
        localStorage.removeItem("aegis_local_plan");
        localStorage.removeItem("aegis_local_chats");
        return;
      }

      // Delete current plan
      const planDocRef = doc(db, "users", user.uid, "plans", "current");
      try {
        await setDoc(planDocRef, {});
      } catch (err: any) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/plans/current`);
      }

      // Delete all goals
      const goalsRef = collection(db, "users", user.uid, "goals");
      let goalsSnap;
      try {
        goalsSnap = await getDocs(goalsRef);
      } catch (err: any) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}/goals`);
      }
      
      if (goalsSnap) {
        const deletePromises = goalsSnap.docs.map(async (d) => {
          try {
            await deleteDoc(d.ref);
          } catch (err: any) {
            handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/goals/${d.id}`);
          }
        });
        await Promise.all(deletePromises);
      }

      // Delete chats
      const chatsRef = collection(db, "users", user.uid, "chats");
      let chatsSnap;
      try {
        chatsSnap = await getDocs(chatsRef);
      } catch (err: any) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}/chats`);
      }
      
      if (chatsSnap) {
        const chatDeletePromises = chatsSnap.docs.map(async (d) => {
          try {
            await deleteDoc(d.ref);
          } catch (err: any) {
            handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/chats/${d.id}`);
          }
        });
        await Promise.all(chatDeletePromises);
      }

      // Clear local simulation
      setSimulation(null);
    } catch (err: any) {
      console.error("Error resetting data:", err);
      setError("Failed to reset database: " + err.message);
    }
  };

  return (
    <AegisContext.Provider value={{
      user,
      loading,
      isLocalMode,
      goals,
      plan,
      chatMessages,
      simulation,
      isGeneratingPlan,
      isSimulating,
      isCoachTyping,
      error,
      signInWithGoogle,
      logout,
      addGoal,
      deleteGoal,
      toggleGoalCompleted,
      generateDefensePlan,
      simulateWeek,
      sendCoachMessage,
      resetAll,
      clearSimulation
    }}>
      {children}
    </AegisContext.Provider>
  );
}

export function useAegis() {
  const context = useContext(AegisContext);
  if (context === undefined) {
    throw new Error("useAegis must be used within an AegisProvider");
  }
  return context;
}
