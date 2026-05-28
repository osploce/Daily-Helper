import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Printer, Plus, Pencil, Trash2, Check, X, Gift } from "lucide-react";
import {
  Star, CheckCircle2, Award, Trophy, Flame, Zap, Crown,
  Heart, Users, Home, Brain, Activity, Gem, Lock, Briefcase
} from "lucide-react";
import { BADGES, REWARDS } from "@/lib/gameData";
import {
  getStats, getPlayerName,
  getEffectiveRewards, addCustomReward, deleteReward, editReward, redeemReward,
} from "@/lib/gameStorage";
import type { RewardDef } from "@/lib/gameData";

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
  0: "#fb923c", 1: "#34d399", 2: "#38bdf8", 3: "#a78bfa", 4: "#fb7185",
  5: "#fbbf24", 6: "#22d3ee", 7: "#86efac", 8: "#f97316", 9: "#818cf8",
  10: "#f472b6", 11: "#2dd4bf", 12: "#c084fc", 13: "#e879f9",
};

function handlePrint(earned: string[], playerName: string) {
  const earnedBadges = BADGES.filter((b) => earned.includes(b.id));
  const html = `<!DOCTYPE html>
<html lang="hr"><head><meta charset="UTF-8"/><title>Daily Helper App — Moji bedževi</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,sans-serif;padding:40px;background:#fff;color:#1e293b}
h1{text-align:center;font-size:24px;margin-bottom:4px}.sub{text-align:center;color:#64748b;font-size:14px;margin-bottom:32px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.badge{border:2px solid #e2e8f0;border-radius:16px;padding:20px 12px;text-align:center}
.icon{width:56px;height:56px;border-radius:12px;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:24px}
.label{font-weight:bold;font-size:14px;margin-bottom:4px}.desc{font-size:11px;color:#64748b}
.footer{text-align:center;margin-top:40px;color:#94a3b8;font-size:12px}@media print{body{padding:20px}}</style></head>
<body><h1>🏆 Moji bedževi</h1><p class="sub">Daily Helper App · ${playerName} · ${new Date().toLocaleDateString("hr-HR")}.</p>
<div class="grid">${earnedBadges.map((b, i) => `<div class="badge"><div class="icon" style="background:${COLOR_HEX[i % 14] ?? "#f59e0b"}22;color:${COLOR_HEX[i % 14] ?? "#f59e0b"}">★</div><div class="label">${b.label}</div><div class="desc">${b.description}</div></div>`).join("")}</div>
<div class="footer">Ispisano iz Daily Helper App</div><script>window.onload=()=>{window.print()};<\/script></body></html>`;
  const w = window.open("", "_blank");
  if (w) { w.document.write(html); w.document.close(); }
}

// ── NAGRADE TAB ────────────────────────────────────────────────────────────

const EMOJI_OPTIONS = ["🍫","☕","🌿","🎵","🎮","📺","🛁","🛌","🎬","🍕","📚","🧘","🎁","🍰","🍦","🍹","🎉","🏖️","🎭","💆"];

interface EditState { label: string; emoji: string; cost: string }

function NagradeTab() {
  const [rewards, setRewards] = useState(() => getEffectiveRewards());
  const [stats, setStats] = useState(getStats);
  const [managing, setManaging] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditState>({ label: "", emoji: "", cost: "" });
  const [adding, setAdding] = useState(false);
  const [newState, setNewState] = useState<EditState>({ label: "", emoji: "🎁", cost: "" });
  const [toast, setToast] = useState<string | null>(null);

  function refresh() {
    setRewards(getEffectiveRewards());
    setStats(getStats());
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function handleRedeem(reward: RewardDef) {
    const result = redeemReward(reward.id);
    showToast(result.message);
    if (result.success) refresh();
  }

  function handleDelete(id: string) {
    deleteReward(id);
    refresh();
  }

  function startEdit(r: RewardDef) {
    setEditingId(r.id);
    setEditState({ label: r.label, emoji: r.emoji, cost: String(r.cost) });
  }

  function saveEdit(id: string) {
    const cost = parseInt(editState.cost, 10);
    if (!editState.label.trim() || isNaN(cost) || cost < 1) return;
    editReward(id, { label: editState.label.trim(), emoji: editState.emoji, cost });
    setEditingId(null);
    refresh();
  }

  function handleAddReward() {
    const cost = parseInt(newState.cost, 10);
    if (!newState.label.trim() || isNaN(cost) || cost < 1) return;
    addCustomReward(newState.label.trim(), newState.emoji, cost);
    setAdding(false);
    setNewState({ label: "", emoji: "🎁", cost: "" });
    refresh();
  }

  return (
    <div className="space-y-4 relative">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-0 right-0 mx-auto max-w-xs z-50 bg-foreground text-background font-bold text-sm rounded-2xl px-4 py-3 text-center shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Balance + manage btn */}
      <div className="flex items-center justify-between">
        <div className="bg-primary/10 border border-primary/20 rounded-2xl px-4 py-2 flex items-center gap-2">
          <Gift className="w-5 h-5 text-primary" />
          <span className="font-black text-primary text-lg">{stats.totalXp}</span>
          <span className="text-sm font-semibold text-muted-foreground">bodova</span>
        </div>
        <button
          data-testid="button-manage-rewards"
          onClick={() => { setManaging((m) => !m); setEditingId(null); setAdding(false); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${managing ? "bg-primary text-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"}`}
        >
          {managing ? "Gotovo" : "Uredi"}
        </button>
      </div>

      {/* Rewards grid */}
      <div className="grid grid-cols-2 gap-3">
        {rewards.map((reward) => {
          const canAfford = stats.totalXp >= reward.cost;
          const isEditing = editingId === reward.id;

          if (managing && isEditing) {
            return (
              <motion.div key={reward.id} layout className="col-span-2 bg-card border border-primary/30 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <select
                    className="text-2xl bg-muted rounded-xl px-2 py-1 border-none focus:outline-none"
                    value={editState.emoji}
                    onChange={(e) => setEditState((s) => ({ ...s, emoji: e.target.value }))}
                  >
                    {EMOJI_OPTIONS.map((em) => <option key={em} value={em}>{em}</option>)}
                  </select>
                  <input
                    className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    value={editState.label}
                    onChange={(e) => setEditState((s) => ({ ...s, label: e.target.value }))}
                    placeholder="Naziv nagrade..."
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    className="w-28 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    value={editState.cost}
                    onChange={(e) => setEditState((s) => ({ ...s, cost: e.target.value }))}
                    placeholder="Bodovi..."
                  />
                  <span className="text-sm text-muted-foreground font-semibold">bodova</span>
                  <button onClick={() => saveEdit(reward.id)} className="ml-auto w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition">
                    <Check className="w-5 h-5" />
                  </button>
                  <button onClick={() => setEditingId(null)} className="w-9 h-9 rounded-xl bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={reward.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`bg-card border rounded-2xl p-4 flex flex-col items-center text-center gap-2 shadow-sm transition-all ${canAfford && !managing ? "border-primary/30" : "border-card-border"}`}
            >
              <div className="text-4xl">{reward.emoji}</div>
              <p className="font-bold text-sm leading-tight">{reward.label}</p>
              <p className={`text-xs font-black ${canAfford ? "text-primary" : "text-muted-foreground"}`}>
                {reward.cost} bodova
              </p>

              {managing ? (
                <div className="flex gap-2 mt-1">
                  <button
                    data-testid={`button-edit-reward-${reward.id}`}
                    onClick={() => startEdit(reward)}
                    className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center hover:bg-sky-100 transition"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    data-testid={`button-delete-reward-${reward.id}`}
                    onClick={() => handleDelete(reward.id)}
                    className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  data-testid={`button-redeem-${reward.id}`}
                  onClick={() => handleRedeem(reward)}
                  disabled={!canAfford}
                  className={`w-full py-1.5 rounded-xl text-xs font-bold transition-all ${canAfford ? "bg-primary text-foreground hover:opacity-90 active:scale-95" : "bg-muted text-muted-foreground cursor-not-allowed"}`}
                >
                  {canAfford ? "Zamijeni" : `Još ${reward.cost - stats.totalXp} bod.`}
                </button>
              )}
            </motion.div>
          );
        })}

        {/* Add new reward */}
        {managing && (
          <motion.div layout className="col-span-2">
            {adding ? (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-primary/30 rounded-2xl p-4 space-y-3">
                <p className="font-bold text-sm">Nova nagrada</p>
                <div className="flex items-center gap-2">
                  <select
                    className="text-2xl bg-muted rounded-xl px-2 py-1 border-none focus:outline-none"
                    value={newState.emoji}
                    onChange={(e) => setNewState((s) => ({ ...s, emoji: e.target.value }))}
                  >
                    {EMOJI_OPTIONS.map((em) => <option key={em} value={em}>{em}</option>)}
                  </select>
                  <input
                    className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    value={newState.label}
                    onChange={(e) => setNewState((s) => ({ ...s, label: e.target.value }))}
                    placeholder="Naziv nagrade..."
                    autoFocus
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    className="w-28 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    value={newState.cost}
                    onChange={(e) => setNewState((s) => ({ ...s, cost: e.target.value }))}
                    placeholder="Bodovi..."
                  />
                  <span className="text-sm text-muted-foreground font-semibold">bodova</span>
                  <button onClick={handleAddReward} className="ml-auto w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition">
                    <Check className="w-5 h-5" />
                  </button>
                  <button onClick={() => setAdding(false)} className="w-9 h-9 rounded-xl bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <button
                data-testid="button-add-reward"
                onClick={() => setAdding(true)}
                className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-muted py-4 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted/20 transition"
              >
                <Plus className="w-4 h-4" />
                Dodaj nagradu
              </button>
            )}
          </motion.div>
        )}
      </div>

      {!managing && (
        <p className="text-xs text-center text-muted-foreground">
          Završavaj zadatke kako bi skupio/la bodove i zamijenio/la ih za nagrade.
        </p>
      )}
    </div>
  );
}

// ── MAIN COMPONENT ─────────────────────────────────────────────────────────

type Tab = "bedzevi" | "nagrade";

export default function Badges() {
  const [tab, setTab] = useState<Tab>("bedzevi");
  const stats = getStats();
  const earned = stats.earnedBadges;
  const playerName = getPlayerName() ?? "Igrač";

  return (
    <div className="space-y-5">
      {/* Tab switcher */}
      <div className="flex rounded-2xl bg-muted p-1 gap-1">
        <button
          data-testid="tab-bedzevi"
          onClick={() => setTab("bedzevi")}
          className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${tab === "bedzevi" ? "bg-card shadow text-foreground" : "text-muted-foreground"}`}
        >
          Bedževi
        </button>
        <button
          data-testid="tab-nagrade"
          onClick={() => setTab("nagrade")}
          className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${tab === "nagrade" ? "bg-card shadow text-foreground" : "text-muted-foreground"}`}
        >
          Nagrade
        </button>
      </div>

      {tab === "bedzevi" && (
        <>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold">Bedževi</h2>
              <p className="text-muted-foreground text-base mt-0.5">
                {earned.length} od {BADGES.length} osvojeno
              </p>
            </div>
            {earned.length > 0 && (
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
                  className={`rounded-2xl border shadow-sm flex flex-col items-center text-center p-5 gap-2 ${isEarned ? "border-transparent" : "border-card-border bg-card opacity-60"}`}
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
                  <p className={`font-bold text-sm leading-tight ${isEarned ? "" : "text-muted-foreground"}`}>{badge.label}</p>
                  <p className="text-xs text-muted-foreground leading-tight">{badge.description}</p>
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      {tab === "nagrade" && <NagradeTab />}
    </div>
  );
}
