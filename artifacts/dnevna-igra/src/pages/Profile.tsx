import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Flame, Star, Trophy, CheckCircle2, TrendingUp, Camera, Palette, Globe } from "lucide-react";
import {
  getStats, getPlayerName, getAvatar, setAvatar, setPlayerName,
  getCustomAvatarImg, setCustomAvatarImg, getProfileBackground, setProfileBackground,
} from "@/lib/gameStorage";
import { getLevel, AVATAR_OPTIONS, BADGES, BG_PRESETS } from "@/lib/gameData";
import { BingSearchModal } from "@/components/BingSearchModal";

export default function Profile() {
  const [stats, setStats] = useState(getStats);
  const [name, setName] = useState(() => getPlayerName() ?? "");
  const [avatar, setAvatarState] = useState(getAvatar);
  const [customImg, setCustomImg] = useState(() => getCustomAvatarImg());
  const [bg, setBgState] = useState(getProfileBackground);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(name);
  const [showBgPicker, setShowBgPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const [showBingAvatar, setShowBingAvatar] = useState(false);
  const [showBingBg, setShowBingBg] = useState(false);

  const level = getLevel(stats.totalXp);
  const badgeCount = stats.earnedBadges.length;
  const totalBadges = BADGES.length;
  const selectedAvatar = AVATAR_OPTIONS.find((a) => a.id === avatar) ?? AVATAR_OPTIONS[0];

  function saveEdits() {
    const trimmed = editName.trim();
    if (trimmed) { setPlayerName(trimmed); setName(trimmed); }
    setEditing(false);
    setStats(getStats());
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

  const statCards = [
    { icon: <Star className="w-6 h-6 text-yellow-500" />, label: "Ukupno bodova", value: stats.totalXp },
    { icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />, label: "Ukupno zadaća", value: stats.totalTasks },
    { icon: <Flame className="w-6 h-6 text-orange-500" />, label: "Trenutni niz", value: stats.currentStreak },
    { icon: <TrendingUp className="w-6 h-6 text-purple-500" />, label: "Najveći niz", value: stats.longestStreak },
    { icon: <Trophy className="w-6 h-6 text-rose-500" />, label: "Bedževi", value: `${badgeCount}/${totalBadges}` },
  ];

  const bgStyle: React.CSSProperties =
    bg.type === "image"
      ? { backgroundImage: `url(${bg.value})`, backgroundSize: "cover", backgroundPosition: "center" }
      : { backgroundColor: bg.value };

  function renderAvatar() {
    if (avatar === "custom" && customImg) {
      return <img src={customImg} alt="Avatar" className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md" />;
    }
    return <div className="text-7xl mb-1">{selectedAvatar.emoji}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Avatar + name card */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl shadow-md overflow-hidden"
        style={bgStyle}
      >
        <div className="bg-black/10 backdrop-blur-[1px] p-6 flex flex-col items-center text-center">
          <div className="relative mb-2">
            {renderAvatar()}
            <button
              data-testid="button-upload-avatar"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-md"
              title="Odaberi sliku iz galerije"
            >
              <Camera className="w-4 h-4 text-foreground" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>

          {editing ? (
            <div className="w-full space-y-3 mt-2">
              <input
                data-testid="input-edit-name"
                className="w-full border border-input rounded-xl px-4 py-2 text-lg font-bold text-center bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveEdits()}
                autoFocus
              />
              <div className="flex gap-2 justify-center flex-wrap max-h-40 overflow-y-auto">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    data-testid={`avatar-option-${opt.id}`}
                    onClick={() => { setAvatarState(opt.id); setAvatar(opt.id); }}
                    className={`text-2xl p-2 rounded-xl border-2 transition-all bg-white/60 ${
                      avatar === opt.id ? "border-primary scale-110" : "border-transparent"
                    }`}
                  >
                    {opt.emoji}
                  </button>
                ))}
              </div>
              <button onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-primary/40 rounded-xl py-2 text-sm font-semibold text-primary hover:bg-primary/5 transition bg-white/50">
                <Camera className="w-4 h-4" /> Slika iz galerije
              </button>
              <button onClick={() => setShowBingAvatar(true)}
                className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-2 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition bg-white/50">
                <Globe className="w-4 h-4" /> Slika s interneta
              </button>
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
              <h2 className="text-2xl font-bold drop-shadow-sm">{name || "Igrač"}</h2>
              <p className="text-sm opacity-80 mt-0.5">{level.label}</p>
              <button
                data-testid="button-edit-profile"
                onClick={() => { setEditing(true); setEditName(name); }}
                className="mt-2 text-sm font-semibold underline underline-offset-2 opacity-70 hover:opacity-100"
              >
                Uredi profil
              </button>
            </>
          )}

          {/* XP bar */}
          <div className="w-full mt-4">
            <div className="flex justify-between text-sm font-semibold mb-1 opacity-70">
              <span>Razina: {level.label}</span>
              <span>{stats.totalXp} bodova</span>
            </div>
            <div className="h-3 rounded-full bg-white/40 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-white"
                initial={{ width: 0 }}
                animate={{ width: `${level.progress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <p className="text-xs mt-1 opacity-60">{level.progress}% do sljedeće razine</p>
          </div>
        </div>
      </motion.div>

      {/* Background picker */}
      <div className="bg-card border border-card-border rounded-2xl p-4 shadow-sm">
        <button
          data-testid="button-toggle-bg-picker"
          onClick={() => setShowBgPicker((v) => !v)}
          className="w-full flex items-center justify-between"
        >
          <span className="font-bold flex items-center gap-2">
            <Palette className="w-5 h-5 text-purple-500" />
            Pozadina profila
          </span>
          <span className="text-xs text-muted-foreground">{showBgPicker ? "Zatvori" : "Promijeni"}</span>
        </button>

        {showBgPicker && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 space-y-3">
            <p className="text-sm font-semibold text-muted-foreground">Odaberi boju:</p>
            <div className="flex flex-wrap gap-2">
              {BG_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  data-testid={`bg-preset-${preset.id}`}
                  onClick={() => selectBgColor(preset.value)}
                  title={preset.label}
                  className={`w-9 h-9 rounded-xl border-2 transition-all ${
                    bg.type === "color" && bg.value === preset.value ? "border-primary scale-110 shadow-md" : "border-transparent hover:border-muted-foreground"
                  }`}
                  style={{ backgroundColor: preset.value }}
                />
              ))}
            </div>
            <p className="text-sm font-semibold text-muted-foreground">Ili odaberi sliku:</p>
            <button
              data-testid="button-upload-bg"
              onClick={() => bgFileRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-muted rounded-xl py-3 text-sm font-semibold text-muted-foreground hover:text-foreground hover:border-primary transition"
            >
              <Camera className="w-4 h-4" /> Slika iz galerije
            </button>
            <button onClick={() => setShowBingBg(true)}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-3 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
              <Globe className="w-4 h-4" /> Slika s interneta
            </button>
            <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgImageUpload} />
            {bg.type === "image" && (
              <button
                onClick={() => selectBgColor("#faf8f4")}
                className="text-xs text-rose-500 font-semibold underline"
              >
                Ukloni sliku pozadine
              </button>
            )}
          </motion.div>
        )}
      </div>

      {showBingAvatar && (
        <BingSearchModal
          onSelect={(url) => { setCustomImg(url); setCustomAvatarImg(url); setAvatarState("custom"); setAvatar("custom"); setShowBingAvatar(false); }}
          onClose={() => setShowBingAvatar(false)} />
      )}
      {showBingBg && (
        <BingSearchModal
          onSelect={(url) => { const nb = { type: "image" as const, value: url }; setBgState(nb); setProfileBackground(nb); setShowBingBg(false); }}
          onClose={() => setShowBingBg(false)} />
      )}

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
          {(Object.entries(stats.completedCategories) as [string, number][]).map(([cat, count]) => {
            const labels: Record<string, string> = {
              zdravlje: "Zdravlje", dom: "Dom", socijalno: "Društvo", um: "Um", tijelo: "Tijelo",
            };
            return (
              <div key={cat} className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center justify-between shadow-sm">
                <span className="font-semibold">{labels[cat] ?? cat}</span>
                <span className="font-black text-primary">{count}×</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
