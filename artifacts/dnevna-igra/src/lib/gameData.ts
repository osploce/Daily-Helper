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

export interface AppTheme {
  fontId: string;
  colorId: string;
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
  { id: "sun", emoji: "☀️" }, { id: "star", emoji: "⭐" }, { id: "flower", emoji: "🌸" },
  { id: "mountain", emoji: "⛰️" }, { id: "leaf", emoji: "🌿" }, { id: "butterfly", emoji: "🦋" },
  { id: "wave", emoji: "🌊" }, { id: "eagle", emoji: "🦅" }, { id: "trophy", emoji: "🏆" },
  { id: "lion", emoji: "🦁" }, { id: "bee", emoji: "🐝" }, { id: "hibiscus", emoji: "🌺" },
  { id: "target", emoji: "🎯" }, { id: "fox", emoji: "🦊" }, { id: "owl", emoji: "🦉" },
  { id: "rainbow", emoji: "🌈" }, { id: "moon", emoji: "🌙" }, { id: "dragon", emoji: "🐉" },
  { id: "rocket", emoji: "🚀" }, { id: "turtle", emoji: "🐢" }, { id: "parrot", emoji: "🦜" },
  { id: "wolf", emoji: "🐺" }, { id: "panda", emoji: "🐼" }, { id: "cat", emoji: "🐱" },
  { id: "dog", emoji: "🐶" }, { id: "horse", emoji: "🐴" }, { id: "unicorn", emoji: "🦄" },
  { id: "shark", emoji: "🦈" }, { id: "octopus", emoji: "🐙" }, { id: "crab", emoji: "🦀" },
  { id: "mushroom", emoji: "🍄" }, { id: "cactus", emoji: "🌵" }, { id: "snowflake", emoji: "❄️" },
  { id: "fire", emoji: "🔥" }, { id: "crystal", emoji: "💎" }, { id: "robot", emoji: "🤖" },
  { id: "alien", emoji: "👽" }, { id: "superhero", emoji: "🦸" }, { id: "wizard", emoji: "🧙" },
  { id: "crown", emoji: "👑" }, { id: "lightning", emoji: "⚡" }, { id: "comet", emoji: "☄️" },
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
  { id: "mint", label: "Metvica", value: "#ecfdf5" },
  { id: "indigo", label: "Indigo", value: "#eef2ff" },
];

export const GRADIENT_PRESETS = [
  { id: "g1", label: "Zalazak sunca", value: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
  { id: "g2", label: "Okean", value: "linear-gradient(135deg, #0093E9 0%, #80D0C7 100%)" },
  { id: "g3", label: "Šuma", value: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)" },
  { id: "g4", label: "Lavanda", value: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
  { id: "g5", label: "Zlatni sat", value: "linear-gradient(135deg, #f7971e 0%, #ffd200 100%)" },
  { id: "g6", label: "Polarna aurora", value: "linear-gradient(135deg, #43cea2 0%, #185a9d 100%)" },
  { id: "g7", label: "Ružičasti oblak", value: "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)" },
  { id: "g8", label: "Jutarnji list", value: "linear-gradient(135deg, #96fbc4 0%, #f9f586 100%)" },
  { id: "g9", label: "Noćno nebo", value: "linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)" },
  { id: "g10", label: "Jagoda", value: "linear-gradient(135deg, #fc5c7d 0%, #6a3093 100%)" },
];

export const PATTERN_PRESETS = [
  { id: "p1", label: "Točkice", value: "radial-gradient(circle, rgba(0,0,0,0.13) 1.5px, transparent 1.5px) 0 0 / 16px 16px #fef9f0" },
  { id: "p2", label: "Dijagonale", value: "repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(0,0,0,0.055) 8px, rgba(0,0,0,0.055) 9px) #fafaf8" },
  { id: "p3", label: "Rešetka", value: "repeating-linear-gradient(0deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 1px, transparent 1px, transparent 18px), repeating-linear-gradient(90deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 1px, transparent 1px, transparent 18px) #f9f9f9" },
  { id: "p4", label: "Dijamanti", value: "repeating-linear-gradient(45deg, rgba(100,100,220,0.06) 0px, rgba(100,100,220,0.06) 1px, transparent 1px, transparent 10px), repeating-linear-gradient(-45deg, rgba(100,100,220,0.06) 0px, rgba(100,100,220,0.06) 1px, transparent 1px, transparent 10px) #f5f0ff" },
  { id: "p5", label: "Valovi", value: "repeating-linear-gradient(0deg, transparent, transparent 14px, rgba(0,100,180,0.06) 14px, rgba(0,100,180,0.06) 15px) #f0f8ff" },
  { id: "p6", label: "Zvjezdice", value: "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.15) 1px, transparent 0) 0 0 / 20px 20px, radial-gradient(circle at 11px 11px, rgba(0,0,0,0.07) 1px, transparent 0) 0 0 / 20px 20px #fff9f0" },
  { id: "p7", label: "Karo", value: "repeating-linear-gradient(45deg, rgba(0,0,0,0.03) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.03) 75%, rgba(0,0,0,0.03)), repeating-linear-gradient(45deg, rgba(0,0,0,0.03) 25%, #fafafa 25%, #fafafa 75%, rgba(0,0,0,0.03) 75%, rgba(0,0,0,0.03)) 0 0 / 20px 20px" },
  { id: "p8", label: "Horizontalne pruge", value: "repeating-linear-gradient(0deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 14px) #fff8f5" },
  { id: "p9", label: "Dvostruke točke", value: "radial-gradient(circle at 10px 10px, rgba(180,100,180,0.1) 2px, transparent 2px) 0 0 / 20px 20px, radial-gradient(circle at 20px 20px, rgba(100,100,200,0.07) 1.5px, transparent 1.5px) 0 0 / 20px 20px #fdf9ff" },
  { id: "p10", label: "Mreža", value: "linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px) 0 0 / 100px 100px, 0 0 / 50px 50px, 0 0 / 10px 10px, 0 0 / 10px 10px #f8f9fa" },
];

export const PROFILE_TEXT_COLORS = [
  { id: "auto", label: "Automatski", value: "" },
  { id: "white", label: "Bijela", value: "#ffffff", swatch: "#ffffff" },
  { id: "dark", label: "Tamna", value: "#0d2b36", swatch: "#0d2b36" },
  { id: "black", label: "Crna", value: "#111111", swatch: "#111111" },
  { id: "amber", label: "Zlatna", value: "#d97706", swatch: "#d97706" },
  { id: "blue", label: "Plava", value: "#1d4ed8", swatch: "#1d4ed8" },
  { id: "green", label: "Zelena", value: "#065f46", swatch: "#065f46" },
  { id: "purple", label: "Ljubičasta", value: "#6d28d9", swatch: "#6d28d9" },
  { id: "rose", label: "Ružičasta", value: "#be123c", swatch: "#be123c" },
  { id: "orange", label: "Narančasta", value: "#c2410c", swatch: "#c2410c" },
];

export const THEME_FONTS = [
  { id: "nunito", label: "Nunito", value: "'Nunito', sans-serif" },
  { id: "quicksand", label: "Quicksand", value: "'Quicksand', sans-serif" },
  { id: "arial", label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { id: "verdana", label: "Verdana", value: "Verdana, Geneva, sans-serif" },
  { id: "trebuchet", label: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
  { id: "tahoma", label: "Tahoma", value: "Tahoma, Geneva, sans-serif" },
  { id: "georgia", label: "Georgia", value: "Georgia, 'Times New Roman', serif" },
  { id: "palatino", label: "Palatino", value: "'Palatino Linotype', Palatino, serif" },
  { id: "times", label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { id: "courier", label: "Courier New", value: "'Courier New', Courier, monospace" },
];

export const THEME_COLORS = [
  { id: "amber", label: "Zlatna", swatch: "#f59e0b", primary: "42 100% 55%", foreground: "194 82% 16%", bg: "40 33% 97%", card: "0 0% 100%" },
  { id: "ocean", label: "Oceanska", swatch: "#3b82f6", primary: "217 91% 60%", foreground: "0 0% 100%", bg: "210 40% 96%", card: "210 20% 99%" },
  { id: "forest", label: "Šumska", swatch: "#10b981", primary: "160 84% 39%", foreground: "0 0% 100%", bg: "150 30% 96%", card: "150 15% 99%" },
  { id: "lavender", label: "Lavanda", swatch: "#8b5cf6", primary: "263 70% 60%", foreground: "0 0% 100%", bg: "263 25% 97%", card: "0 0% 100%" },
  { id: "coral", label: "Koraljina", swatch: "#f43f5e", primary: "347 77% 55%", foreground: "0 0% 100%", bg: "347 30% 97%", card: "0 0% 100%" },
  { id: "orange", label: "Narančasta", swatch: "#f97316", primary: "25 95% 53%", foreground: "0 0% 100%", bg: "25 40% 97%", card: "0 0% 100%" },
  { id: "teal", label: "Tirkizna", swatch: "#14b8a6", primary: "173 80% 40%", foreground: "0 0% 100%", bg: "173 25% 96%", card: "173 10% 99%" },
  { id: "indigo", label: "Indigo", swatch: "#6366f1", primary: "239 84% 67%", foreground: "0 0% 100%", bg: "239 25% 97%", card: "0 0% 100%" },
  { id: "ruby", label: "Rubin", swatch: "#dc2626", primary: "0 72% 51%", foreground: "0 0% 100%", bg: "0 25% 97%", card: "0 0% 100%" },
  { id: "slate", label: "Neutralna", swatch: "#64748b", primary: "215 25% 35%", foreground: "0 0% 100%", bg: "215 15% 96%", card: "215 10% 99%" },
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
  { id: "red", label: "Crvena", bgClass: "bg-red-500" },
  { id: "blue", label: "Plava", bgClass: "bg-blue-500" },
  { id: "emerald", label: "Smaragdna", bgClass: "bg-emerald-600" },
  { id: "slate", label: "Siva", bgClass: "bg-slate-500" },
];

export const CUSTOM_CAT_ICONS = [
  "🏃","🎸","🎨","🎯","🎮","🎵","📚","💡","💪","🌿",
  "🍳","💰","🏠","🎁","🛠️","✈️","🌍","🐾","💬","🧘",
  "🏋️","🚴","🎭","📸","🎪","🧪","🌱","⚽","🎻","🎩",
  "🦋","🌸","🍀","🌊","🌙","⭐","☀️","🌈","🐶","🐱",
  "🍕","🍫","🍦","🌮","🍜","🍹","☕","🍰","🥗","🧁",
  "💊","🔑","📝","🎓","🏆","🪴","🧸","🪁","🛁","🔮",
  "🎲","🧩","🎬","📺","🎤","🎹","🥁","🏊","🧗","⛷️",
];

export interface RewardDef {
  id: string;
  label: string;
  emoji: string;
  cost: number;
}

export const REWARDS: RewardDef[] = [
  { id: "r01", label: "Slatkiš", emoji: "🍫", cost: 20 },
  { id: "r02", label: "Piće", emoji: "🥤", cost: 15 },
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
  { id: "r21", label: "Mali poklon sebi", emoji: "🎁", cost: 60 },
  { id: "r22", label: "Shopping", emoji: "🛍️", cost: 80 },
];
