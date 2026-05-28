import { motion } from "framer-motion";
import {
  Star, CheckCircle2, Award, Trophy, Flame, Zap, Crown,
  Heart, Users, Home, Brain, Activity, Gem, Lock, Briefcase
} from "lucide-react";
import { BADGES } from "@/lib/gameData";
import { getStats } from "@/lib/gameStorage";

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
  "from-yellow-400 to-orange-400",
  "from-emerald-400 to-teal-500",
  "from-sky-400 to-blue-500",
  "from-purple-400 to-violet-500",
  "from-rose-400 to-pink-500",
  "from-amber-400 to-yellow-500",
  "from-cyan-400 to-sky-500",
  "from-lime-400 to-emerald-500",
  "from-orange-400 to-red-500",
  "from-indigo-400 to-purple-500",
  "from-pink-400 to-rose-500",
  "from-teal-400 to-cyan-500",
  "from-violet-400 to-purple-600",
];

export default function Badges() {
  const stats = getStats();
  const earned = stats.earnedBadges;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Bedževi</h2>
        <p className="text-muted-foreground text-base mt-0.5">
          {earned.length} od {BADGES.length} osvojeno
        </p>
      </div>

      {/* Progress bar */}
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${(earned.length / BADGES.length) * 100}%` }}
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
              className={`rounded-2xl border shadow-sm overflow-hidden flex flex-col items-center text-center p-5 gap-2 ${
                isEarned ? "border-transparent" : "border-card-border bg-card opacity-60"
              }`}
              style={isEarned ? {} : {}}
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
