import { GameStats, TASKS, CATEGORY_BONUS_XP, BADGES, TaskDef, REWARDS, RewardDef, CustomCategoryDef } from "./gameData";

export interface CustomTask {
  id: string;
  label: string;
  category: string;
  xp: number;
}

interface TaskOverrides {
  deletedIds: string[];
  editedLabels: Record<string, string>;
  customTasks: CustomTask[];
}

export interface DayRecord {
  date: string;
  completed: number;
  total: number;
  xpEarned: number;
}

export interface ProfileBackground {
  type: "color" | "image";
  value: string;
}

const STORAGE_KEYS = {
  playerName: "dnevna_igra_name",
  avatar: "dnevna_igra_avatar",
  customAvatarImg: "dnevna_igra_custom_avatar_img",
  stats: "dnevna_igra_stats",
  todayDate: "dnevna_igra_today",
  todayCompleted: "dnevna_igra_completed",
  lastStreakDate: "dnevna_igra_streak_date",
  taskOverrides: "dnevna_igra_task_overrides",
  dayHistory: "dnevna_igra_history",
  profileBg: "dnevna_igra_profile_bg",
  customCategories: "dnevna_igra_custom_cats",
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

export function getCustomAvatarImg(): string | null {
  return localStorage.getItem(STORAGE_KEYS.customAvatarImg);
}
export function setCustomAvatarImg(base64: string) {
  localStorage.setItem(STORAGE_KEYS.customAvatarImg, base64);
}

export function getProfileBackground(): ProfileBackground {
  const raw = localStorage.getItem(STORAGE_KEYS.profileBg);
  if (raw) { try { return JSON.parse(raw) as ProfileBackground; } catch { /* ignore */ } }
  return { type: "color", value: "#faf8f4" };
}
export function setProfileBackground(bg: ProfileBackground) {
  localStorage.setItem(STORAGE_KEYS.profileBg, JSON.stringify(bg));
}

export function getStats(): GameStats {
  const raw = localStorage.getItem(STORAGE_KEYS.stats);
  if (raw) { try { return JSON.parse(raw) as GameStats; } catch { /* ignore */ } }
  return {
    totalXp: 0, totalTasks: 0, longestStreak: 0, currentStreak: 0,
    completedCategories: { zdravlje: 0, dom: 0, socijalno: 0, um: 0, tijelo: 0 },
    earnedBadges: [],
  };
}
export function saveStats(stats: GameStats) {
  localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
}

function getOverrides(): TaskOverrides {
  const raw = localStorage.getItem(STORAGE_KEYS.taskOverrides);
  if (raw) { try { return JSON.parse(raw) as TaskOverrides; } catch { /* ignore */ } }
  return { deletedIds: [], editedLabels: {}, customTasks: [] };
}
function saveOverrides(o: TaskOverrides) {
  localStorage.setItem(STORAGE_KEYS.taskOverrides, JSON.stringify(o));
}

export function getEffectiveTasks(): TaskDef[] {
  const o = getOverrides();
  const predefined = TASKS.filter((t) => !o.deletedIds.includes(t.id)).map((t) => ({
    ...t, label: o.editedLabels[t.id] ?? t.label,
  }));
  return [...predefined, ...o.customTasks];
}

export function addCustomTask(label: string, category: string): CustomTask {
  const o = getOverrides();
  const task: CustomTask = { id: `custom_${Date.now()}`, label, category, xp: 10 };
  o.customTasks.push(task);
  saveOverrides(o);
  return task;
}
export function deleteTask(taskId: string) {
  const o = getOverrides();
  if (taskId.startsWith("custom_")) {
    o.customTasks = o.customTasks.filter((t) => t.id !== taskId);
  } else {
    if (!o.deletedIds.includes(taskId)) o.deletedIds.push(taskId);
  }
  saveOverrides(o);
}
export function editTaskLabel(taskId: string, newLabel: string) {
  const o = getOverrides();
  if (taskId.startsWith("custom_")) {
    const t = o.customTasks.find((t) => t.id === taskId);
    if (t) t.label = newLabel;
  } else {
    o.editedLabels[taskId] = newLabel;
  }
  saveOverrides(o);
}

export function getCustomCategories(): CustomCategoryDef[] {
  const raw = localStorage.getItem(STORAGE_KEYS.customCategories);
  if (raw) { try { return JSON.parse(raw) as CustomCategoryDef[]; } catch { /* ignore */ } }
  return [];
}
export function addCustomCategory(label: string, emoji: string, bgClass: string): CustomCategoryDef {
  const cats = getCustomCategories();
  const cat: CustomCategoryDef = { id: `cat_${Date.now()}`, label, emoji, bgClass };
  cats.push(cat);
  localStorage.setItem(STORAGE_KEYS.customCategories, JSON.stringify(cats));
  return cat;
}
export function deleteCustomCategory(id: string) {
  const cats = getCustomCategories().filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.customCategories, JSON.stringify(cats));
  const o = getOverrides();
  o.customTasks = o.customTasks.filter((t) => t.category !== id);
  saveOverrides(o);
}

export function getDayHistory(): DayRecord[] {
  const raw = localStorage.getItem(STORAGE_KEYS.dayHistory);
  if (raw) { try { return JSON.parse(raw) as DayRecord[]; } catch { /* ignore */ } }
  return [];
}
function saveDayHistory(history: DayRecord[]) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 365);
  const cutoffStr = cutoff.toISOString().slice(0, 10);
  localStorage.setItem(STORAGE_KEYS.dayHistory, JSON.stringify(history.filter((r) => r.date >= cutoffStr)));
}
function recordTodayProgress(completed: string[], effective: TaskDef[]) {
  const date = today();
  const xpEarned = completed.reduce((sum, id) => {
    const t = effective.find((t) => t.id === id);
    return sum + (t?.xp ?? 0);
  }, 0);
  const history = getDayHistory();
  const idx = history.findIndex((r) => r.date === date);
  const record: DayRecord = { date, completed: completed.length, total: effective.length, xpEarned };
  if (idx >= 0) history[idx] = record;
  else history.push(record);
  saveDayHistory(history);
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
  try { return JSON.parse(raw) as string[]; } catch { return []; }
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
  recordTodayProgress(newCompleted, effectiveTasks);

  return { xpGained: task.xp, bonusXp, newBadges };
}

function updateStreak(stats: GameStats, completed: string[]) {
  if (completed.length >= 3) {
    const lastDate = localStorage.getItem(STORAGE_KEYS.lastStreakDate);
    const todayStr = today();
    if (lastDate !== todayStr) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().slice(0, 10);
      if (lastDate === yesterdayStr) stats.currentStreak += 1;
      else stats.currentStreak = 1;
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

// ── REWARDS ──────────────────────────────────────────────────────────────────

interface RewardOverrides {
  deletedIds: string[];
  edited: Record<string, { label?: string; emoji?: string; cost?: number }>;
  customRewards: RewardDef[];
}

const REWARD_KEYS = { overrides: "dnevna_igra_reward_overrides" };

function getRewardOverrides(): RewardOverrides {
  const raw = localStorage.getItem(REWARD_KEYS.overrides);
  if (raw) { try { return JSON.parse(raw) as RewardOverrides; } catch { /* ignore */ } }
  return { deletedIds: [], edited: {}, customRewards: [] };
}
function saveRewardOverrides(o: RewardOverrides) {
  localStorage.setItem(REWARD_KEYS.overrides, JSON.stringify(o));
}

export function getEffectiveRewards(): RewardDef[] {
  const o = getRewardOverrides();
  const predefined = REWARDS.filter((r) => !o.deletedIds.includes(r.id)).map((r) => ({
    ...r, ...(o.edited[r.id] ?? {}),
  }));
  return [...predefined, ...o.customRewards];
}

export function addCustomReward(label: string, emoji: string, cost: number): RewardDef {
  const o = getRewardOverrides();
  const reward: RewardDef = { id: `cr_${Date.now()}`, label, emoji, cost };
  o.customRewards.push(reward);
  saveRewardOverrides(o);
  return reward;
}

export function deleteReward(rewardId: string) {
  const o = getRewardOverrides();
  if (rewardId.startsWith("cr_")) {
    o.customRewards = o.customRewards.filter((r) => r.id !== rewardId);
  } else {
    if (!o.deletedIds.includes(rewardId)) o.deletedIds.push(rewardId);
  }
  saveRewardOverrides(o);
}

export function editReward(rewardId: string, changes: { label?: string; emoji?: string; cost?: number }) {
  const o = getRewardOverrides();
  if (rewardId.startsWith("cr_")) {
    const r = o.customRewards.find((r) => r.id === rewardId);
    if (r) Object.assign(r, changes);
  } else {
    o.edited[rewardId] = { ...(o.edited[rewardId] ?? {}), ...changes };
  }
  saveRewardOverrides(o);
}

export function redeemReward(rewardId: string): { success: boolean; message: string } {
  const rewards = getEffectiveRewards();
  const reward = rewards.find((r) => r.id === rewardId);
  if (!reward) return { success: false, message: "Nagrada nije pronađena." };
  const stats = getStats();
  if (stats.totalXp < reward.cost) {
    return { success: false, message: `Trebate još ${reward.cost - stats.totalXp} bodova.` };
  }
  stats.totalXp -= reward.cost;
  saveStats(stats);
  return { success: true, message: `Uživajte u: ${reward.emoji} ${reward.label}!` };
}
