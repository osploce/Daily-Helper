import { motion } from "framer-motion";
import { Printer } from "lucide-react";
import {
  Star, CheckCircle2, Award, Trophy, Flame, Zap, Crown,
  Heart, Users, Home, Brain, Activity, Gem, Lock, Briefcase
} from "lucide-react";
import { BADGES } from "@/lib/gameData";
import { getStats, getPlayerName } from "@/lib/gameStorage";

const ICON_MAP: Record<string, React.ReactNode> = {
  star: <Star className="w-8 h-8" />,
  "check-circle": <CheckCircle2 className="w-8 h-8" />,
  award: <Award className="w-8 h-8" />,
  trophy: <Trophy className="w-8 h-8" />,
  flame: <Flame className="w-8 h-8" />,
  zap: <Zap className="w-8 h-8" />,
  crown: <Crown className="w-8 h-8" />,
  heart: <Heart className="w-8 h-8" />,
  users: <Users className="w-8 h-8" />,
  home: <Home className="w-8 h-8" />,
  brain: <Brain className="w-8 h-8" />,
  activity: <Activity className="w-8 h-8" />,
  gem: <Gem className="w-8 h-8" />,
  briefcase: <Briefcase className="w-8 h-8" />,
};

const BADGE_COLORS = [
  "from-yellow-400 to-orange-400", "from-emerald-400 to-teal-500",
  "from-sky-400 to-blue-500", "from-purple-400 to-violet-500",
  "from-rose-400 to-pink-500", "from-amber-400 to-yellow-500",
  "from-cyan-400 to-sky-500", "from-lime-400 to-emerald-500",
  "from-orange-400 to-red-500", "from-indigo-400 to-purple-500",
  "from-pink-400 to-rose-500", "from-teal-400 to-cyan-500",
  "from-violet-400 to-purple-600", "from-fuchsia-400 to-pink-500",
];

const COLOR_HEX: Record<number, string> = {
  0: "#fb923c", 1: "#34d399", 2: "#38bdf8", 3: "#a78bfa",
  4: "#fb7185", 5: "#fbbf24", 6: "#22d3ee", 7: "#86efac",
  8: "#f97316", 9: "#818cf8", 10: "#f472b6", 11: "#2dd4bf",
  12: "#c084fc", 13: "#e879f9",
};

function handlePrint(earned: string[], playerName: string) {
  const earnedBadges = BADGES.filter((b) => earned.includes(b.id));
  const html = `<!DOCTYPE html>
<html lang="hr">
<head>
  <meta charset="UTF-8"/>
  <title>Daily Helper App — Moji bedževi</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; padding: 40px; background: #fff; color: #1e293b; }
    h1 { text-align: center; font-size: 24px; margin-bottom: 4px; }
    .sub { text-align: center; color: #64748b; font-size: 14px; margin-bottom: 32px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .badge { border: 2px solid #e2e8f0; border-radius: 16px; padding: 20px 12px; text-align: center; }
    .icon { width: 56px; height: 56px; border-radius: 12px; margin: 0 auto 10px; display: flex; align-items: center; justify-content: center; font-size: 24px; }
    .label { font-weight: bold; font-size: 14px; margin-bottom: 4px; }
    .desc { font-size: 11px; color: #64748b; }
    .footer { text-align: center; margin-top: 40px; color: #94a3b8; font-size: 12px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <h1>🏆 Moji bedževi</h1>
  <p class="sub">Daily Helper App · ${playerName} · ${new Date().toLocaleDateString("hr-HR")}</p>
  <div class="grid">
    ${earnedBadges.map((b, i) => `
      <div class="badge">
        <div class="icon" style="background:${COLOR_HEX[i % 14] ?? "#f59e0b"}22; color:${COLOR_HEX[i % 14] ?? "#f59e0b"}">★</div>
        <div class="label">${b.label}</div>
        <div class="desc">${b.description}</div>
      </div>`).join("")}
  </div>
  <div class="footer">Ispisano iz Daily Helper App</div>
  <script>window.onload = () => { window.print(); };<\/script>
</body>
</html>`;
  const w = window.open("", "_blank");
  if (w) { w.document.write(html); w.document.close(); }
}

export default function Badges() {
  const stats = getStats();
  const earned = stats.earnedBadges;
  const playerName = getPlayerName() ?? "Igrač";
  const earnedCount = earned.length;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold">Bedževi</h2>
          <p className="text-muted-foreground text-base mt-0.5">
            {earnedCount} od {BADGES.length} osvojeno
          </p>
        </div>
        {earnedCount > 0 && (
          <button
            data-testid="button-print-badges"
            onClick={() => handlePrint(earned, playerName)}
            className="flex items-center gap-2 bg-muted text-foreground font-bold px-4 py-2 rounded-xl text-sm hover:bg-muted/80 transition-all shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Ispiši
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${(earnedCount / BADGES.length) * 100}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {BADGES.map((badge, idx) => {
          const isEarned = earned.includes(badge.id);
          const colorClass = BADGE_COLORS[idx % BADGE_COLORS.length];
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.04, type: "spring", stiffness: 200 }}
              data-testid={`badge-${badge.id}`}
              className={`rounded-2xl border shadow-sm flex flex-col items-center text-center p-5 gap-2 ${
                isEarned ? "border-transparent" : "border-card-border bg-card opacity-60"
              }`}
            >
              {isEarned ? (
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${colorClass} flex items-center justify-center text-white shadow-md`}>
                  {ICON_MAP[badge.icon] ?? <Star className="w-8 h-8" />}
                </div>
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
                  <Lock className="w-7 h-7" />
                </div>
              )}
              <p className={`font-bold text-sm leading-tight ${isEarned ? "" : "text-muted-foreground"}`}>
                {badge.label}
              </p>
              <p className="text-xs text-muted-foreground leading-tight">{badge.description}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
