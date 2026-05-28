import { Category, GameStats, TASKS, CATEGORY_BONUS_XP, BADGES, TaskDef } from "./gameData";

export interface CustomTask {
  id: string;
  label: string;
  category: Category;
  xp: number;
}

interface TaskOverrides {
  deletedIds: string[];
  editedLabels: Record<string, string>;
  customTasks: CustomTask[];
}

const STORAGE_KEYS = {
  playerName: "dnevna_igra_name",
  avatar: "dnevna_igra_avatar",
  stats: "dnevna_igra_stats",
  todayDate: "dnevna_igra_today",
  todayCompleted: "dnevna_igra_completed",
  lastStreakDate: "dnevna_igra_streak_date",
  taskOverrides: "dnevna_igra_task_overrides",
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getPlayerName(): string | null {
  return localStorage.getItem(STORAGE_KEYS.playerName);
}

export function setPlayerName(name: string) {
  localStorage.setItem(STORAGE_KEYS.playerName, name);
}

export function getAvatar(): string {
  return localStorage.getItem(STORAGE_KEYS.avatar) ?? "sun";
}

export function setAvatar(id: string) {
  localStorage.setItem(STORAGE_KEYS.avatar, id);
}

export function getStats(): GameStats {
  const raw = localStorage.getItem(STORAGE_KEYS.stats);
  if (raw) {
    try {
      return JSON.parse(raw) as GameStats;
    } catch {
      // ignore
    }
  }
  return {
    totalXp: 0,
    totalTasks: 0,
    longestStreak: 0,
    currentStreak: 0,
    completedCategories: { zdravlje: 0, dom: 0, socijalno: 0, um: 0, tijelo: 0 },
    earnedBadges: [],
  };
}

function saveStats(stats: GameStats) {
  localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
}

function getOverrides(): TaskOverrides {
  const raw = localStorage.getItem(STORAGE_KEYS.taskOverrides);
  if (raw) {
    try {
      return JSON.parse(raw) as TaskOverrides;
    } catch {
      // ignore
    }
  }
  return { deletedIds: [], editedLabels: {}, customTasks: [] };
}

function saveOverrides(overrides: TaskOverrides) {
  localStorage.setItem(STORAGE_KEYS.taskOverrides, JSON.stringify(overrides));
}

export function getEffectiveTasks(): TaskDef[] {
  const overrides = getOverrides();
  const predefined = TASKS.filter((t) => !overrides.deletedIds.includes(t.id)).map((t) => ({
    ...t,
    label: overrides.editedLabels[t.id] ?? t.label,
  }));
  return [...predefined, ...overrides.customTasks];
}

export function addCustomTask(label: string, category: Category): CustomTask {
  const overrides = getOverrides();
  const task: CustomTask = {
    id: `custom_${Date.now()}`,
    label,
    category,
    xp: 10,
  };
  overrides.customTasks.push(task);
  saveOverrides(overrides);
  return task;
}

export function deleteTask(taskId: string) {
  const overrides = getOverrides();
  if (taskId.startsWith("custom_")) {
    overrides.customTasks = overrides.customTasks.filter((t) => t.id !== taskId);
  } else {
    if (!overrides.deletedIds.includes(taskId)) {
      overrides.deletedIds.push(taskId);
    }
  }
  saveOverrides(overrides);
}

export function editTaskLabel(taskId: string, newLabel: string) {
  const overrides = getOverrides();
  if (taskId.startsWith("custom_")) {
    const t = overrides.customTasks.find((t) => t.id === taskId);
    if (t) t.label = newLabel;
  } else {
    overrides.editedLabels[taskId] = newLabel;
  }
  saveOverrides(overrides);
}

export function getTodayCompleted(): string[] {
  const storedDate = localStorage.getItem(STORAGE_KEYS.todayDate);
  if (storedDate !== today()) {
    localStorage.setItem(STORAGE_KEYS.todayDate, today());
    localStorage.setItem(STORAGE_KEYS.todayCompleted, JSON.stringify([]));
    return [];
  }
  const raw = localStorage.getItem(STORAGE_KEYS.todayCompleted);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function completeTask(taskId: string): { xpGained: number; bonusXp: number; newBadges: string[] } {
  const completed = getTodayCompleted();
  if (completed.includes(taskId)) return { xpGained: 0, bonusXp: 0, newBadges: [] };

  const effectiveTasks = getEffectiveTasks();
  const task = effectiveTasks.find((t) => t.id === taskId);
  if (!task) return { xpGained: 0, bonusXp: 0, newBadges: [] };

  const newCompleted = [...completed, taskId];
  localStorage.setItem(STORAGE_KEYS.todayCompleted, JSON.stringify(newCompleted));

  const stats = getStats();
  stats.totalXp += task.xp;
  stats.totalTasks += 1;

  let bonusXp = 0;
  const catTasks = effectiveTasks.filter((t) => t.category === task.category);
  const catDone = newCompleted.filter((id) => catTasks.some((t) => t.id === id));
  if (catDone.length === catTasks.length) {
    bonusXp = CATEGORY_BONUS_XP;
    stats.totalXp += CATEGORY_BONUS_XP;
    stats.completedCategories[task.category] = (stats.completedCategories[task.category] ?? 0) + 1;
  }

  updateStreak(stats, newCompleted);

  const newBadges = checkBadges(stats);
  saveStats(stats);

  return { xpGained: task.xp, bonusXp, newBadges };
}

function updateStreak(stats: GameStats, completed: string[]) {
  if (completed.length >= 3) {
    const lastDate = localStorage.getItem(STORAGE_KEYS.lastStreakDate);
    const todayStr = today();
    if (lastDate === todayStr) {
      // already counted
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().slice(0, 10);
      if (lastDate === yesterdayStr) {
        stats.currentStreak += 1;
      } else {
        stats.currentStreak = 1;
      }
      stats.longestStreak = Math.max(stats.longestStreak, stats.currentStreak);
      localStorage.setItem(STORAGE_KEYS.lastStreakDate, todayStr);
    }
  }
}

function checkBadges(stats: GameStats): string[] {
  const newBadges: string[] = [];
  for (const badge of BADGES) {
    if (!stats.earnedBadges.includes(badge.id) && badge.condition(stats)) {
      stats.earnedBadges.push(badge.id);
      newBadges.push(badge.id);
    }
  }
  return newBadges;
}

export function getTodayProgress(): { completed: number; total: number; xpToday: number } {
  const completed = getTodayCompleted();
  const effectiveTasks = getEffectiveTasks();
  const xpToday = completed.reduce((sum, id) => {
    const t = effectiveTasks.find((task) => task.id === id);
    return sum + (t?.xp ?? 0);
  }, 0);
  return { completed: completed.length, total: effectiveTasks.length, xpToday };
}
