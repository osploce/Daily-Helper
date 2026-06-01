import { GameStats, TASKS, CATEGORY_BONUS_XP, BADGES, TaskDef, REWARDS, RewardDef, CustomCategoryDef, AppTheme } from "./gameData";

// ── USER ACCOUNTS ─────────────────────────────────────────────────────────────

export interface UserAccount {
  id: string;
  name: string;
  password: string;
  avatarId: string;
}

interface AccountsStore {
  users: UserAccount[];
  currentUserId: string | null;
}

const ACCOUNTS_KEY = "dnevna_igra_accounts";

function getAccountsStore(): AccountsStore {
  const raw = localStorage.getItem(ACCOUNTS_KEY);
  if (raw) { try { return JSON.parse(raw) as AccountsStore; } catch { /* ignore */ } }
  return { users: [], currentUserId: null };
}

function saveAccountsStore(store: AccountsStore) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(store));
}

function pfx(): string {
  const uid = getAccountsStore().currentUserId;
  if (!uid || uid === "default") return "dnevna_igra";
  return `dnevna_igra_${uid}`;
}

function sk(k: string): string { return `${pfx()}_${k}`; }

export function listUsers(): UserAccount[] { return getAccountsStore().users; }

export function getCurrentUser(): UserAccount | null {
  const store = getAccountsStore();
  if (!store.currentUserId) return null;
  return store.users.find((u) => u.id === store.currentUserId) ?? null;
}

export function migrateExistingUser(): boolean {
  const store = getAccountsStore();
  if (store.users.length > 0) return false;
  const existingName = localStorage.getItem("dnevna_igra_name");
  if (!existingName) return false;
  const user: UserAccount = { id: "default", name: existingName, password: "", avatarId: localStorage.getItem("dnevna_igra_avatar") ?? "sun" };
  store.users = [user];
  store.currentUserId = "default";
  saveAccountsStore(store);
  return true;
}

export function addUser(name: string, password: string, avatarId: string): UserAccount {
  const store = getAccountsStore();
  const isFirst = store.users.length === 0;
  const id = isFirst ? "default" : `u${Date.now()}`;
  const user: UserAccount = { id, name, password, avatarId };
  store.users.push(user);
  store.currentUserId = id;
  saveAccountsStore(store);
  return user;
}

export function loginAsUser(userId: string, password: string): boolean {
  const store = getAccountsStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) return false;
  if (user.password && user.password !== password) return false;
  store.currentUserId = userId;
  saveAccountsStore(store);
  return true;
}

export function logoutUser() {
  const store = getAccountsStore();
  store.currentUserId = null;
  saveAccountsStore(store);
}

export function updateUserAccount(userId: string, changes: Partial<Pick<UserAccount, "name" | "password" | "avatarId">>) {
  const store = getAccountsStore();
  const user = store.users.find((u) => u.id === userId);
  if (user) Object.assign(user, changes);
  saveAccountsStore(store);
}

export function deleteUser(userId: string) {
  const store = getAccountsStore();
  store.users = store.users.filter((u) => u.id !== userId);
  if (store.currentUserId === userId) {
    store.currentUserId = store.users[0]?.id ?? null;
  }
  saveAccountsStore(store);
}

// ── PROFILE ───────────────────────────────────────────────────────────────────

export interface ProfileBackground {
  type: "color" | "gradient" | "pattern" | "image";
  value: string;
}

export function getPlayerName(): string | null { return localStorage.getItem(sk("name")); }
export function setPlayerName(name: string) { localStorage.setItem(sk("name"), name); }

export function getAvatar(): string { return localStorage.getItem(sk("avatar")) ?? "sun"; }
export function setAvatar(id: string) { localStorage.setItem(sk("avatar"), id); }

export function getCustomAvatarImg(): string | null { return localStorage.getItem(sk("custom_avatar")); }
export function setCustomAvatarImg(base64: string) { localStorage.setItem(sk("custom_avatar"), base64); }

export function getProfileBackground(): ProfileBackground {
  const raw = localStorage.getItem(sk("profile_bg"));
  if (raw) { try { return JSON.parse(raw) as ProfileBackground; } catch { /* ignore */ } }
  return { type: "color", value: "#faf8f4" };
}
export function setProfileBackground(bg: ProfileBackground) {
  localStorage.setItem(sk("profile_bg"), JSON.stringify(bg));
}

export function getProfileTextColor(): string {
  return localStorage.getItem(sk("profile_text_color")) ?? "";
}
export function setProfileTextColor(color: string) {
  localStorage.setItem(sk("profile_text_color"), color);
}

// ── THEME ─────────────────────────────────────────────────────────────────────

export function getAppTheme(): AppTheme {
  const raw = localStorage.getItem(sk("theme"));
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<AppTheme>;
      return { fontId: "nunito", colorId: "amber", fontSizeId: "16", ...parsed };
    } catch { /* ignore */ }
  }
  return { fontId: "nunito", colorId: "amber", fontSizeId: "16" };
}
export function setAppTheme(theme: AppTheme) {
  localStorage.setItem(sk("theme"), JSON.stringify(theme));
}

// ── STATS ─────────────────────────────────────────────────────────────────────

export function getStats(): GameStats {
  const raw = localStorage.getItem(sk("stats"));
  if (raw) { try { return JSON.parse(raw) as GameStats; } catch { /* ignore */ } }
  return {
    totalXp: 0, totalTasks: 0, longestStreak: 0, currentStreak: 0,
    completedCategories: { zdravlje: 0, dom: 0, socijalno: 0, um: 0, tijelo: 0 },
    earnedBadges: [],
  };
}
export function saveStats(stats: GameStats) {
  localStorage.setItem(sk("stats"), JSON.stringify(stats));
}

// ── TASKS ─────────────────────────────────────────────────────────────────────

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
  xpOverrides?: Record<string, number>;
}

function getOverrides(): TaskOverrides {
  const raw = localStorage.getItem(sk("task_overrides"));
  if (raw) { try { return JSON.parse(raw) as TaskOverrides; } catch { /* ignore */ } }
  return { deletedIds: [], editedLabels: {}, customTasks: [] };
}
function saveOverrides(o: TaskOverrides) {
  localStorage.setItem(sk("task_overrides"), JSON.stringify(o));
}

// ── BUILT-IN CATEGORY OVERRIDES ───────────────────────────────────────────────

interface BuiltInCatOverride { label?: string; icon?: string; deleted?: boolean; }

function getBuiltInCatOverrides(): Record<string, BuiltInCatOverride> {
  const raw = localStorage.getItem(sk("builtin_cat_overrides"));
  if (raw) { try { return JSON.parse(raw) as Record<string, BuiltInCatOverride>; } catch { /* ignore */ } }
  return {};
}
function saveBuiltInCatOverrides(o: Record<string, BuiltInCatOverride>) {
  localStorage.setItem(sk("builtin_cat_overrides"), JSON.stringify(o));
}

export function getDeletedBuiltInCategories(): string[] {
  const o = getBuiltInCatOverrides();
  return Object.entries(o).filter(([, v]) => v.deleted).map(([k]) => k);
}

export function getBuiltInCategoryLabel(catId: string): string | null {
  return getBuiltInCatOverrides()[catId]?.label ?? null;
}

export function renameBuiltInCategory(catId: string, label: string) {
  const o = getBuiltInCatOverrides();
  o[catId] = { ...(o[catId] ?? {}), label };
  saveBuiltInCatOverrides(o);
}

export function getBuiltInCategoryIcon(catId: string): string | null {
  return getBuiltInCatOverrides()[catId]?.icon ?? null;
}

export function setBuiltInCategoryIcon(catId: string, icon: string) {
  const o = getBuiltInCatOverrides();
  o[catId] = { ...(o[catId] ?? {}), icon };
  saveBuiltInCatOverrides(o);
}

export function deleteBuiltInCategory(catId: string) {
  const o = getBuiltInCatOverrides();
  o[catId] = { ...(o[catId] ?? {}), deleted: true };
  saveBuiltInCatOverrides(o);
  // also hide all predefined tasks in this category
  const ov = getOverrides();
  for (const t of TASKS) {
    if (t.category === catId && !ov.deletedIds.includes(t.id)) ov.deletedIds.push(t.id);
  }
  saveOverrides(ov);
}

export function getEffectiveTasks(): TaskDef[] {
  const o = getOverrides();
  const deletedCats = getDeletedBuiltInCategories();
  const predefined = TASKS
    .filter((t) => !o.deletedIds.includes(t.id) && !deletedCats.includes(t.category))
    .map((t) => ({
      ...t,
      label: o.editedLabels[t.id] ?? t.label,
      xp: (o.xpOverrides ?? {})[t.id] ?? t.xp,
    }));
  return [...predefined, ...o.customTasks];
}

export function addCustomTask(label: string, category: string, xp = 10): CustomTask {
  const o = getOverrides();
  const task: CustomTask = { id: `custom_${Date.now()}`, label, category, xp };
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

export function editTaskXp(taskId: string, xp: number) {
  const o = getOverrides();
  if (taskId.startsWith("custom_")) {
    const t = o.customTasks.find((t) => t.id === taskId);
    if (t) t.xp = xp;
  } else {
    if (!o.xpOverrides) o.xpOverrides = {};
    o.xpOverrides[taskId] = xp;
  }
  saveOverrides(o);
}

// ── CUSTOM CATEGORIES ─────────────────────────────────────────────────────────

export function getCustomCategories(): CustomCategoryDef[] {
  const raw = localStorage.getItem(sk("custom_cats"));
  if (raw) { try { return JSON.parse(raw) as CustomCategoryDef[]; } catch { /* ignore */ } }
  return [];
}
export function addCustomCategory(label: string, emoji: string, bgClass: string): CustomCategoryDef {
  const cats = getCustomCategories();
  const cat: CustomCategoryDef = { id: `cat_${Date.now()}`, label, emoji, bgClass };
  cats.push(cat);
  localStorage.setItem(sk("custom_cats"), JSON.stringify(cats));
  return cat;
}
export function renameCustomCategory(id: string, label: string) {
  const cats = getCustomCategories();
  const cat = cats.find((c) => c.id === id);
  if (cat) cat.label = label;
  localStorage.setItem(sk("custom_cats"), JSON.stringify(cats));
}

export function editCustomCategoryIcon(id: string, emoji: string) {
  const cats = getCustomCategories();
  const cat = cats.find((c) => c.id === id);
  if (cat) cat.emoji = emoji;
  localStorage.setItem(sk("custom_cats"), JSON.stringify(cats));
}
export function deleteCustomCategory(id: string) {
  const cats = getCustomCategories().filter((c) => c.id !== id);
  localStorage.setItem(sk("custom_cats"), JSON.stringify(cats));
  const o = getOverrides();
  o.customTasks = o.customTasks.filter((t) => t.category !== id);
  saveOverrides(o);
}

// ── DAY HISTORY ───────────────────────────────────────────────────────────────

export interface DayRecord {
  date: string;
  completed: number;
  total: number;
  xpEarned: number;
}

function todayStr(): string { return new Date().toISOString().slice(0, 10); }

export function getDayHistory(): DayRecord[] {
  const raw = localStorage.getItem(sk("history"));
  if (raw) { try { return JSON.parse(raw) as DayRecord[]; } catch { /* ignore */ } }
  return [];
}
function saveDayHistory(history: DayRecord[]) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 365);
  const cutoffStr = cutoff.toISOString().slice(0, 10);
  localStorage.setItem(sk("history"), JSON.stringify(history.filter((r) => r.date >= cutoffStr)));
}
function recordTodayProgress(completed: string[], effective: TaskDef[]) {
  const date = todayStr();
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
  const storedDate = localStorage.getItem(sk("today_date"));
  if (storedDate !== todayStr()) {
    localStorage.setItem(sk("today_date"), todayStr());
    localStorage.setItem(sk("today_completed"), JSON.stringify([]));
    return [];
  }
  const raw = localStorage.getItem(sk("today_completed"));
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
  localStorage.setItem(sk("today_completed"), JSON.stringify(newCompleted));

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
    const lastDate = localStorage.getItem(sk("streak_date"));
    const today = todayStr();
    if (lastDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().slice(0, 10);
      if (lastDate === yesterdayStr) stats.currentStreak += 1;
      else stats.currentStreak = 1;
      stats.longestStreak = Math.max(stats.longestStreak, stats.currentStreak);
      localStorage.setItem(sk("streak_date"), today);
    }
  }
}

function addBadgeHistoryRecord(badge: { id: string; label: string; icon: string }) {
  const now = new Date();
  const date = now.toLocaleDateString("hr-HR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const record: BadgeHistoryRecord = { badgeId: badge.id, label: badge.label, icon: badge.icon, date, timestamp: Date.now() };
  const history = getBadgeHistory();
  history.push(record);
  localStorage.setItem(sk("badge_history"), JSON.stringify(history));
}

function checkBadges(stats: GameStats): string[] {
  const newBadges: string[] = [];
  for (const badge of BADGES) {
    if (!stats.earnedBadges.includes(badge.id) && badge.condition(stats)) {
      stats.earnedBadges.push(badge.id);
      newBadges.push(badge.id);
      addBadgeHistoryRecord(badge);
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

// ── REWARDS ───────────────────────────────────────────────────────────────────

interface RewardOverrides {
  deletedIds: string[];
  edited: Record<string, { label?: string; emoji?: string; cost?: number }>;
  customRewards: RewardDef[];
}

function getRewardOverrides(): RewardOverrides {
  const raw = localStorage.getItem(sk("reward_overrides"));
  if (raw) { try { return JSON.parse(raw) as RewardOverrides; } catch { /* ignore */ } }
  return { deletedIds: [], edited: {}, customRewards: [] };
}
function saveRewardOverrides(o: RewardOverrides) {
  localStorage.setItem(sk("reward_overrides"), JSON.stringify(o));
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
  if (rewardId.startsWith("cr_")) o.customRewards = o.customRewards.filter((r) => r.id !== rewardId);
  else if (!o.deletedIds.includes(rewardId)) o.deletedIds.push(rewardId);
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

// ── BADGE OVERRIDES ───────────────────────────────────────────────────────────

export interface CustomBadgeDef {
  id: string;
  label: string;
  description: string;
  icon: string;
}

interface BadgeOverrides {
  customizations: Record<string, { label?: string; description?: string; icon?: string }>;
  deletedBuiltIn: string[];
  customBadges: CustomBadgeDef[];
  earnedCustom: string[];
}

function getBadgeOverrides(): BadgeOverrides {
  const raw = localStorage.getItem(sk("badge_overrides"));
  if (raw) { try { return JSON.parse(raw) as BadgeOverrides; } catch { /* ignore */ } }
  return { customizations: {}, deletedBuiltIn: [], customBadges: [], earnedCustom: [] };
}
function saveBadgeOverrides(o: BadgeOverrides) {
  localStorage.setItem(sk("badge_overrides"), JSON.stringify(o));
}

export function getBadgeCustomization(id: string): { label?: string; description?: string; icon?: string } {
  return getBadgeOverrides().customizations[id] ?? {};
}

export function getDeletedBuiltInBadges(): string[] {
  return getBadgeOverrides().deletedBuiltIn;
}

export function customizeBadge(id: string, label: string, description: string, icon?: string) {
  const o = getBadgeOverrides();
  o.customizations[id] = { label, description, ...(icon !== undefined ? { icon } : {}) };
  saveBadgeOverrides(o);
}

export function deleteBuiltInBadge(id: string) {
  const o = getBadgeOverrides();
  if (!o.deletedBuiltIn.includes(id)) o.deletedBuiltIn.push(id);
  saveBadgeOverrides(o);
}

export function getCustomBadges(): CustomBadgeDef[] {
  return getBadgeOverrides().customBadges;
}

export function addCustomBadge(label: string, description: string, icon: string): CustomBadgeDef {
  const o = getBadgeOverrides();
  const badge: CustomBadgeDef = { id: `cbadge_${Date.now()}`, label, description, icon };
  o.customBadges.push(badge);
  saveBadgeOverrides(o);
  return badge;
}

export function deleteCustomBadge(id: string) {
  const o = getBadgeOverrides();
  o.customBadges = o.customBadges.filter((b) => b.id !== id);
  o.earnedCustom = o.earnedCustom.filter((eid) => eid !== id);
  saveBadgeOverrides(o);
}

export function customizeCustomBadge(id: string, label: string, description: string, icon?: string) {
  const o = getBadgeOverrides();
  const b = o.customBadges.find((b) => b.id === id);
  if (b) { b.label = label; b.description = description; if (icon !== undefined) b.icon = icon; }
  saveBadgeOverrides(o);
}

export function getEarnedCustomBadges(): string[] {
  return getBadgeOverrides().earnedCustom;
}

export function toggleCustomBadgeEarned(id: string) {
  const o = getBadgeOverrides();
  if (o.earnedCustom.includes(id)) o.earnedCustom = o.earnedCustom.filter((e) => e !== id);
  else o.earnedCustom.push(id);
  saveBadgeOverrides(o);
}

// ── REDEMPTION HISTORY ────────────────────────────────────────────────────────

export interface RedemptionRecord {
  id: string;
  rewardId: string;
  rewardLabel: string;
  rewardEmoji: string;
  cost: number;
  date: string;          // "DD.MM.YYYY"
  isoDate: string;       // "YYYY-MM-DD" for sorting
  timestamp: number;
}

export interface BadgeHistoryRecord {
  badgeId: string;
  label: string;
  icon: string;
  date: string;
  timestamp: number;
}

export function getBadgeHistory(): BadgeHistoryRecord[] {
  const raw = localStorage.getItem(sk("badge_history"));
  if (raw) { try { return JSON.parse(raw) as BadgeHistoryRecord[]; } catch { /* ignore */ } }
  return [];
}

export function getRedemptionHistory(): RedemptionRecord[] {
  const raw = localStorage.getItem(sk("redemptions"));
  if (raw) { try { return JSON.parse(raw) as RedemptionRecord[]; } catch { /* ignore */ } }
  return [];
}

function addRedemptionRecord(reward: RewardDef) {
  const now = new Date();
  const isoDate = now.toISOString().slice(0, 10);
  const date = now.toLocaleDateString("hr-HR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const record: RedemptionRecord = {
    id: `red_${Date.now()}`,
    rewardId: reward.id,
    rewardLabel: reward.label,
    rewardEmoji: reward.emoji,
    cost: reward.cost,
    date,
    isoDate,
    timestamp: Date.now(),
  };
  const history = getRedemptionHistory();
  history.push(record);
  localStorage.setItem(sk("redemptions"), JSON.stringify(history));
}

export function editRedemptionRecord(recordId: string, label: string, emoji: string): void {
  const history = getRedemptionHistory();
  const idx = history.findIndex((r) => r.id === recordId);
  if (idx < 0) return;
  history[idx] = { ...history[idx], rewardLabel: label, rewardEmoji: emoji };
  localStorage.setItem(sk("redemptions"), JSON.stringify(history));
}

export function deleteRedemptionRecord(recordId: string): void {
  const history = getRedemptionHistory();
  const record = history.find((r) => r.id === recordId);
  if (!record) return;
  const updated = history.filter((r) => r.id !== recordId);
  localStorage.setItem(sk("redemptions"), JSON.stringify(updated));
  const stats = getStats();
  stats.totalXp += record.cost ?? 0;
  saveStats(stats);
}

export function redeemReward(rewardId: string): { success: boolean; message: string } {
  const rewards = getEffectiveRewards();
  const reward = rewards.find((r) => r.id === rewardId);
  if (!reward) return { success: false, message: "Nagrada nije pronađena." };
  const stats = getStats();
  if (stats.totalXp < reward.cost) return { success: false, message: `Trebate još ${reward.cost - stats.totalXp} bodova.` };
  stats.totalXp -= reward.cost;
  saveStats(stats);
  addRedemptionRecord(reward);
  return { success: true, message: `Uživajte u: ${reward.emoji} ${reward.label}!` };
}
