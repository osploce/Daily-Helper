import React, { createContext, useContext, useEffect, useState } from "react";

export type Category = "Zdravlje" | "Dom" | "Socijalno" | "Um" | "Tijelo";

export interface TaskItem {
  id: string;
  category: Category;
  title: string;
  completed: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconName: string;
  color: string;
  unlockedAt: string | null;
}

export interface GameState {
  playerName: string;
  xp: number;
  level: number;
  streak: number;
  longestStreak: number;
  tasksCompletedTotal: number;
  lastLoginDate: string;
  tasks: TaskItem[];
  badges: Badge[];
}

const ALL_TASKS: Omit<TaskItem, "completed">[] = [
  // Zdravlje (Health)
  { id: "h1", category: "Zdravlje", title: "Popij 8 čaša vode" },
  { id: "h2", category: "Zdravlje", title: "Uzmi lijek / vitamin" },
  { id: "h3", category: "Zdravlje", title: "Prošetaj 20 minuta" },
  { id: "h4", category: "Zdravlje", title: "Provjeri krvni tlak" },
  { id: "h5", category: "Zdravlje", title: "Jedi voće ili povrće" },
  
  // Dom (Home)
  { id: "d1", category: "Dom", title: "Pospremite sobu" },
  { id: "d2", category: "Dom", title: "Zalij cvijeće" },
  { id: "d3", category: "Dom", title: "Pripremi obrok" },
  { id: "d4", category: "Dom", title: "Iznesite smeće" },
  { id: "d5", category: "Dom", title: "Obrišite prašinu" },
  
  // Socijalno (Social)
  { id: "s1", category: "Socijalno", title: "Nazovi prijatelja ili obitelj" },
  { id: "s2", category: "Socijalno", title: "Pošalji poruku nekome" },
  { id: "s3", category: "Socijalno", title: "Razgovaraj s komšijom" },
  { id: "s4", category: "Socijalno", title: "Zahvali nekome danas" },
  
  // Um (Mind)
  { id: "u1", category: "Um", title: "Pročitaj 15 minuta" },
  { id: "u2", category: "Um", title: "Napiši zahvalnost u dnevnik" },
  { id: "u3", category: "Um", title: "Uradi zagonetku ili sudoku" },
  { id: "u4", category: "Um", title: "Meditiraj 5 minuta" },
  
  // Tijelo (Body)
  { id: "t1", category: "Tijelo", title: "Uradi istezanje" },
  { id: "t2", category: "Tijelo", title: "Vježbaj 15 minuta" },
  { id: "t3", category: "Tijelo", title: "Idi u krevet na vrijeme" },
  { id: "t4", category: "Tijelo", title: "Sjedni ravno i odmori oči" },
];

const INITIAL_BADGES: Badge[] = [
  { id: "b-first", name: "Prvi Korak", description: "Završili ste svoj prvi zadatak!", iconName: "star", color: "bg-yellow-400", unlockedAt: null },
  { id: "b-streak-7", name: "7 Dana Niz", description: "Završili ste zadatke 7 dana zaredom.", iconName: "flame", color: "bg-orange-500", unlockedAt: null },
  { id: "b-tasks-100", name: "Stotka!", description: "Završili ste 100 zadataka ukupno.", iconName: "award", color: "bg-blue-500", unlockedAt: null },
  { id: "b-health", name: "Heroj Zdravlja", description: "Završili ste sve zdravstvene zadatke u jednom danu.", iconName: "heart", color: "bg-green-500", unlockedAt: null },
  { id: "b-social", name: "Društveni Leptir", description: "Završili ste sve socijalne zadatke u jednom danu.", iconName: "users", color: "bg-pink-500", unlockedAt: null },
];

const DEFAULT_STATE: GameState = {
  playerName: "",
  xp: 0,
  level: 1,
  streak: 0,
  longestStreak: 0,
  tasksCompletedTotal: 0,
  lastLoginDate: new Date().toISOString().split("T")[0],
  tasks: ALL_TASKS.map(t => ({ ...t, completed: false })),
  badges: INITIAL_BADGES,
};

interface GameContextType {
  state: GameState;
  setPlayerName: (name: string) => void;
  toggleTask: (taskId: string) => void;
  isLoaded: boolean;
}

export const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("dnevna-igra-state");
    if (saved) {
      try {
        const parsed: GameState = JSON.parse(saved);
        const today = new Date().toISOString().split("T")[0];
        
        // Handle daily reset
        if (parsed.lastLoginDate !== today) {
          // Check streak logic (needed at least 3 tasks completed yesterday)
          // For simplicity, if they logged in yesterday and had tasks, we assume they kept it if they met the threshold.
          // Real robust streak logic requires checking yesterday's exact date.
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split("T")[0];
          
          let newStreak = parsed.streak;
          if (parsed.lastLoginDate !== yesterdayStr) {
            newStreak = 0; // broke the streak
          } else {
            const completedYesterday = parsed.tasks.filter(t => t.completed).length;
            if (completedYesterday >= 3) {
              newStreak += 1;
            } else {
              newStreak = 0; // didn't complete enough
            }
          }

          parsed.streak = newStreak;
          if (newStreak > parsed.longestStreak) {
            parsed.longestStreak = newStreak;
          }

          // Unlock streak badge?
          if (newStreak >= 7) {
            const bIndex = parsed.badges.findIndex(b => b.id === "b-streak-7");
            if (bIndex >= 0 && !parsed.badges[bIndex].unlockedAt) {
              parsed.badges[bIndex].unlockedAt = new Date().toISOString();
            }
          }

          parsed.lastLoginDate = today;
          parsed.tasks = ALL_TASKS.map(t => ({ ...t, completed: false }));
        }
        setState(parsed);
      } catch (e) {
        console.error("Failed to parse state", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("dnevna-igra-state", JSON.stringify(state));
    }
  }, [state, isLoaded]);

  const setPlayerName = (name: string) => {
    setState(s => ({ ...s, playerName: name }));
  };

  const toggleTask = (taskId: string) => {
    setState(s => {
      const newTasks = [...s.tasks];
      const taskIndex = newTasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) return s;

      const task = newTasks[taskIndex];
      const isCompleting = !task.completed;
      newTasks[taskIndex] = { ...task, completed: isCompleting };

      let xpGain = isCompleting ? 10 : -10;
      let totalCompletedDiff = isCompleting ? 1 : -1;
      let newBadges = [...s.badges];

      // Check category completion
      if (isCompleting) {
        const catTasks = newTasks.filter(t => t.category === task.category);
        const allCatCompleted = catTasks.every(t => t.completed);
        if (allCatCompleted) {
          xpGain += 25;
          // Unlock specific badges
          if (task.category === "Zdravlje") {
            const b = newBadges.find(b => b.id === "b-health");
            if (b && !b.unlockedAt) b.unlockedAt = new Date().toISOString();
          }
          if (task.category === "Socijalno") {
            const b = newBadges.find(b => b.id === "b-social");
            if (b && !b.unlockedAt) b.unlockedAt = new Date().toISOString();
          }
        }

        // First task ever badge
        if (s.tasksCompletedTotal === 0) {
          const b = newBadges.find(b => b.id === "b-first");
          if (b && !b.unlockedAt) b.unlockedAt = new Date().toISOString();
        }

        // 100 tasks badge
        if (s.tasksCompletedTotal + 1 === 100) {
          const b = newBadges.find(b => b.id === "b-tasks-100");
          if (b && !b.unlockedAt) b.unlockedAt = new Date().toISOString();
        }
      }

      let newXp = Math.max(0, s.xp + xpGain);
      
      // Calculate level
      // 0-100 = 1, 100-300 = 2, 300-600 = 3, 600-1000 = 4, 1000+ = 5
      let newLevel = 1;
      if (newXp >= 1000) newLevel = 5;
      else if (newXp >= 600) newLevel = 4;
      else if (newXp >= 300) newLevel = 3;
      else if (newXp >= 100) newLevel = 2;

      return {
        ...s,
        tasks: newTasks,
        xp: newXp,
        level: newLevel,
        tasksCompletedTotal: Math.max(0, s.tasksCompletedTotal + totalCompletedDiff),
        badges: newBadges
      };
    });
  };

  return (
    <GameContext.Provider value={{ state, setPlayerName, toggleTask, isLoaded }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}

export function getLevelTitle(level: number) {
  switch (level) {
    case 1: return "Početnik";
    case 2: return "Napredni";
    case 3: return "Iskusni";
    case 4: return "Veteran";
    case 5: return "Legenda";
    default: return "Početnik";
  }
}

export function getLevelProgress(xp: number, level: number) {
  let min = 0;
  let max = 100;
  if (level === 1) { min = 0; max = 100; }
  else if (level === 2) { min = 100; max = 300; }
  else if (level === 3) { min = 300; max = 600; }
  else if (level === 4) { min = 600; max = 1000; }
  else if (level >= 5) { return { current: xp, max: xp, percent: 100 }; }
  
  const current = xp - min;
  const range = max - min;
  return {
    current,
    max: range,
    percent: Math.min(100, Math.max(0, Math.round((current / range) * 100)))
  };
}

export const CATEGORY_COLORS: Record<Category, string> = {
  "Zdravlje": "text-emerald-600 bg-emerald-100",
  "Dom": "text-sky-600 bg-sky-100",
  "Socijalno": "text-orange-600 bg-orange-100",
  "Um": "text-purple-600 bg-purple-100",
  "Tijelo": "text-rose-600 bg-rose-100"
};
