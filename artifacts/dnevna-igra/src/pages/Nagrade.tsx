import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Check, X, Gift } from "lucide-react";
import { getStats, getEffectiveRewards, addCustomReward, deleteReward, editReward, redeemReward } from "@/lib/gameStorage";
import type { RewardDef } from "@/lib/gameData";

const EMOJI_OPTIONS = ["🍫","☕","🌿","🎵","🎮","📺","🛁","🛌","🎬","🍕","📚","🧘","🎁","🍰","🍦","🍹","🎉","🏖️","🎭","💆","🎪","🎡","🏆","💐","🍜","🍷","🎂","🛒","✈️","🌍"];

interface EditState { label: string; emoji: string; cost: string }

export default function Nagrade() {
  const [rewards, setRewards] = useState(() => getEffectiveRewards());
  const [stats, setStats] = useState(getStats);
  const [managing, setManaging] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditState>({ label: "", emoji: "", cost: "" });
  const [adding, setAdding] = useState(false);
  const [newState, setNewState] = useState<EditState>({ label: "", emoji: "🎁", cost: "" });
  const [toast, setToast] = useState<string | null>(null);

  function refresh() { setRewards(getEffectiveRewards()); setStats(getStats()); }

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

  return (
    <div className="space-y-5 relative">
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

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold">Nagrade</h2>
          <p className="text-muted-foreground text-base mt-0.5">Zamijeni bodove za nagrade</p>
        </div>
        <button
          data-testid="button-manage-rewards"
          onClick={() => { setManaging((m) => !m); setEditingId(null); setAdding(false); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${managing ? "bg-primary text-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"}`}
        >
          {managing ? "Gotovo" : "Uredi"}
        </button>
      </div>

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
                    type="number" min="1"
                    className="w-24 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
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
                    type="number" min="1"
                    className="w-24 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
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
