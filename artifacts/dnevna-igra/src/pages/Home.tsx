import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Flame, Star, TrendingUp, CheckCircle2, HeartPulse, House, Users, Brain, Dumbbell } from "lucide-react";
import { getPlayerName, getStats, getTodayProgress, getTodayCompleted, getEffectiveTasks } from "@/lib/gameStorage";
import { getLevel, CATEGORY_ICON_BG, CATEGORIES, Category } from "@/lib/gameData";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  zdravlje: <HeartPulse className="w-5 h-5 text-white" />,
  dom: <House className="w-5 h-5 text-white" />,
  socijalno: <Users className="w-5 h-5 text-white" />,
  um: <Brain className="w-5 h-5 text-white" />,
  tijelo: <Dumbbell className="w-5 h-5 text-white" />,
};

const categoryList: Category[] = ["zdravlje", "dom", "socijalno", "um", "tijelo"];

export default function Home() {
  const [playerName, setPlayerName] = useState("");
  const [stats, setStats] = useState(getStats());
  const [progress, setProgress] = useState(getTodayProgress());

  useEffect(() => {
    const name = getPlayerName() ?? "Igrač";
    setPlayerName(name);
    setStats(getStats());
    setProgress(getTodayProgress());
  }, []);

  const level = getLevel(stats.totalXp);
  const todayCompleted = getTodayCompleted();

  const greetings = () => {
    const h = new Date().getHours();
    if (h < 12) return "Dobro jutro";
    if (h < 17) return "Dobar dan";
    return "Dobro veče";
  };

  const dateStr = new Date().toLocaleDateString("hr-HR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-br from-primary via-yellow-300 to-orange-300 p-6 shadow-md text-foreground"
      >
        <p className="text-sm font-semibold uppercase tracking-wide opacity-70">{dateStr}</p>
        <h1 className="text-3xl font-bold mt-1">
          {greetings()}, {playerName}!
        </h1>
        <p className="mt-1 opacity-80 text-base">Što si sve dobro uradio/la danas?</p>

        {/* Level + XP bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-lg flex items-center gap-1">
              <Star className="w-5 h-5" />
              {level.label}
            </span>
            <span className="text-sm font-semibold opacity-70">{stats.totalXp} XP</span>
          </div>
          <div className="h-4 rounded-full bg-white/40 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${level.progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <p className="text-xs mt-1 opacity-60">
            {level.progress}% do sljedeće razine
          </p>
        </div>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-card-border rounded-2xl p-4 flex flex-col items-center shadow-sm"
          data-testid="stat-streak"
        >
          <Flame className="w-7 h-7 text-orange-500 mb-1" />
          <span className="text-2xl font-bold">{stats.currentStreak}</span>
          <span className="text-xs text-muted-foreground text-center leading-tight">Niz dana</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="bg-card border border-card-border rounded-2xl p-4 flex flex-col items-center shadow-sm"
          data-testid="stat-today"
        >
          <CheckCircle2 className="w-7 h-7 text-emerald-500 mb-1" />
          <span className="text-2xl font-bold">{progress.completed}</span>
          <span className="text-xs text-muted-foreground text-center leading-tight">Danas</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-card-border rounded-2xl p-4 flex flex-col items-center shadow-sm"
          data-testid="stat-total"
        >
          <TrendingUp className="w-7 h-7 text-purple-500 mb-1" />
          <span className="text-2xl font-bold">{stats.totalTasks}</span>
          <span className="text-xs text-muted-foreground text-center leading-tight">Ukupno</span>
        </motion.div>
      </div>

      {/* Today overview */}
      <div>
        <h2 className="text-xl font-bold mb-3">Današnje kategorije</h2>
        <div className="space-y-3">
          {categoryList.map((cat, idx) => {
            const catTasks = getEffectiveTasks().filter((t) => t.category === cat);
            const doneCount = todayCompleted.filter((id) => catTasks.some((t) => t.id === id)).length;
            const pct = Math.round((doneCount / catTasks.length) * 100);
            const info = CATEGORIES[cat];
            const iconBg = CATEGORY_ICON_BG[cat];

            return (
              <motion.div
                key={cat}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.06 }}
                className="bg-card border border-card-border rounded-2xl p-4 flex items-center gap-4 shadow-sm"
                data-testid={`category-card-${cat}`}
              >
                <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
                  {CATEGORY_ICONS[cat]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-base">{info.label}</span>
                    <span className="text-sm font-semibold text-muted-foreground">
                      {doneCount}/{catTasks.length}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${iconBg}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 + idx * 0.06 }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Motivational footer */}
      {progress.completed === progress.total && progress.total > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl bg-emerald-100 border border-emerald-200 p-5 text-center"
          data-testid="all-done-banner"
        >
          <p className="text-2xl font-bold text-emerald-700">Sve gotovo! Bravo!</p>
          <p className="text-emerald-600 mt-1">Danas si završio/la sve zadatke.</p>
        </motion.div>
      )}
    </div>
  );
}
