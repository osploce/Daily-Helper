import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Star, Trophy, CheckCircle2, TrendingUp } from "lucide-react";
import { getStats, getPlayerName, getAvatar, setAvatar, setPlayerName } from "@/lib/gameStorage";
import { getLevel, AVATAR_OPTIONS, BADGES } from "@/lib/gameData";

export default function Profile() {
  const [stats, setStats] = useState(getStats);
  const [name, setName] = useState(() => getPlayerName() ?? "");
  const [avatar, setAvatarState] = useState(getAvatar);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(name);

  const level = getLevel(stats.totalXp);
  const badgeCount = stats.earnedBadges.length;
  const totalBadges = BADGES.length;

  const selectedAvatar = AVATAR_OPTIONS.find((a) => a.id === avatar) ?? AVATAR_OPTIONS[0];

  function saveEdits() {
    const trimmed = editName.trim();
    if (trimmed) {
      setPlayerName(trimmed);
      setName(trimmed);
    }
    setEditing(false);
    setStats(getStats());
  }

  const statCards = [
    { icon: <Star className="w-6 h-6 text-yellow-500" />, label: "Ukupno XP", value: stats.totalXp },
    { icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />, label: "Ukupno zadaća", value: stats.totalTasks },
    { icon: <Flame className="w-6 h-6 text-orange-500" />, label: "Trenutni niz", value: stats.currentStreak },
    { icon: <TrendingUp className="w-6 h-6 text-purple-500" />, label: "Najveći niz", value: stats.longestStreak },
    { icon: <Trophy className="w-6 h-6 text-rose-500" />, label: "Bedževi", value: `${badgeCount}/${totalBadges}` },
  ];

  return (
    <div className="space-y-6">
      {/* Avatar + name card */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-card-border rounded-3xl p-6 shadow-md flex flex-col items-center text-center"
      >
        <div className="text-7xl mb-3">{selectedAvatar.emoji}</div>

        {editing ? (
          <div className="w-full space-y-3">
            <input
              data-testid="input-edit-name"
              className="w-full border border-input rounded-xl px-4 py-2 text-lg font-bold text-center bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && saveEdits()}
              autoFocus
            />
            <div className="flex gap-2 justify-center flex-wrap">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  data-testid={`avatar-option-${opt.id}`}
                  onClick={() => {
                    setAvatarState(opt.id);
                    setAvatar(opt.id);
                  }}
                  className={`text-3xl p-2 rounded-xl border-2 transition-all ${
                    avatar === opt.id ? "border-primary bg-primary/10 scale-110" : "border-transparent"
                  }`}
                >
                  {opt.emoji}
                </button>
              ))}
            </div>
            <button
              data-testid="button-save-profile"
              onClick={saveEdits}
              className="bg-primary text-foreground font-bold px-6 py-2 rounded-xl hover:opacity-90 transition"
            >
              Sačuvaj
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold">{name || "Igrač"}</h2>
            <p className="text-muted-foreground mt-1 text-base">{level.label}</p>
            <button
              data-testid="button-edit-profile"
              onClick={() => { setEditing(true); setEditName(name); }}
              className="mt-3 text-sm text-primary font-semibold underline underline-offset-2"
            >
              Uredi profil
            </button>
          </>
        )}

        {/* XP bar */}
        <div className="w-full mt-5">
          <div className="flex justify-between text-sm font-semibold mb-1 text-muted-foreground">
            <span>Razina: {level.label}</span>
            <span>{stats.totalXp} XP</span>
          </div>
          <div className="h-4 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${level.progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <p className="text-xs mt-1 text-muted-foreground">{level.progress}% do sljedeće razine</p>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {statCards.map((s, idx) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.07 }}
            className="bg-card border border-card-border rounded-2xl p-4 flex flex-col items-center gap-1 shadow-sm"
            data-testid={`stat-card-${idx}`}
          >
            {s.icon}
            <span className="text-2xl font-black">{s.value}</span>
            <span className="text-xs text-muted-foreground text-center">{s.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Category progress */}
      <div>
        <h3 className="text-xl font-bold mb-3">Završene kategorije</h3>
        <div className="space-y-2">
          {(Object.entries(stats.completedCategories) as [string, number][]).map(([cat, count]) => (
            <div key={cat} className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center justify-between shadow-sm">
              <span className="font-semibold capitalize">{cat}</span>
              <span className="font-black text-primary">{count}x</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
