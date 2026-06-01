import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Printer, Pencil, Trash2, Check, X, Plus, Lock, Star as StarIcon, Globe, Camera, History, BarChart2 } from "lucide-react";
import {
  Star, CheckCircle2, Award, Trophy, Flame, Zap, Crown,
  Heart, Users, Home, Brain, Activity, Gem, Briefcase,
  Sparkles, Shield, Rocket,
} from "lucide-react";
import { BADGES } from "@/lib/gameData";
import {
  getStats, getPlayerName,
  getBadgeCustomization, getDeletedBuiltInBadges, customizeBadge, deleteBuiltInBadge,
  getCustomBadges, addCustomBadge, deleteCustomBadge, customizeCustomBadge,
  getEarnedCustomBadges, toggleCustomBadgeEarned,
  getBadgeHistory, BadgeHistoryRecord,
} from "@/lib/gameStorage";
import type { CustomBadgeDef } from "@/lib/gameStorage";
import { BingSearchModal } from "@/components/BingSearchModal";

const isImg = (s: string) => s.startsWith("data:") || s.startsWith("http");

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
  sparkles: <Sparkles className="w-8 h-8" />,
  shield: <Shield className="w-8 h-8" />,
  rocket: <Rocket className="w-8 h-8" />,
};

const BADGE_COLORS = [
  "from-yellow-400 to-orange-400", "from-emerald-400 to-teal-500",
  "from-sky-400 to-blue-500", "from-purple-400 to-violet-500",
  "from-rose-400 to-pink-500", "from-amber-400 to-yellow-500",
  "from-cyan-400 to-sky-500", "from-lime-400 to-emerald-500",
  "from-orange-400 to-red-500", "from-indigo-400 to-purple-500",
  "from-pink-400 to-rose-500", "from-teal-400 to-cyan-500",
  "from-violet-400 to-purple-600", "from-fuchsia-400 to-pink-500",
  "from-green-400 to-emerald-500", "from-blue-400 to-indigo-500",
  "from-red-400 to-rose-500", "from-yellow-500 to-amber-500",
  "from-teal-500 to-green-400", "from-purple-500 to-fuchsia-500",
];

const COLOR_HEX: Record<number, string> = {
  0: "#fb923c", 1: "#34d399", 2: "#38bdf8", 3: "#a78bfa", 4: "#fb7185",
  5: "#fbbf24", 6: "#22d3ee", 7: "#86efac", 8: "#f97316", 9: "#818cf8",
  10: "#f472b6", 11: "#2dd4bf", 12: "#c084fc", 13: "#e879f9",
  14: "#4ade80", 15: "#60a5fa", 16: "#f87171", 17: "#fcd34d",
  18: "#2dd4bf", 19: "#e879f9",
};

const BADGE_ICON_EMOJIS = [
  "🏆","⭐","🎯","🥇","🎖️","💫","✨","🌟","🔥","⚡",
  "💎","👑","🦁","🚀","🛡️","🧠","💪","❤️","🤩","🎪",
  "🌈","🦋","🌸","🍀","🎁","🎉","🦄","🧸","🎨","🌻",
  "🏅","🥈","🥉","🎀","🌅","🎩","🎭","🃏","🎮","🎲",
  "🧩","🏹","🏓","🎠","🌊","🌍","🗻","🌋","🔑","💝",
];

type PendingDelete = { type: "builtin"; id: string } | { type: "custom"; id: string };

function ConfirmDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6"
      onClick={onCancel}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card border border-card-border rounded-2xl p-6 w-full max-w-xs shadow-xl space-y-4">
        <p className="font-bold text-base text-center">Sigurno želite izbrisati?</p>
        <div className="flex gap-3">
          <button onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm hover:bg-rose-600 active:scale-95 transition-all">
            Da
          </button>
          <button onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 active:scale-95 transition-all">
            Ne
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const ICON_EMOJI: Record<string, string> = {
  star: "⭐", "check-circle": "✅", award: "🎖️", trophy: "🏆",
  flame: "🔥", zap: "⚡", crown: "👑", heart: "❤️", users: "👥",
  home: "🏠", brain: "🧠", activity: "📊", gem: "💎", briefcase: "💼",
  sparkles: "✨", shield: "🛡️", rocket: "🚀",
};

const BADGE_BG_COLORS = [
  "#fef9c3","#dcfce7","#dbeafe","#f3e8ff","#ffe4e6",
  "#fef3c7","#e0f2fe","#ecfdf5","#fdf4ff","#fff7ed",
  "#fce7f3","#d1fae5","#ede9fe","#fef2f2","#f0fdf4",
  "#fff1f2","#f0f9ff","#fafaf9","#fffbeb","#f5f3ff",
];
const BADGE_BORDER_COLORS = [
  "#fbbf24","#34d399","#60a5fa","#a78bfa","#fb7185",
  "#f59e0b","#38bdf8","#6ee7b7","#e879f9","#fb923c",
  "#f472b6","#4ade80","#818cf8","#f87171","#86efac",
  "#fda4af","#7dd3fc","#d6d3d1","#fcd34d","#c084fc",
];

function handlePrint(earnedIds: string[], allLabels: { id: string; label: string; description: string; icon?: string }[], playerName: string) {
  const earned = allLabels.filter((b) => earnedIds.includes(b.id));
  const badgeHtml = earned.map((b, i) => {
    const emoji = ICON_EMOJI[b.icon ?? "star"] ?? "⭐";
    const bg = BADGE_BG_COLORS[i % BADGE_BG_COLORS.length];
    const border = BADGE_BORDER_COLORS[i % BADGE_BORDER_COLORS.length];
    return `<div class="badge" style="border-color:${border}"><div class="icon" style="background:${bg}">${emoji}</div><div class="label">${b.label}</div><div class="desc">${b.description}</div></div>`;
  }).join("");
  const html = `<!DOCTYPE html>
<html lang="hr"><head><meta charset="UTF-8"/><title>Daily Helper App — Moji bedževi</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,sans-serif;padding:40px;background:#fff;color:#1e293b}
h1{text-align:center;font-size:24px;margin-bottom:4px}.sub{text-align:center;color:#64748b;font-size:14px;margin-bottom:32px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.badge{border:2px solid #e2e8f0;border-radius:16px;padding:20px 12px;text-align:center}
.icon{width:60px;height:60px;border-radius:14px;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:32px}
.label{font-weight:bold;font-size:14px;margin-bottom:4px}.desc{font-size:11px;color:#64748b}
.footer{text-align:center;margin-top:40px;color:#94a3b8;font-size:12px}@media print{body{padding:20px}}</style></head>
<body><h1>🏆 Moji bedževi</h1>
<p class="sub">Daily Helper App · ${playerName} · ${new Date().toLocaleDateString("hr-HR")}.</p>
<div class="grid">${badgeHtml}</div>
<div class="footer">Ispisano iz Daily Helper App</div>
<script>window.onload=()=>{window.print()};window.onafterprint=()=>{window.close()};<\/script></body></html>`;
  const w = window.open("", "_blank");
  if (w) { w.document.write(html); w.document.close(); }
}

export default function Badges() {
  const [stats, setStats] = useState(getStats);
  const [deletedBuiltIn, setDeletedBuiltIn] = useState(getDeletedBuiltInBadges);
  const [customizations, setCustomizations] = useState(() =>
    Object.fromEntries(BADGES.map((b) => [b.id, getBadgeCustomization(b.id)]))
  );
  const [customBadges, setCustomBadges] = useState<CustomBadgeDef[]>(getCustomBadges);
  const [earnedCustom, setEarnedCustom] = useState<string[]>(getEarnedCustomBadges);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editIcon, setEditIcon] = useState("🏆");
  const [editIsCustom, setEditIsCustom] = useState(false);
  const [showEditIconPicker, setShowEditIconPicker] = useState(false);
  const [showBingEditSearch, setShowBingEditSearch] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const [addingBadge, setAddingBadge] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newIcon, setNewIcon] = useState("🏆");
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showBingNewSearch, setShowBingNewSearch] = useState(false);
  const imgRef = useRef<HTMLInputElement>(null);
  const editImgRef = useRef<HTMLInputElement>(null);

  const [mainTab, setMainTab] = useState<"bedzevi" | "povijest">("bedzevi");
  const [historyView, setHistoryView] = useState<"kronolosko" | "sazetak">("kronolosko");
  const [badgeHistory, setBadgeHistory] = useState<BadgeHistoryRecord[]>(() => getBadgeHistory());

  function refresh() {
    setStats(getStats());
    setDeletedBuiltIn(getDeletedBuiltInBadges());
    setCustomizations(Object.fromEntries(BADGES.map((b) => [b.id, getBadgeCustomization(b.id)])));
    setCustomBadges(getCustomBadges());
    setEarnedCustom(getEarnedCustomBadges());
    setBadgeHistory(getBadgeHistory());
  }

  function startEdit(id: string, label: string, desc: string, isCustom: boolean, icon: string) {
    setEditingId(id);
    setEditLabel(label);
    setEditDesc(desc);
    setEditIsCustom(isCustom);
    setEditIcon(icon);
    setShowEditIconPicker(false);
  }

  function commitEdit(id: string, isCustom: boolean) {
    const l = editLabel.trim(); const d = editDesc.trim();
    if (!l) return;
    if (isCustom) customizeCustomBadge(id, l, d, editIcon);
    else customizeBadge(id, l, d, editIcon);
    setEditingId(null);
    refresh();
  }

  function handleEditIconUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setEditIcon(reader.result as string); setShowEditIconPicker(false); };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    if (pendingDelete.type === "builtin") deleteBuiltInBadge(pendingDelete.id);
    else deleteCustomBadge(pendingDelete.id);
    setPendingDelete(null);
    refresh();
  }

  function handleAddBadge() {
    const l = newLabel.trim(); const d = newDesc.trim();
    if (!l) return;
    addCustomBadge(l, d, newIcon);
    setNewLabel(""); setNewDesc(""); setNewIcon("🏆"); setAddingBadge(false); setShowIconPicker(false);
    refresh();
  }

  function handleIconImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setNewIcon(reader.result as string); setShowIconPicker(false); };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const playerName = getPlayerName() ?? "Igrač";
  const earned = stats.earnedBadges;

  const visibleBuiltIn = BADGES.filter((b) => !deletedBuiltIn.includes(b.id));
  const allEarnedIds = [...earned, ...earnedCustom];
  const totalBadges = visibleBuiltIn.length + customBadges.length;
  const totalEarned = allEarnedIds.filter((id) =>
    visibleBuiltIn.some((b) => b.id === id) || customBadges.some((b) => b.id === id)
  ).length;

  const allBadgeLabels = [
    ...visibleBuiltIn.map((b) => ({ id: b.id, label: customizations[b.id]?.label ?? b.label, description: customizations[b.id]?.description ?? b.description, icon: b.icon })),
    ...customBadges.map((b) => ({ id: b.id, label: b.label, description: b.description, icon: b.icon })),
  ];

  let colorIdx = 0;

  function renderBadgeCard(
    id: string, label: string, description: string, icon: string | React.ReactNode,
    currentIconStr: string,
    isEarned: boolean, isCustom: boolean
  ) {
    const idx = colorIdx++;
    const colorClass = BADGE_COLORS[idx % BADGE_COLORS.length];

    return (
      <motion.div key={id} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: idx * 0.03, type: "spring", stiffness: 200 }}
        className={`rounded-2xl border shadow-sm flex flex-col items-center text-center p-4 gap-2 relative ${isEarned ? "border-transparent" : "border-card-border bg-card opacity-60"}`}>
        {isEarned ? (
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${colorClass} flex items-center justify-center text-white shadow-md`}>
            {typeof icon === "string"
              ? (isImg(icon)
                ? <img src={icon} alt="" className="w-10 h-10 rounded-full object-cover" />
                : <span className="text-3xl">{icon}</span>)
              : icon}
          </div>
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
            <Lock className="w-7 h-7" />
          </div>
        )}
        <p className={`font-bold text-sm leading-tight ${isEarned ? "" : "text-muted-foreground"}`}>{label}</p>
        <p className="text-xs text-muted-foreground leading-tight">{description}</p>

        {isCustom && (
          <button onClick={() => { toggleCustomBadgeEarned(id); refresh(); }}
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition ${isEarned ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
            {isEarned ? "✓ Earned" : "Označi zasluženim"}
          </button>
        )}

        <div className="flex gap-1.5 mt-auto">
          <button onClick={() => startEdit(id, label, description, isCustom, currentIconStr)}
            className="w-7 h-7 rounded-lg bg-sky-50 text-sky-500 flex items-center justify-center hover:bg-sky-100 transition">
            <Pencil className="w-3 h-3" />
          </button>
          <button onClick={() => setPendingDelete({ type: isCustom ? "custom" : "builtin", id })}
            className="w-7 h-7 rounded-lg bg-rose-50 text-rose-400 flex items-center justify-center hover:bg-rose-100 transition">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-5">
      <AnimatePresence>
        {pendingDelete && <ConfirmDialog onConfirm={confirmDelete} onCancel={() => setPendingDelete(null)} />}
      </AnimatePresence>

      {/* ── Edit badge modal ── */}
      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setEditingId(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()} className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <p className="font-bold text-lg">Uredi bedž</p>
            <div className="flex items-start gap-2">
              <button onClick={() => setShowEditIconPicker((v) => !v)}
                className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-input hover:bg-muted/80 transition shrink-0 overflow-hidden">
                {isImg(editIcon)
                  ? <img src={editIcon} alt="" className="w-full h-full object-cover" />
                  : <span className="text-2xl">{editIcon}</span>}
              </button>
              <div className="flex-1 space-y-2">
                <input className="w-full border border-input rounded-xl px-3 py-2 text-sm font-bold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  value={editLabel} onChange={(e) => setEditLabel(e.target.value)} placeholder="Naziv bedža" autoFocus />
                <input className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Opis" />
              </div>
            </div>
            {showEditIconPicker && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {BADGE_ICON_EMOJIS.map((em) => (
                    <button key={em} onClick={() => { setEditIcon(em); setShowEditIconPicker(false); }}
                      className={`text-2xl p-1.5 rounded-xl border-2 transition-all ${editIcon === em ? "border-primary bg-primary/10 scale-110" : "border-transparent hover:border-muted"}`}>{em}</button>
                  ))}
                </div>
                <button onClick={() => editImgRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-primary/40 rounded-xl py-2 text-sm font-semibold text-primary hover:bg-primary/5 transition">
                  <Camera className="w-4 h-4" /> Slika iz galerije
                </button>
                <button onClick={() => { setShowEditIconPicker(false); setShowBingEditSearch(true); }}
                  className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-2 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
                  <Globe className="w-4 h-4" /> Slika s interneta
                </button>
                <input ref={editImgRef} type="file" accept="image/*" className="hidden" onChange={handleEditIconUpload} />
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={() => setEditingId(null)} className="flex-1 py-2 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 transition flex items-center justify-center gap-1">
                <X className="w-4 h-4" /> Odustani
              </button>
              <button onClick={() => commitEdit(editingId, editIsCustom)} className="flex-1 py-2 rounded-xl bg-emerald-100 text-emerald-700 font-bold text-sm hover:bg-emerald-200 transition flex items-center justify-center gap-1">
                <Check className="w-4 h-4" /> Spremi
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showBingEditSearch && (
        <BingSearchModal onSelect={(url) => { setEditIcon(url); setShowBingEditSearch(false); }} onClose={() => setShowBingEditSearch(false)} />
      )}
      {showBingNewSearch && (
        <BingSearchModal onSelect={(url) => { setNewIcon(url); setShowBingNewSearch(false); }} onClose={() => setShowBingNewSearch(false)} />
      )}

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold">Bedževi</h2>
          <p className="text-muted-foreground text-base mt-0.5">{totalEarned} od {totalBadges} osvojeno</p>
        </div>
        {totalEarned > 0 && mainTab === "bedzevi" && (
          <button data-testid="button-print-badges" onClick={() => handlePrint(allEarnedIds, allBadgeLabels, playerName)}
            className="flex items-center gap-2 bg-muted text-foreground font-bold px-4 py-2 rounded-xl text-sm hover:bg-muted/80 transition-all shadow-sm">
            <Printer className="w-4 h-4" />
            Ispiši
          </button>
        )}
      </div>

      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }}
          animate={{ width: `${totalBadges > 0 ? (totalEarned / totalBadges) * 100 : 0}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }} />
      </div>

      {/* Main tabs */}
      <div className="flex rounded-2xl overflow-hidden border border-card-border">
        <button onClick={() => setMainTab("bedzevi")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold transition-all ${mainTab === "bedzevi" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
          <StarIcon className="w-4 h-4" />
          Bedževi
        </button>
        <button onClick={() => { setMainTab("povijest"); refresh(); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold transition-all ${mainTab === "povijest" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
          <History className="w-4 h-4" />
          Povijest
          {badgeHistory.length > 0 && <span className="bg-white/30 rounded-full text-xs px-1.5 py-0.5 font-black">{badgeHistory.length}</span>}
        </button>
      </div>

      {/* ── BEDŽEVI TAB ── */}
      {mainTab === "bedzevi" && (
        <div className="grid grid-cols-2 gap-4">
          {visibleBuiltIn.map((badge) => {
            const label = customizations[badge.id]?.label ?? badge.label;
            const description = customizations[badge.id]?.description ?? badge.description;
            const customIconStr = customizations[badge.id]?.icon;
            const icon = customIconStr
              ? (isImg(customIconStr)
                ? <img src={customIconStr} alt="" className="w-10 h-10 rounded-full object-cover" />
                : <span className="text-3xl">{customIconStr}</span>)
              : (ICON_MAP[badge.icon] ?? <StarIcon className="w-8 h-8" />);
            const rawIconStr = customIconStr ?? ICON_EMOJI[badge.icon] ?? "⭐";
            return renderBadgeCard(badge.id, label, description, icon, rawIconStr, earned.includes(badge.id), false);
          })}
          {customBadges.map((badge) => {
            const icon = badge.icon;
            return renderBadgeCard(badge.id, badge.label, badge.description, icon, badge.icon, earnedCustom.includes(badge.id), true);
          })}
          <motion.div layout className="col-span-2">
            <button onClick={() => setAddingBadge(true)}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary/8 border-2 border-primary/25 py-4 text-sm font-bold text-primary hover:bg-primary/15 hover:border-primary/50 transition-all">
              <Plus className="w-4 h-4" />
              Dodaj novi bedž
            </button>
          </motion.div>
        </div>
      )}

      {/* ── POVIJEST TAB ── */}
      {mainTab === "povijest" && (
        <div className="space-y-4">
          {badgeHistory.length === 0 ? (
            <div className="bg-card border border-card-border rounded-2xl p-8 text-center space-y-3">
              <div className="text-5xl">🏆</div>
              <p className="font-bold text-lg">Još nema osvojenih bedževa.</p>
              <p className="text-muted-foreground text-sm">Završavaj zadatke i bedževi će se ovdje bilježiti.</p>
            </div>
          ) : (
            <>
              <div className="flex rounded-xl overflow-hidden border border-card-border">
                <button onClick={() => setHistoryView("kronolosko")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold transition-all ${historyView === "kronolosko" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
                  <History className="w-3.5 h-3.5" />
                  Kronološki
                </button>
                <button onClick={() => setHistoryView("sazetak")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold transition-all ${historyView === "sazetak" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
                  <BarChart2 className="w-3.5 h-3.5" />
                  Sažetak
                </button>
              </div>

              {historyView === "kronolosko" && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">Ukupno: {badgeHistory.length} osvoj. bedževa</p>
                  {[...badgeHistory].sort((a, b) => b.timestamp - a.timestamp).map((r, idx) => {
                    const allIds = [...visibleBuiltIn.map(b => b.id), ...customBadges.map(b => b.id)];
                    const cidx = allIds.indexOf(r.badgeId);
                    const colorClass = BADGE_COLORS[(cidx >= 0 ? cidx : idx) % BADGE_COLORS.length];
                    const builtIn = visibleBuiltIn.find(b => b.id === r.badgeId);
                    const custom = customBadges.find(b => b.id === r.badgeId);
                    const iconStr = builtIn ? (customizations[builtIn.id]?.icon ?? ICON_EMOJI[builtIn.icon] ?? "⭐")
                      : custom ? custom.icon
                      : (ICON_EMOJI[r.icon] ?? r.icon);
                    return (
                      <motion.div key={`${r.badgeId}-${r.timestamp}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.02 }}
                        className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center text-white shadow-sm shrink-0`}>
                          {isImg(iconStr)
                            ? <img src={iconStr} alt="" className="w-6 h-6 rounded-full object-cover" />
                            : <span className="text-lg">{iconStr}</span>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{r.label}</p>
                          <p className="text-xs text-muted-foreground">{r.date}</p>
                        </div>
                        <span className="text-xs font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5 shrink-0">#{badgeHistory.length - idx}</span>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {historyView === "sazetak" && (() => {
                const summaryMap: Record<string, { badgeId: string; label: string; icon: string; count: number; dates: string[] }> = {};
                for (const r of badgeHistory) {
                  if (!summaryMap[r.badgeId]) summaryMap[r.badgeId] = { badgeId: r.badgeId, label: r.label, icon: r.icon, count: 0, dates: [] };
                  summaryMap[r.badgeId].count += 1;
                  summaryMap[r.badgeId].dates.push(r.date);
                }
                const summaryList = Object.values(summaryMap).sort((a, b) => b.count - a.count);
                return (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground">{summaryList.length} vrsta bedževa osvoj.</p>
                    {summaryList.map((s, idx) => {
                      const allIds = [...visibleBuiltIn.map(b => b.id), ...customBadges.map(b => b.id)];
                      const cidx = allIds.indexOf(s.badgeId ?? "");
                      const colorClass = BADGE_COLORS[(cidx >= 0 ? cidx : idx) % BADGE_COLORS.length];
                      const builtIn = visibleBuiltIn.find(b => b.id === s.badgeId);
                      const custom = customBadges.find(b => b.id === s.badgeId);
                      const iconStr = builtIn ? (customizations[builtIn.id]?.icon ?? ICON_EMOJI[builtIn.icon] ?? "⭐")
                        : custom ? custom.icon
                        : (ICON_EMOJI[s.icon] ?? s.icon);
                      return (
                      <motion.div key={s.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }}
                        className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center text-white shadow-sm shrink-0`}>
                          {isImg(iconStr)
                            ? <img src={iconStr} alt="" className="w-6 h-6 rounded-full object-cover" />
                            : <span className="text-lg">{iconStr}</span>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{s.label}</p>
                          <p className="text-xs text-muted-foreground">{s.dates.slice(-3).join(", ")}</p>
                        </div>
                        <span className="text-lg font-black text-primary shrink-0">{s.count}×</span>
                      </motion.div>
                    ); })}
                  </div>
                );
              })()}
            </>
          )}
        </div>
      )}

      {/* Add badge — centered modal */}
      <AnimatePresence>
        {addingBadge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
            onClick={() => { setAddingBadge(false); setNewLabel(""); setNewDesc(""); setShowIconPicker(false); }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <p className="font-bold text-base">Novi bedž</p>
                <button onClick={() => { setAddingBadge(false); setShowIconPicker(false); }} className="text-muted-foreground font-bold text-xl leading-none">✕</button>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => setShowIconPicker((v) => !v)}
                  className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-input hover:bg-muted/80 transition shrink-0 overflow-hidden">
                  {isImg(newIcon)
                    ? <img src={newIcon} alt="" className="w-full h-full object-cover" />
                    : <span className="text-2xl">{newIcon}</span>}
                </button>
                <div className="flex-1 space-y-2">
                  <input className="w-full border border-input rounded-xl px-3 py-2 text-sm font-bold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Naziv bedža" autoFocus />
                  <input className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Opis" />
                </div>
              </div>

              {showIconPicker && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {BADGE_ICON_EMOJIS.map((em) => (
                      <button key={em} onClick={() => { setNewIcon(em); setShowIconPicker(false); }}
                        className={`text-2xl p-1.5 rounded-xl border-2 transition-all ${newIcon === em ? "border-primary bg-primary/10 scale-110" : "border-transparent hover:border-muted"}`}>
                        {em}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => imgRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-primary/40 rounded-xl py-2 text-sm font-semibold text-primary hover:bg-primary/5 transition">
                    <Camera className="w-4 h-4" /> Slika iz galerije
                  </button>
                  <button onClick={() => { setShowIconPicker(false); setShowBingNewSearch(true); }}
                    className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-2 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
                    <Globe className="w-4 h-4" /> Slika s interneta
                  </button>
                  <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={handleIconImageUpload} />
                </motion.div>
              )}

              <div className="flex gap-2">
                <button onClick={handleAddBadge} className="flex-1 py-2.5 rounded-xl bg-emerald-100 text-emerald-700 font-bold text-sm hover:bg-emerald-200 transition flex items-center justify-center gap-1">
                  <Check className="w-4 h-4" /> Dodaj
                </button>
                <button onClick={() => { setAddingBadge(false); setShowIconPicker(false); }}
                  className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 transition flex items-center justify-center gap-1">
                  <X className="w-4 h-4" /> Odustani
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
