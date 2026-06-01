import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Star, TrendingUp, CheckCircle2, HeartPulse, House, Users, Lightbulb, Dumbbell, Camera, Palette, ChevronDown, ChevronUp, ImagePlus, Gift, Printer, ChevronRight, Globe } from "lucide-react";
import {
  getPlayerName, setPlayerName, getStats, getTodayProgress, getTodayCompleted, getEffectiveTasks,
  getAvatar, setAvatar, getCustomAvatarImg, setCustomAvatarImg, getProfileBackground, setProfileBackground,
  getProfileTextColor, setProfileTextColor, getAppTheme, setAppTheme, getCurrentUser, updateUserAccount,
  getRedemptionHistory,
} from "@/lib/gameStorage";
import {
  getLevel, CATEGORY_ICON_BG, CATEGORIES, Category, AVATAR_OPTIONS,
  BG_PRESETS, GRADIENT_PRESETS, PATTERN_PRESETS, PROFILE_TEXT_COLORS, THEME_FONTS, THEME_COLORS, FONT_SIZES,
} from "@/lib/gameData";
import { applyTheme } from "@/lib/theme";
import { UserSwitcherModal } from "@/App";
import { BingSearchModal } from "@/components/BingSearchModal";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  zdravlje: <HeartPulse className="w-5 h-5 text-white" />,
  dom: <House className="w-5 h-5 text-white" />,
  socijalno: <Users className="w-5 h-5 text-white" />,
  um: <Lightbulb className="w-5 h-5 text-white" />,
  tijelo: <Dumbbell className="w-5 h-5 text-white" />,
};

const categoryList: Category[] = ["zdravlje", "dom", "socijalno", "um", "tijelo"];
type BgTab = "boja" | "prijelaz" | "uzorak" | "slika";
type EditTab = "profil" | "izgled" | "tema";
type TemaSubTab = "tema" | "font" | "boja" | "velicina";

export default function Home() {
  const [playerName, setNameState] = useState(() => getPlayerName() ?? "");
  const [stats, setStats] = useState(getStats);
  const [progress, setProgress] = useState(getTodayProgress);
  const [avatar, setAvatarState] = useState(getAvatar);
  const [customImg, setCustomImg] = useState(getCustomAvatarImg);
  const [bg, setBgState] = useState(getProfileBackground);
  const [profileTextColor, setProfileTextColorState] = useState(getProfileTextColor);
  const [theme, setThemeState] = useState(getAppTheme);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editTab, setEditTab] = useState<EditTab>("profil");
  const [temaSubTab, setTemaSubTab] = useState<TemaSubTab>("tema");
  const [editName, setEditName] = useState("");
  const [bgTab, setBgTab] = useState<BgTab>("boja");
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printProfile, setPrintProfile] = useState(true);
  const [printCats, setPrintCats] = useState<Set<Category>>(new Set(categoryList));
  const [printTaskIds, setPrintTaskIds] = useState<Set<string>>(new Set<string>());
  const [showBgBing, setShowBgBing] = useState(false);
  const [showAvatarBing, setShowAvatarBing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const currentUser = getCurrentUser();

  const [, setLocation] = useLocation();
  const level = getLevel(stats.totalXp);
  const todayCompleted = getTodayCompleted();
  const [redeemedCount] = useState(() => getRedemptionHistory().length);

  function openPrintModal() {
    const all = getEffectiveTasks();
    setPrintTaskIds(new Set(all.map((t) => t.id)));
    setPrintCats(new Set(categoryList));
    setPrintProfile(true);
    setShowPrintModal(true);
  }

  function handlePrintSelected() {
    const allTasks = getEffectiveTasks();
    const done = getTodayCompleted();
    const lvl = getLevel(stats.totalXp);

    const profileHtml = printProfile ? `
      <h2 style="font-size:22px;margin:0 0 4px">${playerName}</h2>
      <p style="color:#888;font-size:13px;margin-bottom:14px">Razina: ${lvl.label} (${lvl.progress}%)</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px">
        ${[
          [stats.totalXp, "Bodova"],
          [stats.currentStreak, "Niz dana"],
          [stats.longestStreak, "Naj. niz"],
          [stats.totalTasks, "Zadaća ukupno"],
          [stats.earnedBadges.length, "Bedževi"],
        ].map(([v, l]) => `<div style="background:#f5f5f5;padding:10px 14px;border-radius:10px;text-align:center;min-width:64px"><div style="font-size:20px;font-weight:900">${v}</div><div style="font-size:11px;color:#888">${l}</div></div>`).join("")}
      </div>` : "";

    const catSections = categoryList
      .filter((cat) => printCats.has(cat))
      .map((cat) => {
        const tasks = allTasks.filter((t) => t.category === cat && printTaskIds.has(t.id));
        if (!tasks.length) return "";
        const info = CATEGORIES[cat];
        const doneN = done.filter((id) => tasks.some((t) => t.id === id)).length;
        const pct = tasks.length ? Math.round((doneN / tasks.length) * 100) : 0;
        const rows = tasks.map((t) => {
          const isDone = done.includes(t.id);
          return `<tr><td style="padding:5px 8px 5px 16px;font-size:13px">${isDone ? "✅" : "☐"} ${t.label}</td><td style="padding:5px 8px;font-size:12px;color:#888;white-space:nowrap">${t.xp} bod.</td><td style="padding:5px 8px;font-size:12px;color:${isDone ? "#16a34a" : "#bbb"}">${isDone ? "Gotovo" : ""}</td></tr>`;
        }).join("");
        return `<tr style="background:#f0f0f0"><td colspan="3" style="padding:7px 8px;font-weight:700;font-size:14px">${info.label} — ${doneN}/${tasks.length} (${pct}%)</td></tr>${rows}`;
      }).join("");

    if (!profileHtml && !catSections) return;

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Daily Helper - Ispis</title>
    <style>body{font-family:sans-serif;padding:24px;max-width:640px;margin:0 auto}
    .date{font-size:11px;color:#aaa;text-align:right;margin-bottom:12px}
    table{width:100%;border-collapse:collapse;margin-top:8px}
    th{text-align:left;font-size:11px;color:#888;padding:5px 8px;border-bottom:2px solid #e5e5e5}
    td{border-bottom:1px solid #f0f0f0}h3{font-size:16px;margin:0 0 6px}
    @media print{body{padding:12px}}</style></head><body>
    <p class="date">${dateStr}</p>
    ${profileHtml}
    ${catSections ? `<h3>Današnji zadaci</h3><table><thead><tr><th>Zadatak</th><th>XP</th><th>Status</th></tr></thead><tbody>${catSections}</tbody></table>` : ""}
    </body></html>`;

    const w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); w.addEventListener("afterprint", () => w.close()); setTimeout(() => w.print(), 400); }
    setShowPrintModal(false);
  }

  const rawDate = new Date().toLocaleDateString("hr-HR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const dateStr = rawDate.endsWith(".") ? rawDate : rawDate + ".";

  useEffect(() => {
    if (editingProfile) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [editingProfile]);

  function saveProfile() {
    const trimmed = editName.trim();
    if (trimmed) {
      setPlayerName(trimmed);
      setNameState(trimmed);
      if (currentUser) updateUserAccount(currentUser.id, { name: trimmed });
    }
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
      if (currentUser) updateUserAccount(currentUser.id, { avatarId: "custom" });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleBgImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const newBg = { type: "image" as const, value: reader.result as string };
      setBgState(newBg);
      setProfileBackground(newBg);
    };
    reader.readAsDataURL(file);
  }

  function selectBg(type: "color" | "gradient" | "pattern", value: string) {
    const newBg = { type, value };
    setBgState(newBg);
    setProfileBackground(newBg);
  }

  function changeTextColor(value: string) {
    setProfileTextColorState(value);
    setProfileTextColor(value);
  }

  function changeTheme(updates: Partial<typeof theme>) {
    const newTheme = { ...theme, ...updates };
    setThemeState(newTheme);
    setAppTheme(newTheme);
    applyTheme(newTheme);
  }

  function selectAvatar(id: string) {
    setAvatarState(id);
    setAvatar(id);
    if (currentUser) updateUserAccount(currentUser.id, { avatarId: id });
  }

  const bgStyle: React.CSSProperties =
    bg.type === "image"
      ? { backgroundImage: `url(${bg.value})`, backgroundSize: "cover", backgroundPosition: "center" }
      : bg.type === "gradient" || bg.type === "pattern"
      ? { background: bg.value }
      : { backgroundColor: bg.value };

  const textColorStyle: React.CSSProperties = profileTextColor ? { color: profileTextColor } : {};

  function renderAvatar() {
    const selectedAvatar = AVATAR_OPTIONS.find((a) => a.id === avatar) ?? AVATAR_OPTIONS[0];
    if (avatar === "custom" && customImg) {
      return <img src={customImg} alt="Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-white/60 shadow" />;
    }
    return <div className="w-16 h-16 flex items-center justify-center text-5xl">{selectedAvatar.emoji}</div>;
  }

  return (
    <div className="space-y-5">
      {/* ── PRINT MODAL ── */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setShowPrintModal(false)}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <p className="font-bold text-lg flex items-center gap-2"><Printer className="w-5 h-5" /> Postavke ispisa</p>
              <button onClick={() => setShowPrintModal(false)} className="text-muted-foreground font-bold text-xl">✕</button>
            </div>
            {/* Profile section */}
            <div className="bg-muted/40 rounded-2xl p-3 space-y-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={printProfile} onChange={(e) => setPrintProfile(e.target.checked)} className="w-4 h-4 accent-primary rounded" />
                <span className="font-bold text-sm">Podaci o profilu</span>
              </label>
              {printProfile && <p className="text-xs text-muted-foreground ml-6">Ime, razina, bodovi, niz dana, bedževi</p>}
            </div>
            {/* Categories + tasks */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Kategorije i zadaci</p>
              {categoryList.map((cat) => {
                const info = CATEGORIES[cat];
                const catTasks = getEffectiveTasks().filter((t) => t.category === cat);
                const catChecked = printCats.has(cat);
                return (
                  <div key={cat} className="bg-muted/30 rounded-2xl p-3 space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={catChecked}
                        onChange={(e) => setPrintCats((prev) => { const n = new Set(prev); e.target.checked ? n.add(cat) : n.delete(cat); return n; })}
                        className="w-4 h-4 accent-primary" />
                      <span className="font-bold text-sm">{info.label}</span>
                    </label>
                    {catChecked && (
                      <div className="space-y-1 ml-6">
                        {catTasks.map((task) => (
                          <label key={task.id} className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={printTaskIds.has(task.id)}
                              onChange={(e) => setPrintTaskIds((prev) => { const n = new Set(prev); e.target.checked ? n.add(task.id) : n.delete(task.id); return n; })}
                              className="w-3.5 h-3.5 accent-primary" />
                            <span className="text-xs">{task.label}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <button onClick={handlePrintSelected}
              className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition shadow-md">
              <Printer className="w-4 h-4" /> Ispiši
            </button>
          </motion.div>
        </div>
      )}

      {showBgBing && (
        <BingSearchModal
          onSelect={(url) => { const nb = { type: "image" as const, value: url }; setBgState(nb); setProfileBackground(nb); setShowBgBing(false); }}
          onClose={() => setShowBgBing(false)} />
      )}
      {showAvatarBing && (
        <BingSearchModal
          onSelect={(url) => { setCustomImg(url); setCustomAvatarImg(url); selectAvatar("custom"); setShowAvatarBing(false); }}
          onClose={() => setShowAvatarBing(false)} />
      )}

      <AnimatePresence>
        {showUserSwitcher && (
          <UserSwitcherModal
            onClose={() => setShowUserSwitcher(false)}
            onSwitch={() => {
              setShowUserSwitcher(false);
              setNameState(getPlayerName() ?? "");
              setAvatarState(getAvatar());
              setCustomImg(getCustomAvatarImg());
              setBgState(getProfileBackground());
              setProfileTextColorState(getProfileTextColor());
              setThemeState(getAppTheme());
              setStats(getStats());
              setProgress(getTodayProgress());
            }}
          />
        )}
      </AnimatePresence>

      {/* ── PROFILE CARD ── */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl shadow-md overflow-hidden">
        <div className="rounded-t-3xl overflow-hidden" style={bgStyle}>
          <div className="bg-gradient-to-br from-black/10 via-transparent to-white/10 p-5" style={textColorStyle}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-60">{dateStr}</p>
              <div className="flex items-center gap-1.5">
                <button onClick={openPrintModal} className="w-8 h-8 rounded-xl bg-white/30 flex items-center justify-center hover:bg-white/50 transition" title="Ispiši">
                  <Printer className="w-4 h-4" />
                </button>
                <button onClick={() => setShowUserSwitcher(true)} className="w-8 h-8 rounded-xl bg-white/30 flex items-center justify-center hover:bg-white/50 transition" title="Promijeni korisnika">
                  <Users className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                {renderAvatar()}
                <button onClick={() => fileInputRef.current?.click()} className="absolute -bottom-0.5 -right-0.5 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-md">
                  <Camera className="w-3.5 h-3.5 text-primary-foreground" />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold leading-tight">Pozdrav, {playerName}!</h1>
                <p className="text-sm font-semibold opacity-70">{level.label}</p>
                <div className="mt-2">
                  <div className="flex justify-between text-xs font-semibold opacity-60 mb-1">
                    <span>{stats.totalXp} bodova</span>
                    <span>{level.progress}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/40 overflow-hidden">
                    <motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${level.progress}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
                  </div>
                </div>
              </div>
            </div>

            <button data-testid="button-toggle-edit-profile"
              onClick={() => { setEditingProfile((v) => !v); setEditName(playerName); }}
              className="mt-3 w-full flex items-center justify-center gap-1.5 text-sm font-bold opacity-70 hover:opacity-100 transition">
              {editingProfile ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {editingProfile ? "Zatvori" : "Uredi profil"}
            </button>
          </div>
        </div>

        {/* ── EDIT PANEL ── */}
        <AnimatePresence>
          {editingProfile && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-card border-x border-b border-card-border rounded-b-3xl">
              {/* Tabs */}
              <div className="flex border-b border-card-border">
                {([["profil", "👤 Profil"], ["izgled", "🎨 Izgled"], ["tema", "🖌️ Tema"]] as [EditTab, string][]).map(([tab, label]) => (
                  <button key={tab} onClick={() => setEditTab(tab)}
                    className={`flex-1 py-3 text-sm font-bold transition-all ${editTab === tab ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"}`}>
                    {label}
                  </button>
                ))}
              </div>

              <div className="p-4 space-y-5">

                {/* ── TAB: PROFIL ── */}
                {editTab === "profil" && (
                  <>
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5">Ime / nadimak</p>
                      <div className="flex gap-2">
                        <input data-testid="input-edit-name"
                          className="flex-1 border border-input rounded-xl px-3 py-2 text-base font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                          value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveProfile()} placeholder="Tvoje ime..." />
                        <button data-testid="button-save-profile" onClick={saveProfile}
                          className="bg-primary text-primary-foreground font-bold px-4 py-2 rounded-xl hover:opacity-90 transition text-sm">
                          Sačuvaj
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1.5">Avatar</p>
                      <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto">
                        {AVATAR_OPTIONS.map((opt) => (
                          <button key={opt.id} data-testid={`avatar-option-${opt.id}`} onClick={() => selectAvatar(opt.id)}
                            className={`text-2xl p-1.5 rounded-xl border-2 transition-all ${avatar === opt.id ? "border-primary scale-110 bg-primary/10" : "border-transparent hover:border-muted"}`}>
                            {opt.emoji}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Gallery/Internet upload in Profil tab */}
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Slika avatara</p>
                      <button onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-yellow-400 rounded-xl py-2.5 text-sm font-semibold text-yellow-600 hover:bg-yellow-50 transition">
                        <Camera className="w-4 h-4" />
                        Slika iz galerije
                      </button>
                      <button onClick={() => setShowAvatarBing(true)}
                        className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-2.5 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
                        <Globe className="w-4 h-4" />
                        Slika s interneta
                      </button>
                      {avatar === "custom" && customImg && (
                        <button onClick={() => { selectAvatar("sun"); setCustomImg(null); setCustomAvatarImg(""); }}
                          className="text-xs text-rose-500 font-semibold underline">
                          Ukloni sliku
                        </button>
                      )}
                    </div>
                  </>
                )}

                {/* ── TAB: IZGLED (samo pozadina) ── */}
                {editTab === "izgled" && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Palette className="w-4 h-4 text-purple-500" />
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Pozadina profila</p>
                    </div>

                    {/* BG tab switcher */}
                    <div className="flex rounded-xl overflow-hidden border border-input text-xs font-bold mb-3">
                      {(["boja", "prijelaz", "uzorak", "slika"] as BgTab[]).map((tab) => (
                        <button key={tab} onClick={() => setBgTab(tab)}
                          className={`flex-1 py-2 transition-all ${bgTab === tab ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted/20"}`}>
                          {tab === "boja" ? "Boja" : tab === "prijelaz" ? "Prijelaz" : tab === "uzorak" ? "Uzorak" : "Slika"}
                        </button>
                      ))}
                    </div>

                    {bgTab === "boja" && (
                      <div className="flex flex-wrap gap-2">
                        {BG_PRESETS.map((p) => (
                          <button key={p.id} title={p.label} onClick={() => selectBg("color", p.value)}
                            className={`w-9 h-9 rounded-xl border-2 transition-all ${bg.type === "color" && bg.value === p.value ? "border-primary scale-110 shadow-md" : "border-transparent hover:border-muted-foreground"}`}
                            style={{ backgroundColor: p.value }} />
                        ))}
                      </div>
                    )}

                    {bgTab === "prijelaz" && (
                      <div className="grid grid-cols-4 gap-2">
                        {GRADIENT_PRESETS.map((g) => (
                          <button key={g.id} title={g.label} onClick={() => selectBg("gradient", g.value)}
                            className={`h-11 rounded-xl border-2 transition-all ${bg.type === "gradient" && bg.value === g.value ? "border-primary scale-105 shadow-md" : "border-transparent hover:border-muted-foreground"}`}
                            style={{ background: g.value }} />
                        ))}
                      </div>
                    )}

                    {bgTab === "uzorak" && (
                      <div className="grid grid-cols-2 gap-2">
                        {PATTERN_PRESETS.map((p) => (
                          <button key={p.id} onClick={() => selectBg("pattern", p.value)}
                            className={`h-12 rounded-xl border-2 transition-all flex items-center justify-center text-[11px] font-bold text-foreground/70 ${bg.type === "pattern" && bg.value === p.value ? "border-primary scale-105 shadow-md" : "border-card-border hover:border-muted-foreground"}`}
                            style={{ background: p.value }}>
                            {p.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {bgTab === "slika" && (
                      <div className="space-y-2">
                        <button onClick={() => bgFileRef.current?.click()}
                          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-muted rounded-xl py-3.5 text-sm font-semibold text-muted-foreground hover:text-foreground hover:border-primary transition">
                          <Camera className="w-4 h-4" /> Slika iz galerije
                        </button>
                        <button onClick={() => setShowBgBing(true)}
                          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-3.5 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
                          <Globe className="w-4 h-4" /> Slika s interneta
                        </button>
                        <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgImageUpload} />
                        {bg.type === "image" && (
                          <button onClick={() => selectBg("color", "#faf8f4")} className="text-xs text-rose-500 font-semibold underline">
                            Ukloni sliku
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ── TAB: TEMA ── */}
                {editTab === "tema" && (
                  <>
                    {/* Sub-tab switcher */}
                    <div className="flex rounded-xl overflow-hidden border border-input text-xs font-bold">
                      {([["tema", "Tema"], ["font", "Font"], ["boja", "Boja teksta"], ["velicina", "Veličina teksta"]] as [TemaSubTab, string][]).map(([tab, label]) => (
                        <button key={tab} onClick={() => setTemaSubTab(tab)}
                          className={`flex-1 py-2 transition-all ${temaSubTab === tab ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted/20"}`}>
                          {label}
                        </button>
                      ))}
                    </div>

                    {/* Teme */}
                    {temaSubTab === "tema" && (
                      <div className="grid grid-cols-5 gap-2">
                        {THEME_COLORS.map((c) => (
                          <button key={c.id} title={c.label} onClick={() => changeTheme({ colorId: c.id })}
                            className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${theme.colorId === c.id ? "border-foreground scale-105 shadow-md" : "border-card-border hover:border-muted-foreground"}`}>
                            <div className="w-7 h-7 rounded-full shadow-sm" style={{ backgroundColor: c.swatch }} />
                            <span className="text-[9px] font-bold text-muted-foreground leading-tight text-center">{c.label}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Font */}
                    {temaSubTab === "font" && (
                      <div className="grid grid-cols-2 gap-2">
                        {THEME_FONTS.map((f) => (
                          <button key={f.id} onClick={() => changeTheme({ fontId: f.id })}
                            className={`py-2.5 px-3 rounded-xl border-2 text-sm font-bold transition-all text-left ${theme.fontId === f.id ? "border-primary bg-primary/10" : "border-card-border hover:border-muted-foreground"}`}
                            style={{ fontFamily: f.value }}>
                            {f.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Boja teksta */}
                    {temaSubTab === "boja" && (
                      <div className="flex flex-wrap gap-2">
                        {PROFILE_TEXT_COLORS.map((tc) => (
                          <button key={tc.id} title={tc.label} onClick={() => changeTextColor(tc.value)}
                            className={`w-9 h-9 rounded-xl border-2 transition-all shadow-sm ${profileTextColor === tc.value ? "border-primary scale-110 shadow-md" : "border-card-border hover:border-muted-foreground"}`}
                            style={{ backgroundColor: tc.value, outline: tc.value === "#ffffff" ? "1px solid #e5e7eb" : undefined }} />
                        ))}
                      </div>
                    )}

                    {/* Veličina teksta */}
                    {temaSubTab === "velicina" && (
                      <div className="flex flex-wrap gap-2">
                        {FONT_SIZES.map((s) => (
                          <button key={s.id} onClick={() => changeTheme({ fontSizeId: s.id })}
                            className={`px-3 py-2 rounded-xl border-2 font-bold transition-all text-sm ${theme.fontSizeId === s.id ? "border-primary bg-primary text-primary-foreground" : "border-card-border bg-card hover:border-muted-foreground"}`}>
                            {s.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── STATS ROW ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: <Flame className="w-6 h-6 text-orange-500" />, val: stats.currentStreak, label: "Niz dana" },
          { icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />, val: progress.completed, label: "Danas" },
          { icon: <TrendingUp className="w-6 h-6 text-purple-500" />, val: stats.totalTasks, label: "Ukupno" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + i * 0.05 }}
            className="bg-card border border-card-border rounded-2xl p-4 flex flex-col items-center shadow-sm">
            {s.icon}
            <span className="text-2xl font-bold mt-1">{s.val}</span>
            <span className="text-xs text-muted-foreground text-center leading-tight">{s.label}</span>
          </motion.div>
        ))}
      </div>

      {/* ── CATEGORIES ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">Današnje kategorije</h2>
        </div>
        <div className="space-y-3">
          {categoryList.map((cat, idx) => {
            const catTasks = getEffectiveTasks().filter((t) => t.category === cat);
            const doneCount = todayCompleted.filter((id) => catTasks.some((t) => t.id === id)).length;
            const pct = catTasks.length > 0 ? Math.round((doneCount / catTasks.length) * 100) : 0;
            const info = CATEGORIES[cat];
            const iconBg = CATEGORY_ICON_BG[cat];
            return (
              <motion.div key={cat} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + idx * 0.06 }}
                onClick={() => setLocation("/zadaci?cat=" + cat)}
                className="bg-card border border-card-border rounded-2xl p-4 flex items-center gap-4 shadow-sm cursor-pointer hover:shadow-md hover:border-primary/30 transition-all active:scale-[0.98]">
                <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
                  {CATEGORY_ICONS[cat]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-base">{info.label}</span>
                    <span className="text-sm font-semibold text-muted-foreground">{doneCount}/{catTasks.length}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                    <motion.div className={`h-full rounded-full ${iconBg}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: "easeOut", delay: 0.25 + idx * 0.06 }} />
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </motion.div>
            );
          })}
        </div>
      </div>

      {progress.completed === progress.total && progress.total > 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl bg-emerald-100 border border-emerald-200 p-5 text-center">
          <p className="text-2xl font-bold text-emerald-700">Sve gotovo! Bravo!</p>
          <p className="text-emerald-600 mt-1">Danas si završio/la sve zadatke.</p>
        </motion.div>
      )}

      {/* ── STATS BAR ── */}
      {(() => {
        const allT = getEffectiveTasks();
        const earnedXp = allT.filter((t) => todayCompleted.includes(t.id)).reduce((s, t) => s + t.xp, 0);
        const totalXpPossible = allT.reduce((s, t) => s + t.xp, 0);
        return (
          <div className="bg-muted/50 border border-card-border rounded-2xl px-4 py-3 flex items-center justify-around text-center">
            <div>
              <div className="text-[10px] text-muted-foreground font-semibold">Kategorije</div>
              <div className="text-xl font-black text-primary mt-0.5">{categoryList.length}</div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground font-semibold">Zadaci</div>
              <div className="text-xl font-black text-primary mt-0.5">{progress.completed}<span className="text-sm font-semibold text-muted-foreground">/{progress.total}</span></div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground font-semibold">Bodovi</div>
              <div className="text-xl font-black text-primary mt-0.5">{earnedXp}<span className="text-sm font-semibold text-muted-foreground">/{totalXpPossible}</span></div>
            </div>
          </div>
        );
      })()}

      <div onClick={() => setLocation("/bedzevi")}
        className="bg-card border border-card-border rounded-2xl p-4 flex items-center justify-between shadow-sm cursor-pointer hover:shadow-md hover:border-primary/30 transition-all active:scale-[0.98]">
        <div className="flex items-center gap-3">
          <Star className="w-6 h-6 text-yellow-500" />
          <div>
            <p className="font-bold text-base">Bedževi</p>
            <p className="text-xs text-muted-foreground">{stats.earnedBadges.length} osvoj.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black text-primary">{stats.earnedBadges.length}</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      <div onClick={() => setLocation("/nagrade")}
        className="bg-card border border-card-border rounded-2xl p-4 flex items-center justify-between shadow-sm cursor-pointer hover:shadow-md hover:border-primary/30 transition-all active:scale-[0.98]">
        <div className="flex items-center gap-3">
          <Gift className="w-6 h-6 text-pink-500" />
          <div>
            <p className="font-bold text-base">Nagrade</p>
            <p className="text-xs text-muted-foreground">{stats.totalXp} bodova raspoloživo{redeemedCount > 0 ? ` · ${redeemedCount} iskor.` : ""}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {redeemedCount > 0 && <span className="text-2xl font-black text-pink-500">{redeemedCount}</span>}
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}
