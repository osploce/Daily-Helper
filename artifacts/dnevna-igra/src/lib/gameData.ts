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
  fontSizeId: string;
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
  { id: "z1", label: "Popij 8 čaša vode.", category: "zdravlje", xp: 10 },
  { id: "z2", label: "Uzmi lijek ili vitamin.", category: "zdravlje", xp: 10 },
  { id: "z3", label: "Prošetaj 20 minuta.", category: "zdravlje", xp: 10 },
  { id: "z5", label: "Jedi voće.", category: "zdravlje", xp: 10 },
  { id: "z6", label: "Jedi povrće.", category: "zdravlje", xp: 10 },
  { id: "d1", label: "Pospremi sobu.", category: "dom", xp: 10 },
  { id: "d2", label: "Operi suđe.", category: "dom", xp: 10 },
  { id: "d3", label: "Pripremi obrok.", category: "dom", xp: 10 },
  { id: "d4", label: "Iznesi smeće.", category: "dom", xp: 10 },
  { id: "d5", label: "Obriši prašinu.", category: "dom", xp: 10 },
  { id: "s1", label: "Nazovi prijatelja ili obitelj.", category: "socijalno", xp: 10 },
  { id: "s2", label: "Pošalji nekome poruku.", category: "socijalno", xp: 10 },
  { id: "s3", label: "Razgovaraj sa susjedom.", category: "socijalno", xp: 10 },
  { id: "s4", label: "Zahvali nekome danas.", category: "socijalno", xp: 10 },
  { id: "s5", label: "Druži se s ljubimcem.", category: "socijalno", xp: 10 },
  { id: "u1", label: "Čitaj 15 minuta.", category: "um", xp: 10 },
  { id: "u2", label: "Napiši zahvalnost u dnevnik.", category: "um", xp: 10 },
  { id: "u3", label: "Uradi zagonetku ili sudoku.", category: "um", xp: 10 },
  { id: "u4", label: "Meditiraj 5 minuta.", category: "um", xp: 10 },
  { id: "u5", label: "Duboko diši.", category: "um", xp: 10 },
  { id: "t1", label: "Protegni se.", category: "tijelo", xp: 10 },
  { id: "t2", label: "Vježbaj 15 minuta.", category: "tijelo", xp: 10 },
  { id: "t3", label: "Idi u krevet na vrijeme.", category: "tijelo", xp: 10 },
  { id: "t4", label: "Napravi pauzu.", category: "tijelo", xp: 10 },
  { id: "t5", label: "Budi u prirodi.", category: "tijelo", xp: 10 },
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
  { id: "first_step", label: "Prvi korak", description: "Završi prvu dnevnu zadaću.", icon: "star", condition: (s) => s.totalTasks >= 1 },
  { id: "streak_2", label: "Dva dana zaredom", description: "2 dana zaredom.", icon: "flame", condition: (s) => s.longestStreak >= 2 },
  { id: "xp_50", label: "Prvih 50", description: "Skupljeno 50 bodova.", icon: "sparkles", condition: (s) => s.totalXp >= 50 },
  { id: "first_cat", label: "Cjelovit", description: "Završi sve zadatke u jednoj kategoriji.", icon: "shield", condition: (s) => Object.values(s.completedCategories).some((v) => (v ?? 0) >= 1) },
  { id: "ten_tasks", label: "Vrijedan radnik", description: "Završi ukupno 10 zadaća.", icon: "check-circle", condition: (s) => s.totalTasks >= 10 },
  { id: "streak_3", label: "Konstanta", description: "3 dana zaredom.", icon: "flame", condition: (s) => s.longestStreak >= 3 },
  { id: "health_hero", label: "Zdravstveni heroj", description: "Završi kategoriju Zdravlje 5 puta.", icon: "heart", condition: (s) => (s.completedCategories.zdravlje ?? 0) >= 5 },
  { id: "social_butterfly", label: "Društveni tip", description: "Završi kategoriju Društvo 5 puta.", icon: "users", condition: (s) => (s.completedCategories.socijalno ?? 0) >= 5 },
  { id: "home_master", label: "Majstor doma", description: "Završi kategoriju Dom 5 puta.", icon: "home", condition: (s) => (s.completedCategories.dom ?? 0) >= 5 },
  { id: "mind_master", label: "Mudrac", description: "Završi kategoriju Um 5 puta.", icon: "brain", condition: (s) => (s.completedCategories.um ?? 0) >= 5 },
  { id: "body_master", label: "Sportaš", description: "Završi kategoriju Tijelo 5 puta.", icon: "activity", condition: (s) => (s.completedCategories.tijelo ?? 0) >= 5 },
  { id: "xp_200", label: "Na putu!", description: "Skupljeno 200 bodova.", icon: "star", condition: (s) => s.totalXp >= 200 },
  { id: "fifty_tasks", label: "Marljivi heroj", description: "Završi ukupno 50 zadaća.", icon: "award", condition: (s) => s.totalTasks >= 50 },
  { id: "streak_7", label: "Sedmica", description: "7 dana zaredom.", icon: "zap", condition: (s) => s.longestStreak >= 7 },
  { id: "hundred_tasks", label: "100% posvećen", description: "Završi ukupno 100 zadaća.", icon: "trophy", condition: (s) => s.totalTasks >= 100 },
  { id: "xp_500", label: "Mitski", description: "Skupljeno 500 bodova.", icon: "briefcase", condition: (s) => s.totalXp >= 500 },
  { id: "streak_14", label: "Dva tjedna", description: "14 dana zaredom.", icon: "rocket", condition: (s) => s.longestStreak >= 14 },
  { id: "tasks_200", label: "Neumorni", description: "Završi ukupno 200 zadaća.", icon: "trophy", condition: (s) => s.totalTasks >= 200 },
  { id: "streak_30", label: "Mjesec dana", description: "30 dana zaredom.", icon: "crown", condition: (s) => s.longestStreak >= 30 },
  { id: "legend", label: "Legenda", description: "Skupljeno 1000 bodova.", icon: "gem", condition: (s) => s.totalXp >= 1000 },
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
  { id: "sunflower", emoji: "🌻" }, { id: "flamingo", emoji: "🦩" }, { id: "peacock", emoji: "🦚" },
  { id: "dolphin", emoji: "🐬" }, { id: "penguin", emoji: "🐧" }, { id: "clover", emoji: "🍀" },
  { id: "otter", emoji: "🦦" }, { id: "frog", emoji: "🐸" },
  { id: "bunny", emoji: "🐰" }, { id: "hamster", emoji: "🐹" },
  { id: "cow", emoji: "🐮" }, { id: "pig", emoji: "🐷" },
  { id: "tiger", emoji: "🐯" }, { id: "monkey", emoji: "🐵" },
  { id: "dino1", emoji: "🦕" }, { id: "dino2", emoji: "🦖" },
  { id: "chipmunk", emoji: "🐿️" }, { id: "hedgehog", emoji: "🦔" },
  { id: "bear", emoji: "🐻" }, { id: "polarb", emoji: "🐻‍❄️" },
  { id: "chick", emoji: "🐥" }, { id: "duck", emoji: "🦆" },
  { id: "horse2", emoji: "🦓" }, { id: "giraffe", emoji: "🦒" },
  { id: "elephant", emoji: "🐘" }, { id: "hippo", emoji: "🦛" },
  { id: "cat2", emoji: "🐈" }, { id: "dog2", emoji: "🐕" },
  { id: "balloon", emoji: "🎈" }, { id: "lollipop", emoji: "🍭" },
  { id: "carousel", emoji: "🎠" }, { id: "castle", emoji: "🏰" },
  { id: "bow", emoji: "🎀" }, { id: "girl", emoji: "👧" },
  { id: "boy", emoji: "👦" }, { id: "baby", emoji: "👶" },
  { id: "icecream", emoji: "🍦" }, { id: "candy", emoji: "🍬" },
  { id: "cake", emoji: "🎂" }, { id: "cupcake", emoji: "🧁" },
  { id: "kite", emoji: "🪁" }, { id: "teddy", emoji: "🧸" },
  { id: "bubbles", emoji: "🫧" }, { id: "yoyo", emoji: "🪀" },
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
  { id: "g11", label: "Ledenjak", value: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)" },
  { id: "g12", label: "Vulkan", value: "linear-gradient(135deg, #f12711 0%, #f5af19 100%)" },
];

export const PATTERN_PRESETS = [
  { id: "p1", label: "Točkice", value: "radial-gradient(circle, rgba(0,0,0,0.13) 1.5px, transparent 1.5px) 0 0 / 16px 16px #fef9f0" },
  { id: "p2", label: "Dijagonale", value: "repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(0,0,0,0.055) 8px, rgba(0,0,0,0.055) 9px) #fafaf8" },
  { id: "p3", label: "Rešetka", value: "repeating-linear-gradient(0deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 1px, transparent 1px, transparent 18px), repeating-linear-gradient(90deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 1px, transparent 1px, transparent 18px) #f9f9f9" },
  { id: "p4", label: "Dijamanti", value: "repeating-linear-gradient(45deg, rgba(100,100,220,0.06) 0px, rgba(100,100,220,0.06) 1px, transparent 1px, transparent 10px), repeating-linear-gradient(-45deg, rgba(100,100,220,0.06) 0px, rgba(100,100,220,0.06) 1px, transparent 1px, transparent 10px) #f5f0ff" },
  { id: "p5", label: "Valovi", value: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='20'%3E%3Cpath d='M0 10 Q30 0 60 10 Q90 20 120 10' stroke='%230064b4' stroke-opacity='0.14' fill='none' stroke-width='1.8'/%3E%3C/svg%3E\") 0 0 / 120px 20px repeat #f0f8ff" },
  { id: "p6", label: "Zvjezdice", value: "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.15) 1px, transparent 0) 0 0 / 20px 20px, radial-gradient(circle at 11px 11px, rgba(0,0,0,0.07) 1px, transparent 0) 0 0 / 20px 20px #fff9f0" },
  { id: "p7", label: "Trokuti", value: "linear-gradient(60deg, rgba(100,100,200,0.07) 25%, transparent 25%) 0 0 / 20px 35px, linear-gradient(-60deg, rgba(100,100,200,0.07) 25%, transparent 25%) 0 0 / 20px 35px, linear-gradient(60deg, rgba(100,100,200,0.07) 25%, transparent 25%) 10px 17px / 20px 35px, linear-gradient(-60deg, rgba(100,100,200,0.07) 25%, transparent 25%) 10px 17px / 20px 35px #f5f3ff" },
  { id: "p8", label: "Crte", value: "repeating-linear-gradient(0deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 14px) #fff8f5" },
  { id: "p9", label: "Pruge", value: "radial-gradient(ellipse 100% 55% at 50% 0%, rgba(0,150,100,0.09) 0%, transparent 80%) 0 0 / 30px 15px, radial-gradient(ellipse 100% 55% at 50% 0%, rgba(0,150,100,0.09) 0%, transparent 80%) 15px 15px / 30px 15px #f0fff8" },
  { id: "p10", label: "Mreža", value: "linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px) 0 0 / 100px 100px, 0 0 / 50px 50px, 0 0 / 10px 10px, 0 0 / 10px 10px #f8f9fa" },
];

export const PROFILE_TEXT_COLORS = [
  { id: "black", label: "Crna", value: "#111111" },
  { id: "darkgray", label: "Tamno siva", value: "#374151" },
  { id: "gray", label: "Siva", value: "#6b7280" },
  { id: "white", label: "Bijela", value: "#ffffff" },
  { id: "red", label: "Crvena", value: "#dc2626" },
  { id: "orange", label: "Narančasta", value: "#f97316" },
  { id: "yellow", label: "Žuta", value: "#ca8a04" },
  { id: "green", label: "Zelena", value: "#16a34a" },
  { id: "blue", label: "Plava", value: "#2563eb" },
  { id: "purple", label: "Ljubičasta", value: "#7c3aed" },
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

export const FONT_SIZES = [
  { id: "10", label: "10", value: "10px" },
  { id: "12", label: "12", value: "12px" },
  { id: "13", label: "13", value: "13px" },
  { id: "14", label: "14", value: "14px" },
  { id: "15", label: "15", value: "15px" },
  { id: "16", label: "16", value: "16px" },
  { id: "18", label: "18", value: "18px" },
  { id: "20", label: "20", value: "20px" },
  { id: "22", label: "22", value: "22px" },
  { id: "24", label: "24", value: "24px" },
];

export const THEME_COLORS = [
  { id: "amber", label: "Zlatna", swatch: "#f59e0b", primary: "42 100% 55%", foreground: "194 82% 16%", bg: "40 33% 97%", card: "0 0% 100%" },
  { id: "ocean", label: "Oceanska", swatch: "#3b82f6", primary: "217 91% 60%", foreground: "0 0% 100%", bg: "210 40% 96%", card: "210 20% 99%" },
  { id: "forest", label: "Šumska", swatch: "#10b981", primary: "160 84% 39%", foreground: "0 0% 100%", bg: "150 30% 96%", card: "150 15% 99%" },
  { id: "lavender", label: "Lavanda", swatch: "#8b5cf6", primary: "263 70% 60%", foreground: "0 0% 100%", bg: "263 25% 97%", card: "0 0% 100%" },
  { id: "coral", label: "Koraljna", swatch: "#f43f5e", primary: "347 77% 55%", foreground: "0 0% 100%", bg: "347 30% 97%", card: "0 0% 100%" },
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
  { id: "cyan", label: "Cijan", bgClass: "bg-cyan-500" },
  { id: "fuchsia", label: "Fuksija", bgClass: "bg-fuchsia-500" },
  { id: "red", label: "Crvena", bgClass: "bg-red-500" },
  { id: "blue", label: "Plava", bgClass: "bg-blue-500" },
  { id: "emerald", label: "Smaragdna", bgClass: "bg-emerald-600" },
];

export const CATEGORY_ICON_BG_MAP: Record<string, string> = {
  zdravlje: "bg-rose-500", dom: "bg-amber-500",
  socijalno: "bg-sky-500", um: "bg-violet-500", tijelo: "bg-emerald-500",
};

export const CUSTOM_CAT_ICONS = [
  "📚", "🎸", "🎵", "⚽", "🏋️", "🎨", "✈️", "🧪", "🎯", "🎬",
  "🌿", "💻", "🍳", "🐕", "🏊", "🧘", "📷", "🎭", "🚴", "🎮",
  "🌱", "💪", "🎤", "🏃", "🧩", "🌍", "🎓", "🔬", "🎪", "🧁",
  "🛶", "🎻", "🌺", "🦋", "🧵", "🌸", "🎿", "🏄", "🎊", "🍜",
  "🧸", "🌷", "✏️", "🖍️", "🏫", "🎢", "🎒", "📐", "🪀", "🎡",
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
  { id: "r14", label: "Popodnevna šetnja", emoji: "🌿", cost: 20 },
  { id: "r15", label: "Društvena igra", emoji: "🎲", cost: 30 },
  { id: "r16", label: "Vožnja bicikla", emoji: "🚴", cost: 35 },
  { id: "r17", label: "Kreativno stvaranje", emoji: "🎨", cost: 35 },
  { id: "r18", label: "Pečenje kolača", emoji: "🧁", cost: 45 },
  { id: "r19", label: "Kupanje / plivanje", emoji: "🏊", cost: 45 },
  { id: "r21", label: "Mali poklon sebi", emoji: "🎁", cost: 60 },
  { id: "r22", label: "Shopping", emoji: "🛍️", cost: 80 },
];
