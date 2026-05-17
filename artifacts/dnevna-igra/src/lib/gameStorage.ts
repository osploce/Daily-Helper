import { Category, GameStats, TASKS, CATEGORY_BONUS_XP, BADGES, TASKS as ALL_TASKS } from "./gameData";

const STORAGE_KEYS = {
  playerName: "dnevna_igra_name",
  avatar: "dnevna_igra_avatar",
  stats: "dnevna_igra_stats",
  todayDate: "dnevna_igra_today",
  todayCompleted: "dnevna_igra_completed",
  lastStreakDate: "dnevna_igra_streak_date",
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

  const task = TASKS.find((t) => t.id === taskId);
  if (!task) return { xpGained: 0, bonusXp: 0, newBadges: [] };

  const newCompleted = [...completed, taskId];
  localStorage.setItem(STORAGE_KEYS.todayCompleted, JSON.stringify(newCompleted));

  const stats = getStats();
  stats.totalXp += task.xp;
  stats.totalTasks += 1;

  let bonusXp = 0;
  const catTasks = ALL_TASKS.filter((t) => t.category === task.category);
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
  const xpToday = completed.reduce((sum, id) => {
    const t = TASKS.find((task) => task.id === id);
    return sum + (t?.xp ?? 0);
  }, 0);
  return { completed: completed.length, total: TASKS.length, xpToday };
}
