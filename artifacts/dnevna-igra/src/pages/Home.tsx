import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Star, TrendingUp, CheckCircle2, HeartPulse, House, Users, Lightbulb, Dumbbell, Camera, Palette, ChevronDown, ChevronUp } from "lucide-react";
import {
  getPlayerName, setPlayerName, getStats, getTodayProgress, getTodayCompleted, getEffectiveTasks,
  getAvatar, setAvatar, getCustomAvatarImg, setCustomAvatarImg, getProfileBackground, setProfileBackground,
} from "@/lib/gameStorage";
import { getLevel, CATEGORY_ICON_BG, CATEGORIES, Category, AVATAR_OPTIONS, BG_PRESETS } from "@/lib/gameData";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  zdravlje: <HeartPulse className="w-5 h-5 text-white" />,
  dom: <House className="w-5 h-5 text-white" />,
  socijalno: <Users className="w-5 h-5 text-white" />,
  um: <Lightbulb className="w-5 h-5 text-white" />,
  tijelo: <Dumbbell className="w-5 h-5 text-white" />,
};

const categoryList: Category[] = ["zdravlje", "dom", "socijalno", "um", "tijelo"];

export default function Home() {
  const [playerName, setNameState] = useState(() => getPlayerName() ?? "");
  const [stats, setStats] = useState(getStats);
  const [progress, setProgress] = useState(getTodayProgress);
  const [avatar, setAvatarState] = useState(getAvatar);
  const [customImg, setCustomImg] = useState(getCustomAvatarImg);
  const [bg, setBgState] = useState(getProfileBackground);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState("");
  const [showBgPicker, setShowBgPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);

  const level = getLevel(stats.totalXp);
  const todayCompleted = getTodayCompleted();

  const rawDate = new Date().toLocaleDateString("hr-HR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  const dateStr = rawDate.endsWith(".") ? rawDate : rawDate + ".";

  function saveProfile() {
    const trimmed = editName.trim();
    if (trimmed) { setPlayerName(trimmed); setNameState(trimmed); }
    setEditingProfile(false);
    setStats(getStats());
    setProgress(getTodayProgress());
  }

  function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setCustomImg(base64);
      setCustomAvatarImg(base64);
      setAvatarState("custom");
      setAvatar("custom");
    };
    reader.readAsDataURL(file);
  }

  function handleBgImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      const newBg = { type: "image" as const, value: base64 };
      setBgState(newBg);
      setProfileBackground(newBg);
    };
    reader.readAsDataURL(file);
  }

  function selectBgColor(value: string) {
    const newBg = { type: "color" as const, value };
    setBgState(newBg);
    setProfileBackground(newBg);
  }

  const bgStyle: React.CSSProperties =
    bg.type === "image"
      ? { backgroundImage: `url(${bg.value})`, backgroundSize: "cover", backgroundPosition: "center" }
      : { backgroundColor: bg.value };

  function renderAvatar(size: "sm" | "lg" = "lg") {
    const sizeClass = size === "lg" ? "w-16 h-16 text-5xl" : "w-10 h-10 text-3xl";
    const imgClass = size === "lg" ? "w-16 h-16" : "w-10 h-10";
    const selectedAvatar = AVATAR_OPTIONS.find((a) => a.id === avatar) ?? AVATAR_OPTIONS[0];
    if (avatar === "custom" && customImg) {
      return <img src={customImg} alt="Avatar" className={`${imgClass} rounded-full object-cover border-2 border-white/60 shadow`} />;
    }
    return <div className={`${sizeClass} flex items-center justify-center`}>{selectedAvatar.emoji}</div>;
  }

  return (
    <div className="space-y-5">
      {/* ── PROFILE CARD ── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl shadow-md overflow-hidden"
        style={bgStyle}
      >
        <div className="bg-gradient-to-br from-primary/70 via-yellow-300/60 to-orange-300/60 backdrop-blur-[1px] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide opacity-60 mb-3">{dateStr}</p>

          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              {renderAvatar("lg")}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-0.5 -right-0.5 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-md"
              >
                <Camera className="w-3.5 h-3.5 text-foreground" />
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold leading-tight">Pozdrav, {playerName}!</h1>
              <p className="text-sm opacity-70 font-semibold">{level.label}</p>
              <div className="mt-2">
                <div className="flex justify-between text-xs font-semibold opacity-60 mb-1">
                  <span>{stats.totalXp} bodova</span>
                  <span>{level.progress}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/40 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-white"
                    initial={{ width: 0 }}
                    animate={{ width: `${level.progress}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Edit toggle */}
          <button
            data-testid="button-toggle-edit-profile"
            onClick={() => { setEditingProfile((v) => !v); setEditName(playerName); setShowBgPicker(false); }}
            className="mt-3 w-full flex items-center justify-center gap-1.5 text-sm font-bold opacity-70 hover:opacity-100 transition"
          >
            {editingProfile ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {editingProfile ? "Zatvori" : "Uredi profil"}
          </button>
        </div>

        {/* Inline editing panel */}
        <AnimatePresence>
          {editingProfile && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-white/80 backdrop-blur-sm"
            >
              <div className="p-4 space-y-4">
                {/* Name */}
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5">Ime</p>
                  <div className="flex gap-2">
                    <input
                      data-testid="input-edit-name"
                      className="flex-1 border border-input rounded-xl px-3 py-2 text-base font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveProfile()}
                      placeholder="Tvoje ime..."
                    />
                    <button
                      data-testid="button-save-profile"
                      onClick={saveProfile}
                      className="bg-primary text-foreground font-bold px-4 py-2 rounded-xl hover:opacity-90 transition text-sm"
                    >
                      Sačuvaj
                    </button>
                  </div>
                </div>

                {/* Avatar */}
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5">Avatar</p>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        data-testid={`avatar-option-${opt.id}`}
                        onClick={() => { setAvatarState(opt.id); setAvatar(opt.id); }}
                        className={`text-2xl p-1.5 rounded-xl border-2 transition-all ${avatar === opt.id ? "border-primary scale-110 bg-primary/10" : "border-transparent hover:border-muted"}`}
                      >
                        {opt.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Background */}
                <div>
                  <button
                    data-testid="button-toggle-bg-picker"
                    onClick={() => setShowBgPicker((v) => !v)}
                    className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wide"
                  >
                    <Palette className="w-4 h-4 text-purple-500" />
                    Pozadina profila
                    {showBgPicker ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {showBgPicker && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {BG_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            data-testid={`bg-preset-${preset.id}`}
                            onClick={() => selectBgColor(preset.value)}
                            title={preset.label}
                            className={`w-8 h-8 rounded-xl border-2 transition-all ${bg.type === "color" && bg.value === preset.value ? "border-primary scale-110 shadow-md" : "border-transparent hover:border-muted-foreground"}`}
                            style={{ backgroundColor: preset.value }}
                          />
                        ))}
                      </div>
                      <button
                        data-testid="button-upload-bg"
                        onClick={() => bgFileRef.current?.click()}
                        className="w-full border-2 border-dashed border-muted rounded-xl py-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground hover:border-primary transition"
                      >
                        Učitaj sliku iz galerije
                      </button>
                      <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgImageUpload} />
                      {bg.type === "image" && (
                        <button onClick={() => selectBgColor("#faf8f4")} className="text-xs text-rose-500 font-semibold underline">
                          Ukloni sliku pozadine
                        </button>
                      )}
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── STATS ROW ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: <Flame className="w-6 h-6 text-orange-500" />, val: stats.currentStreak, label: "Niz dana", testId: "stat-streak" },
          { icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />, val: progress.completed, label: "Danas", testId: "stat-today" },
          { icon: <TrendingUp className="w-6 h-6 text-purple-500" />, val: stats.totalTasks, label: "Ukupno", testId: "stat-total" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            className="bg-card border border-card-border rounded-2xl p-4 flex flex-col items-center shadow-sm"
            data-testid={s.testId}
          >
            {s.icon}
            <span className="text-2xl font-bold mt-1">{s.val}</span>
            <span className="text-xs text-muted-foreground text-center leading-tight">{s.label}</span>
          </motion.div>
        ))}
      </div>

      {/* ── CATEGORIES ── */}
      <div>
        <h2 className="text-xl font-bold mb-3">Današnje kategorije</h2>
        <div className="space-y-3">
          {categoryList.map((cat, idx) => {
            const catTasks = getEffectiveTasks().filter((t) => t.category === cat);
            const doneCount = todayCompleted.filter((id) => catTasks.some((t) => t.id === id)).length;
            const pct = catTasks.length > 0 ? Math.round((doneCount / catTasks.length) * 100) : 0;
            const info = CATEGORIES[cat];
            const iconBg = CATEGORY_ICON_BG[cat];
            return (
              <motion.div
                key={cat}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + idx * 0.06 }}
                className="bg-card border border-card-border rounded-2xl p-4 flex items-center gap-4 shadow-sm"
                data-testid={`category-card-${cat}`}
              >
                <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
                  {CATEGORY_ICONS[cat]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-base">{info.label}</span>
                    <span className="text-sm font-semibold text-muted-foreground">{doneCount}/{catTasks.length}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${iconBg}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: "easeOut", delay: 0.25 + idx * 0.06 }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* All done */}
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

      {/* Bedge count */}
      <div className="bg-card border border-card-border rounded-2xl p-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Star className="w-6 h-6 text-yellow-500" />
          <div>
            <p className="font-bold text-base">Bedževi</p>
            <p className="text-xs text-muted-foreground">{stats.earnedBadges.length} osvoj.</p>
          </div>
        </div>
        <span className="text-2xl font-black text-primary">{stats.earnedBadges.length}</span>
      </div>
    </div>
  );
}
