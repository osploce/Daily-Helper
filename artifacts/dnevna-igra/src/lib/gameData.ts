export type Category = "zdravlje" | "dom" | "socijalno" | "um" | "tijelo";

export interface TaskDef {
  id: string;
  label: string;
  category: string;
  xp: number;
}

export interface BadgeDef {
  id: string;
  label: string;
  description: string;
  icon: string;
  condition: (stats: GameStats) => boolean;
}

export interface GameStats {
  totalXp: number;
  totalTasks: number;
  longestStreak: number;
  currentStreak: number;
  completedCategories: Record<string, number>;
  earnedBadges: string[];
}

export interface CustomCategoryDef {
  id: string;
  label: string;
  emoji: string;
  bgClass: string;
}

export const CATEGORIES: Record<Category, { label: string; color: string; lightBg: string; darkBg: string }> = {
  zdravlje: { label: "Zdravlje", color: "text-emerald-700", lightBg: "bg-emerald-50 border-emerald-200", darkBg: "bg-emerald-100" },
  dom: { label: "Dom", color: "text-sky-700", lightBg: "bg-sky-50 border-sky-200", darkBg: "bg-sky-100" },
  socijalno: { label: "Društvo", color: "text-orange-700", lightBg: "bg-orange-50 border-orange-200", darkBg: "bg-orange-100" },
  um: { label: "Um", color: "text-purple-700", lightBg: "bg-purple-50 border-purple-200", darkBg: "bg-purple-100" },
  tijelo: { label: "Tijelo", color: "text-rose-700", lightBg: "bg-rose-50 border-rose-200", darkBg: "bg-rose-100" },
};

export const CATEGORY_ICON_BG: Record<string, string> = {
  zdravlje: "bg-emerald-500",
  dom: "bg-sky-500",
  socijalno: "bg-orange-500",
  um: "bg-purple-500",
  tijelo: "bg-rose-500",
};

export const TASKS: TaskDef[] = [
  { id: "z1", label: "Popij 8 čaša vode", category: "zdravlje", xp: 10 },
  { id: "z2", label: "Uzmi lijek ili vitamin", category: "zdravlje", xp: 10 },
  { id: "z3", label: "Prošetaj 20 minuta", category: "zdravlje", xp: 10 },
  { id: "z5", label: "Jedi voće", category: "zdravlje", xp: 10 },
  { id: "z6", label: "Jedi povrće", category: "zdravlje", xp: 10 },

  { id: "d1", label: "Pospremi sobu", category: "dom", xp: 10 },
  { id: "d2", label: "Operi suđe", category: "dom", xp: 10 },
  { id: "d3", label: "Pripremi obrok", category: "dom", xp: 10 },
  { id: "d4", label: "Iznesi smeće", category: "dom", xp: 10 },
  { id: "d5", label: "Obriši prašinu", category: "dom", xp: 10 },

  { id: "s1", label: "Nazovi prijatelja ili obitelj", category: "socijalno", xp: 10 },
  { id: "s2", label: "Pošalji nekome poruku", category: "socijalno", xp: 10 },
  { id: "s3", label: "Razgovaraj sa susjedom", category: "socijalno", xp: 10 },
  { id: "s4", label: "Zahvali nekome danas", category: "socijalno", xp: 10 },
  { id: "s5", label: "Druži se s ljubimcem", category: "socijalno", xp: 10 },

  { id: "u1", label: "Čitaj 15 minuta", category: "um", xp: 10 },
  { id: "u2", label: "Napiši zahvalnost u dnevnik", category: "um", xp: 10 },
  { id: "u3", label: "Uradi zagonetku ili sudoku", category: "um", xp: 10 },
  { id: "u4", label: "Meditiraj 5 minuta", category: "um", xp: 10 },
  { id: "u5", label: "Duboko diši", category: "um", xp: 10 },

  { id: "t1", label: "Protegni se", category: "tijelo", xp: 10 },
  { id: "t2", label: "Vježbaj 15 minuta", category: "tijelo", xp: 10 },
  { id: "t3", label: "Idi u krevet na vrijeme", category: "tijelo", xp: 10 },
  { id: "t4", label: "Napravi pauzu", category: "tijelo", xp: 10 },
  { id: "t5", label: "Budi u prirodi", category: "tijelo", xp: 10 },
];

export const CATEGORY_BONUS_XP = 25;

export const LEVELS = [
  { min: 0, label: "Početnik" },
  { min: 100, label: "Napredni" },
  { min: 300, label: "Iskusni" },
  { min: 600, label: "Veteran" },
  { min: 1000, label: "Legenda" },
];

export function getLevel(xp: number): { label: string; nextMin: number; progress: number } {
  let level = LEVELS[0];
  let nextMin = LEVELS[1].min;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].min) {
      level = LEVELS[i];
      nextMin = LEVELS[i + 1]?.min ?? LEVELS[i].min + 500;
      break;
    }
  }
  const prevMin = level.min;
  const progress = Math.min(100, Math.round(((xp - prevMin) / (nextMin - prevMin)) * 100));
  return { label: level.label, nextMin, progress };
}

export const BADGES: BadgeDef[] = [
  { id: "first_step", label: "Prvi korak", description: "Završi prvu dnevnu zadaću", icon: "star", condition: (s) => s.totalTasks >= 1 },
  { id: "ten_tasks", label: "Vrijedan radnik", description: "Završi ukupno 10 zadaća", icon: "check-circle", condition: (s) => s.totalTasks >= 10 },
  { id: "fifty_tasks", label: "Marljivi heroj", description: "Završi ukupno 50 zadaća", icon: "award", condition: (s) => s.totalTasks >= 50 },
  { id: "hundred_tasks", label: "100% posvećen", description: "Završi ukupno 100 zadaća", icon: "trophy", condition: (s) => s.totalTasks >= 100 },
  { id: "streak_3", label: "Konstanta", description: "3 dana zaredom", icon: "flame", condition: (s) => s.longestStreak >= 3 },
  { id: "streak_7", label: "Sedmica", description: "7 dana zaredom", icon: "zap", condition: (s) => s.longestStreak >= 7 },
  { id: "streak_30", label: "Mjesec dana", description: "30 dana zaredom", icon: "crown", condition: (s) => s.longestStreak >= 30 },
  { id: "health_hero", label: "Zdravstveni heroj", description: "Završi kategoriju Zdravlje 5 puta", icon: "heart", condition: (s) => (s.completedCategories.zdravlje ?? 0) >= 5 },
  { id: "social_butterfly", label: "Društveni tip", description: "Završi kategoriju Društvo 5 puta", icon: "users", condition: (s) => (s.completedCategories.socijalno ?? 0) >= 5 },
  { id: "home_master", label: "Majstor doma", description: "Završi kategoriju Dom 5 puta", icon: "home", condition: (s) => (s.completedCategories.dom ?? 0) >= 5 },
  { id: "mind_master", label: "Mudrac", description: "Završi kategoriju Um 5 puta", icon: "brain", condition: (s) => (s.completedCategories.um ?? 0) >= 5 },
  { id: "body_master", label: "Sportaš", description: "Završi kategoriju Tijelo 5 puta", icon: "activity", condition: (s) => (s.completedCategories.tijelo ?? 0) >= 5 },
  { id: "xp_500", label: "Mitski", description: "Postigni 500 bodova", icon: "briefcase", condition: (s) => s.totalXp >= 500 },
  { id: "legend", label: "Legenda", description: "Postigni 1000 bodova", icon: "gem", condition: (s) => s.totalXp >= 1000 },
];

export const AVATAR_OPTIONS = [
  { id: "sun", emoji: "☀️", label: "Sunce" },
  { id: "star", emoji: "⭐", label: "Zvijezda" },
  { id: "flower", emoji: "🌸", label: "Cvijet" },
  { id: "mountain", emoji: "⛰️", label: "Planina" },
  { id: "leaf", emoji: "🌿", label: "List" },
  { id: "butterfly", emoji: "🦋", label: "Leptir" },
  { id: "wave", emoji: "🌊", label: "Talas" },
  { id: "eagle", emoji: "🦅", label: "Orao" },
  { id: "trophy", emoji: "🏆", label: "Trofej" },
  { id: "lion", emoji: "🦁", label: "Lav" },
  { id: "bee", emoji: "🐝", label: "Pčela" },
  { id: "hibiscus", emoji: "🌺", label: "Hibiskus" },
  { id: "target", emoji: "🎯", label: "Meta" },
  { id: "fox", emoji: "🦊", label: "Lisica" },
  { id: "owl", emoji: "🦉", label: "Sova" },
  { id: "rainbow", emoji: "🌈", label: "Duga" },
  { id: "moon", emoji: "🌙", label: "Mjesec" },
  { id: "dragon", emoji: "🐉", label: "Zmaj" },
  { id: "rocket", emoji: "🚀", label: "Raketa" },
  { id: "turtle", emoji: "🐢", label: "Kornjača" },
];

export const BG_PRESETS = [
  { id: "cream", label: "Krema", value: "#faf8f4" },
  { id: "sky", label: "Nebo", value: "#e0f2fe" },
  { id: "sage", label: "Šalfija", value: "#dcfce7" },
  { id: "lavender", label: "Lavanda", value: "#f3e8ff" },
  { id: "peach", label: "Breskva", value: "#fff7ed" },
  { id: "rose", label: "Ruža", value: "#fff1f2" },
  { id: "slate", label: "Škriljevac", value: "#f1f5f9" },
  { id: "warm", label: "Topla", value: "#fffbeb" },
];

export interface RewardDef {
  id: string;
  label: string;
  emoji: string;
  cost: number;
}

export const REWARDS: RewardDef[] = [
  { id: "r01", label: "Slatkiš", emoji: "🍫", cost: 20 },
  { id: "r02", label: "Piće", emoji: "☕", cost: 15 },
  { id: "r03", label: "Šetnja u prirodi", emoji: "🌿", cost: 25 },
  { id: "r04", label: "Glazbena večer", emoji: "🎵", cost: 35 },
  { id: "r05", label: "Igranje igara", emoji: "🎮", cost: 40 },
  { id: "r06", label: "Pogledaj seriju", emoji: "📺", cost: 40 },
  { id: "r07", label: "Opuštajuća kupka", emoji: "🛁", cost: 30 },
  { id: "r08", label: "Dulje spavanje", emoji: "🛌", cost: 50 },
  { id: "r09", label: "Filmska večer", emoji: "🎬", cost: 50 },
  { id: "r10", label: "Omiljeni obrok", emoji: "🍕", cost: 60 },
  { id: "r11", label: "Nova knjiga", emoji: "📚", cost: 70 },
  { id: "r12", label: "Dan bez obaveza", emoji: "🧘", cost: 100 },
  { id: "r13", label: "Sladoled", emoji: "🍦", cost: 15 },
  { id: "r14", label: "Jutarnji izlazak", emoji: "🌅", cost: 20 },
  { id: "r15", label: "Društvena igra", emoji: "🎲", cost: 30 },
  { id: "r16", label: "Vožnja bicikla", emoji: "🚴", cost: 35 },
  { id: "r17", label: "Kreativno stvaranje", emoji: "🎨", cost: 35 },
  { id: "r18", label: "Pečenje kolača", emoji: "🧁", cost: 45 },
  { id: "r19", label: "Kupanje / plivanje", emoji: "🏊", cost: 45 },
  { id: "r20", label: "Manikura / pedikura", emoji: "💅", cost: 50 },
  { id: "r21", label: "Mali poklon sebi", emoji: "🎁", cost: 60 },
  { id: "r22", label: "Shopping", emoji: "🛍️", cost: 80 },
];

export const CUSTOM_CAT_BG_OPTIONS = [
  { id: "violet", label: "Ljubičasta", bgClass: "bg-violet-500" },
  { id: "teal", label: "Tirkizna", bgClass: "bg-teal-500" },
  { id: "amber", label: "Jantarna", bgClass: "bg-amber-500" },
  { id: "pink", label: "Roze", bgClass: "bg-pink-500" },
  { id: "indigo", label: "Indigo", bgClass: "bg-indigo-500" },
  { id: "lime", label: "Vapno", bgClass: "bg-lime-600" },
  { id: "cyan", label: "Cijan", bgClass: "bg-cyan-500" },
  { id: "fuchsia", label: "Fuksija", bgClass: "bg-fuchsia-500" },
];
