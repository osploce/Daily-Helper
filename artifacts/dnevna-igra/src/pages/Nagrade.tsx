import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Check, X, Gift, History, Printer, BarChart2 } from "lucide-react";
import {
  getStats, getEffectiveRewards, addCustomReward, deleteReward, editReward, redeemReward,
  getRedemptionHistory, RedemptionRecord,
} from "@/lib/gameStorage";
import type { RewardDef } from "@/lib/gameData";

const EMOJI_OPTIONS = ["🍫","🥤","🌿","🎵","🎮","📺","🛁","🛌","🎬","🍕","📚","🧘","🎁","🍰","🍦","🍹","🎉","🏖️","🎭","💆","🎪","🎡","🏆","💐","🍜","🎂","🛒","✈️","🌍","🧁"];

interface EditState { label: string; emoji: string; cost: string }
type MainTab = "nagrade" | "povijest";

function buildHistorySummary(history: RedemptionRecord[]) {
  const map: Record<string, { label: string; emoji: string; count: number; dates: string[] }> = {};
  for (const r of history) {
    if (!map[r.rewardId]) {
      map[r.rewardId] = { label: r.rewardLabel, emoji: r.rewardEmoji, count: 0, dates: [] };
    }
    map[r.rewardId].count += 1;
    map[r.rewardId].dates.push(r.date);
  }
  return Object.values(map).sort((a, b) => b.count - a.count);
}

function handlePrint(history: RedemptionRecord[]) {
  const sorted = [...history].sort((a, b) => b.timestamp - a.timestamp);
  const summary = buildHistorySummary(history);

  const html = `<!DOCTYPE html>
<html lang="hr">
<head>
  <meta charset="UTF-8">
  <title>Iskorištene nagrade – Daily Helper</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 32px; color: #111; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    p.sub { color: #666; font-size: 13px; margin-bottom: 24px; }
    h2 { font-size: 16px; margin: 20px 0 8px; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { text-align: left; background: #f5f5f5; padding: 8px 10px; border: 1px solid #ddd; }
    td { padding: 7px 10px; border: 1px solid #ddd; }
    tr:nth-child(even) td { background: #fafafa; }
    .badge { display: inline-block; background: #f0fdf4; color: #15803d; font-weight: bold; padding: 2px 8px; border-radius: 12px; font-size: 12px; }
  </style>
</head>
<body>
  <h1>🎁 Iskorištene nagrade – Daily Helper</h1>
  <p class="sub">Ispisano: ${new Date().toLocaleDateString("hr-HR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>

  <h2>Sažetak po nagradi</h2>
  <table>
    <thead><tr><th>Nagrada</th><th>Ukupno puta</th><th>Datumi</th></tr></thead>
    <tbody>
      ${summary.map(s => `<tr>
        <td>${s.emoji} ${s.label}</td>
        <td><span class="badge">${s.count}×</span></td>
        <td>${s.dates.join(", ")}</td>
      </tr>`).join("")}
    </tbody>
  </table>

  <h2>Kronološki popis</h2>
  <table>
    <thead><tr><th>#</th><th>Nagrada</th><th>Datum</th></tr></thead>
    <tbody>
      ${sorted.map((r, i) => `<tr>
        <td>${i + 1}</td>
        <td>${r.rewardEmoji} ${r.rewardLabel}</td>
        <td>${r.date}</td>
      </tr>`).join("")}
    </tbody>
  </table>
</body>
</html>`;

  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}

export default function Nagrade() {
  const [rewards, setRewards] = useState(() => getEffectiveRewards());
  const [stats, setStats] = useState(getStats);
  const [managing, setManaging] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditState>({ label: "", emoji: "", cost: "" });
  const [adding, setAdding] = useState(false);
  const [newState, setNewState] = useState<EditState>({ label: "", emoji: "🎁", cost: "" });
  const [toast, setToast] = useState<string | null>(null);
  const [mainTab, setMainTab] = useState<MainTab>("nagrade");
  const [historyView, setHistoryView] = useState<"kronolosko" | "sazetak">("kronolosko");
  const [history, setHistory] = useState<RedemptionRecord[]>(() => getRedemptionHistory());

  function refresh() {
    setRewards(getEffectiveRewards());
    setStats(getStats());
    setHistory(getRedemptionHistory());
  }

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 2500); }

  function handleRedeem(reward: RewardDef) {
    const result = redeemReward(reward.id);
    showToast(result.message);
    if (result.success) refresh();
  }

  function handleDelete(id: string) { deleteReward(id); refresh(); }

  function startEdit(r: RewardDef) { setEditingId(r.id); setEditState({ label: r.label, emoji: r.emoji, cost: String(r.cost) }); }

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

  const sortedHistory = [...history].sort((a, b) => b.timestamp - a.timestamp);
  const summary = buildHistorySummary(history);

  return (
    <div className="space-y-5 relative">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-0 right-0 mx-auto max-w-xs z-50 bg-foreground text-background font-bold text-sm rounded-2xl px-4 py-3 text-center shadow-xl">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold">Nagrade</h2>
          <p className="text-muted-foreground text-base mt-0.5">Zamijeni bodove za nagrade</p>
        </div>
        {mainTab === "nagrade" && (
          <button data-testid="button-manage-rewards"
            onClick={() => { setManaging((m) => !m); setEditingId(null); setAdding(false); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${managing ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
            {managing ? "Gotovo" : "Uredi"}
          </button>
        )}
      </div>

      {/* Main tabs */}
      <div className="flex rounded-2xl overflow-hidden border border-card-border">
        <button onClick={() => setMainTab("nagrade")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold transition-all ${mainTab === "nagrade" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
          <Gift className="w-4 h-4" />
          Nagrade
        </button>
        <button onClick={() => { setMainTab("povijest"); refresh(); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold transition-all ${mainTab === "povijest" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
          <History className="w-4 h-4" />
          Povijest
          {history.length > 0 && <span className="bg-white/30 rounded-full text-xs px-1.5 py-0.5 font-black">{history.length}</span>}
        </button>
      </div>

      {/* ── NAGRADE TAB ── */}
      {mainTab === "nagrade" && (
        <>
          {/* Balance */}
          <div className="bg-primary/10 border border-primary/20 rounded-2xl px-4 py-3 flex items-center gap-3">
            <Gift className="w-6 h-6 text-primary" />
            <div>
              <span className="font-black text-primary text-xl">{stats.totalXp}</span>
              <span className="text-sm font-semibold text-muted-foreground ml-1.5">bodova na raspolaganju</span>
            </div>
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
                      <select className="text-2xl bg-muted rounded-xl px-2 py-1 border-none focus:outline-none" value={editState.emoji} onChange={(e) => setEditState((s) => ({ ...s, emoji: e.target.value }))}>
                        {EMOJI_OPTIONS.map((em) => <option key={em} value={em}>{em}</option>)}
                      </select>
                      <input className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                        value={editState.label} onChange={(e) => setEditState((s) => ({ ...s, label: e.target.value }))} placeholder="Naziv nagrade..." />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="number" min="1" className="w-24 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                        value={editState.cost} onChange={(e) => setEditState((s) => ({ ...s, cost: e.target.value }))} placeholder="Bodovi..." />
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
                <motion.div key={reward.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className={`bg-card border rounded-2xl p-4 flex flex-col items-center text-center gap-2 shadow-sm transition-all ${canAfford && !managing ? "border-primary/30" : "border-card-border"}`}>
                  <div className="text-4xl">{reward.emoji}</div>
                  <p className="font-bold text-sm leading-tight">{reward.label}</p>
                  <p className={`text-xs font-black ${canAfford ? "text-primary" : "text-muted-foreground"}`}>{reward.cost} bodova</p>
                  {managing ? (
                    <div className="flex gap-2 mt-1">
                      <button data-testid={`button-edit-reward-${reward.id}`} onClick={() => startEdit(reward)} className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center hover:bg-sky-100 transition">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button data-testid={`button-delete-reward-${reward.id}`} onClick={() => handleDelete(reward.id)} className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button data-testid={`button-redeem-${reward.id}`} onClick={() => handleRedeem(reward)} disabled={!canAfford}
                      className={`w-full py-1.5 rounded-xl text-xs font-bold transition-all ${canAfford ? "bg-primary text-primary-foreground hover:opacity-90 active:scale-95" : "bg-muted text-muted-foreground cursor-not-allowed"}`}>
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
                      <select className="text-2xl bg-muted rounded-xl px-2 py-1 border-none focus:outline-none" value={newState.emoji} onChange={(e) => setNewState((s) => ({ ...s, emoji: e.target.value }))}>
                        {EMOJI_OPTIONS.map((em) => <option key={em} value={em}>{em}</option>)}
                      </select>
                      <input className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                        value={newState.label} onChange={(e) => setNewState((s) => ({ ...s, label: e.target.value }))} placeholder="Naziv nagrade..." autoFocus />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="number" min="1" className="w-24 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                        value={newState.cost} onChange={(e) => setNewState((s) => ({ ...s, cost: e.target.value }))} placeholder="Bodovi..." />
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
                  <button data-testid="button-add-reward" onClick={() => setAdding(true)}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-muted py-4 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted/20 transition">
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
        </>
      )}

      {/* ── POVIJEST TAB ── */}
      {mainTab === "povijest" && (
        <div className="space-y-4">
          {history.length === 0 ? (
            <div className="bg-card border border-card-border rounded-2xl p-8 text-center space-y-3">
              <div className="text-5xl">🎁</div>
              <p className="font-bold text-lg">Još nema iskorištenih nagrada</p>
              <p className="text-muted-foreground text-sm">Zamijeni neku nagradu bodovima i ona će se ovdje prikazati.</p>
            </div>
          ) : (
            <>
              {/* Sub-tabs + Print */}
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl overflow-hidden border border-card-border flex-1">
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
                <button onClick={() => handlePrint(history)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-card border border-card-border text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted/20 transition shrink-0">
                  <Printer className="w-3.5 h-3.5" />
                  Ispiši
                </button>
              </div>

              {/* Kronološki */}
              {historyView === "kronolosko" && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">Ukupno: {history.length} iskorištenih nagrada</p>
                  {sortedHistory.map((r, idx) => (
                    <motion.div key={r.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.02 }}
                      className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3">
                      <span className="text-2xl shrink-0">{r.rewardEmoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{r.rewardLabel}</p>
                        <p className="text-xs text-muted-foreground">{r.date}</p>
                      </div>
                      <span className="text-xs font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5 shrink-0">
                        #{sortedHistory.length - idx}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Sažetak */}
              {historyView === "sazetak" && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">{summary.length} vrsta nagrada iskorišteno</p>
                  {summary.map((s, idx) => (
                    <motion.div key={s.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }}
                      className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3">
                      <span className="text-2xl shrink-0">{s.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm">{s.label}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          Zadnji put: {s.dates[s.dates.length - 1]}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xl font-black text-primary">{s.count}×</p>
                        <p className="text-[10px] text-muted-foreground">puta</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
