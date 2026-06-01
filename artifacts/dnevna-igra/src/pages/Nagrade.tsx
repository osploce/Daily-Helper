import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Check, X, Gift, History, Printer, BarChart2, Camera, Globe } from "lucide-react";
import {
  getStats, getEffectiveRewards, addCustomReward, deleteReward, editReward, redeemReward,
  getRedemptionHistory, deleteRedemptionRecord, editRedemptionRecord, RedemptionRecord,
} from "@/lib/gameStorage";
import type { RewardDef } from "@/lib/gameData";
import { BingSearchModal } from "@/components/BingSearchModal";

const EMOJI_OPTIONS = [
  "🍫","🥤","🌿","🎵","🎮","📺","🛁","🛌","🎬","🍕",
  "📚","🧘","🎁","🍰","🍦","🍹","🎉","🏖️","🎪","🎡",
  "🎠","🎢","🌈","⭐","🌟","🎈","🎀","🧸","🪁","🎭",
  "🏅","🥇","🎖️","🌸","🦋","🐬","🐣","🦜","🌺","🍓",
  "🍉","🍑","🍒","🥝","🎂","🧩","🎲","🎯","🎏","🧁",
  "🌮","🍔","🍩","🍪","🥞","🥗","🍱","🎋","🌻","🦄",
  "🐻","🐼","🐨","🐧","🦊","🐙","🐠","🦁","🚀","💎",
  "💫","✨","🔮","👑","🌙","☀️","🎵","🎸","🎹","🎺",
];

const isImg = (s: string) => s.startsWith("data:") || s.startsWith("http");

interface EditState { label: string; emoji: string; cost: string }
type MainTab = "nagrade" | "povijest";

function buildHistorySummary(history: RedemptionRecord[]) {
  const map: Record<string, { label: string; emoji: string; count: number; dates: string[] }> = {};
  for (const r of history) {
    if (!map[r.rewardId]) map[r.rewardId] = { label: r.rewardLabel, emoji: r.rewardEmoji, count: 0, dates: [] };
    map[r.rewardId].count += 1;
    map[r.rewardId].dates.push(r.date);
  }
  return Object.values(map).sort((a, b) => b.count - a.count);
}

function handlePrint(history: RedemptionRecord[]) {
  const sorted = [...history].sort((a, b) => b.timestamp - a.timestamp);
  const summary = buildHistorySummary(history);
  const html = `<!DOCTYPE html><html lang="hr"><head><meta charset="UTF-8"><title>Iskorištene nagrade – Daily Helper</title>
<style>body{font-family:Arial,sans-serif;padding:32px;color:#111}h1{font-size:22px;margin-bottom:4px}p.sub{color:#666;font-size:13px;margin-bottom:24px}
h2{font-size:16px;margin:20px 0 8px;border-bottom:1px solid #ddd;padding-bottom:4px}table{width:100%;border-collapse:collapse;font-size:13px}
th{text-align:left;background:#f5f5f5;padding:8px 10px;border:1px solid #ddd}td{padding:7px 10px;border:1px solid #ddd}
tr:nth-child(even) td{background:#fafafa}.badge{display:inline-block;background:#f0fdf4;color:#15803d;font-weight:bold;padding:2px 8px;border-radius:12px;font-size:12px}</style>
</head><body><h1>🎁 Iskorištene nagrade – Daily Helper</h1>
<p class="sub">Ispisano: ${new Date().toLocaleDateString("hr-HR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
<h2>Sažetak po nagradi</h2><table><thead><tr><th>Nagrada</th><th>Ukupno puta</th><th>Datumi</th></tr></thead><tbody>
${summary.map((s) => `<tr><td>${s.emoji} ${s.label}</td><td><span class="badge">${s.count}×</span></td><td>${s.dates.join(", ")}</td></tr>`).join("")}
</tbody></table><h2>Kronološki popis</h2><table><thead><tr><th>#</th><th>Nagrada</th><th>Datum</th></tr></thead><tbody>
${sorted.map((r, i) => `<tr><td>${i + 1}</td><td>${r.rewardEmoji} ${r.rewardLabel}</td><td>${r.date}</td></tr>`).join("")}
</tbody></table></body></html>`;
  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  win.addEventListener("afterprint", () => win.close());
  setTimeout(() => win.print(), 400);
}

// ── EMOJI PICKER MODAL ────────────────────────────────────────────────────────

function EmojiPickerModal({
  current, onSelect, onUpload, onClose,
}: {
  current: string;
  onSelect: (emoji: string) => void;
  onUpload: (dataUrl: string) => void;
  onClose: () => void;
}) {
  const imgRef = useRef<HTMLInputElement>(null);
  const [showBing, setShowBing] = useState(false);
  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { onUpload(reader.result as string); };
    reader.readAsDataURL(file);
    e.target.value = "";
  }
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
        onClick={onClose}>
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-card border border-card-border rounded-t-3xl w-full max-w-md p-5 space-y-3 shadow-2xl max-h-[70vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <p className="font-bold text-sm">Odaberi sliku</p>
            <button onClick={onClose} className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-muted/80">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {EMOJI_OPTIONS.map((em) => (
              <button key={em} onClick={() => onSelect(em)}
                className={`text-2xl p-1.5 rounded-xl border-2 transition-all ${current === em ? "border-primary bg-primary/10 scale-110" : "border-transparent hover:border-muted"}`}>
                {em}
              </button>
            ))}
          </div>
          <button onClick={() => imgRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-primary/40 rounded-xl py-3 text-sm font-semibold text-primary hover:bg-primary/5 transition">
            <Camera className="w-4 h-4" />
            Slika iz galerije
          </button>
          <button onClick={() => setShowBing(true)}
            className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-3 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
            <Globe className="w-4 h-4" />
            Slika s interneta
          </button>
          <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </motion.div>
      </motion.div>
      {showBing && (
        <BingSearchModal
          onSelect={(url) => { onUpload(url); setShowBing(false); onClose(); }}
          onClose={() => setShowBing(false)}
        />
      )}
    </>
  );
}

// ── CONFIRM DIALOG ────────────────────────────────────────────────────────────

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
          <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm hover:bg-rose-600 active:scale-95 transition-all">Da</button>
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 active:scale-95 transition-all">Ne</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────

export default function Nagrade() {
  const [rewards, setRewards] = useState(() => [...getEffectiveRewards()].sort((a, b) => a.cost - b.cost));
  const [stats, setStats] = useState(getStats);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditState>({ label: "", emoji: "", cost: "" });
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newState, setNewState] = useState<EditState>({ label: "", emoji: "🎁", cost: "" });
  const [showNewEmojiPicker, setShowNewEmojiPicker] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingDeleteRecordId, setPendingDeleteRecordId] = useState<string | null>(null);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editRecordLabel, setEditRecordLabel] = useState("");
  const [editRecordEmoji, setEditRecordEmoji] = useState("🎁");
  const [showRecordEmojiPicker, setShowRecordEmojiPicker] = useState(false);
  const [mainTab, setMainTab] = useState<MainTab>("nagrade");
  const [historyView, setHistoryView] = useState<"kronolosko" | "sazetak">("kronolosko");
  const [history, setHistory] = useState<RedemptionRecord[]>(() => getRedemptionHistory());

  function refresh() {
    setRewards([...getEffectiveRewards()].sort((a, b) => a.cost - b.cost));
    setStats(getStats());
    setHistory(getRedemptionHistory());
  }

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 2500); }

  function handleRedeem(reward: RewardDef) {
    const result = redeemReward(reward.id);
    showToast(result.message);
    if (result.success) refresh();
  }

  function startEdit(r: RewardDef) {
    setEditingId(r.id);
    setEditState({ label: r.label, emoji: r.emoji, cost: String(r.cost) });
    setShowEmojiPicker(false);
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
    setShowNewEmojiPicker(false);
    refresh();
  }

  const sortedHistory = [...history].sort((a, b) => b.timestamp - a.timestamp);
  const summary = buildHistorySummary(history);

  return (
    <div className="space-y-5 relative">
      <AnimatePresence>
        {pendingDeleteId && (
          <ConfirmDialog
            onConfirm={() => { deleteReward(pendingDeleteId); setPendingDeleteId(null); refresh(); }}
            onCancel={() => setPendingDeleteId(null)} />
        )}
        {pendingDeleteRecordId && (
          <ConfirmDialog
            onConfirm={() => { deleteRedemptionRecord(pendingDeleteRecordId); setPendingDeleteRecordId(null); refresh(); }}
            onCancel={() => setPendingDeleteRecordId(null)} />
        )}
        {showRecordEmojiPicker && (
          <EmojiPickerModal current={editRecordEmoji}
            onSelect={(em) => { setEditRecordEmoji(em); setShowRecordEmojiPicker(false); }}
            onUpload={(url) => { setEditRecordEmoji(url); setShowRecordEmojiPicker(false); }}
            onClose={() => setShowRecordEmojiPicker(false)} />
        )}
        {showEmojiPicker && (
          <EmojiPickerModal current={editState.emoji}
            onSelect={(em) => { setEditState((s) => ({ ...s, emoji: em })); setShowEmojiPicker(false); }}
            onUpload={(url) => { setEditState((s) => ({ ...s, emoji: url })); setShowEmojiPicker(false); }}
            onClose={() => setShowEmojiPicker(false)} />
        )}
        {showNewEmojiPicker && (
          <EmojiPickerModal current={newState.emoji}
            onSelect={(em) => { setNewState((s) => ({ ...s, emoji: em })); setShowNewEmojiPicker(false); }}
            onUpload={(url) => { setNewState((s) => ({ ...s, emoji: url })); setShowNewEmojiPicker(false); }}
            onClose={() => setShowNewEmojiPicker(false)} />
        )}
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-0 right-0 mx-auto max-w-xs z-40 bg-foreground text-background font-bold text-sm rounded-2xl px-4 py-3 text-center shadow-xl">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit reward modal */}
      {editingId && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4" onClick={() => setEditingId(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()} className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-xl space-y-4">
            <p className="font-bold text-lg">Uredi nagradu</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowEmojiPicker(true)}
                className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-input hover:bg-muted/80 transition shrink-0 overflow-hidden">
                {isImg(editState.emoji)
                  ? <img src={editState.emoji} alt="" className="w-full h-full object-cover" />
                  : <span className="text-2xl">{editState.emoji}</span>}
              </button>
              <input className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={editState.label} onChange={(e) => setEditState((s) => ({ ...s, label: e.target.value }))} placeholder="Naziv nagrade" autoFocus />
            </div>
            <div className="flex items-center gap-2">
              <input type="number" min="1" className="w-24 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={editState.cost} onChange={(e) => setEditState((s) => ({ ...s, cost: e.target.value }))} placeholder="Bodovi" />
              <span className="text-sm text-muted-foreground font-semibold">bodova</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setEditingId(null)} className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 transition">Odustani</button>
              <button onClick={() => saveEdit(editingId)} className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition">Spremi</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Add reward modal */}
      {adding && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4" onClick={() => { setAdding(false); setNewState({ label: "", emoji: "🎁", cost: "" }); setShowNewEmojiPicker(false); }}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()} className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-xl space-y-4">
            <p className="font-bold text-lg">Nova nagrada</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowNewEmojiPicker(true)}
                className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-input hover:bg-muted/80 transition shrink-0 overflow-hidden">
                {isImg(newState.emoji)
                  ? <img src={newState.emoji} alt="" className="w-full h-full object-cover" />
                  : <span className="text-2xl">{newState.emoji}</span>}
              </button>
              <input className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={newState.label} onChange={(e) => setNewState((s) => ({ ...s, label: e.target.value }))} placeholder="Naziv nagrade" autoFocus />
            </div>
            <div className="flex items-center gap-2">
              <input type="number" min="1" className="w-24 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={newState.cost} onChange={(e) => setNewState((s) => ({ ...s, cost: e.target.value }))} placeholder="Bodovi" />
              <span className="text-sm text-muted-foreground font-semibold">bodova</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setAdding(false); setNewState({ label: "", emoji: "🎁", cost: "" }); setShowNewEmojiPicker(false); }}
                className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 transition">Odustani</button>
              <button onClick={handleAddReward} className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition">Dodaj</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold">Nagrade</h2>
          <p className="text-muted-foreground text-base mt-0.5">Zamijeni bodove za nagrade...</p>
        </div>
        <button onClick={() => handlePrint(history)}
          className="flex items-center gap-2 bg-muted text-foreground font-bold px-4 py-2 rounded-xl text-sm hover:bg-muted/80 transition-all shadow-sm">
          <Printer className="w-4 h-4" />
          Ispiši
        </button>
      </div>

      {/* Balance — always visible above tabs */}
      <div className="bg-primary/10 border border-primary/20 rounded-2xl px-4 py-3 flex items-center gap-3">
        <Gift className="w-6 h-6 text-primary" />
        <div>
          <span className="font-black text-primary text-xl">{stats.totalXp}</span>
          <span className="text-sm font-semibold text-muted-foreground ml-1.5">bodova na raspolaganju</span>
        </div>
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

      {/* Edit history record modal */}
      {editingRecordId && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4" onClick={() => setEditingRecordId(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()} className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-xl space-y-4">
            <p className="font-bold text-lg">Izmijeni zapis</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowRecordEmojiPicker(true)}
                className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-input hover:bg-muted/80 transition shrink-0 overflow-hidden">
                {isImg(editRecordEmoji)
                  ? <img src={editRecordEmoji} alt="" className="w-full h-full object-cover" />
                  : <span className="text-2xl">{editRecordEmoji}</span>}
              </button>
              <input className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={editRecordLabel} onChange={(e) => setEditRecordLabel(e.target.value)} placeholder="Naziv nagrade" autoFocus />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setEditingRecordId(null)} className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 transition">Odustani</button>
              <button onClick={() => {
                if (editRecordLabel.trim()) {
                  editRedemptionRecord(editingRecordId, editRecordLabel.trim(), editRecordEmoji);
                  setEditingRecordId(null);
                  refresh();
                }
              }} className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition">Spremi</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ── NAGRADE TAB ── */}
      {mainTab === "nagrade" && (
        <>
          {/* Rewards grid */}
          <div className="grid grid-cols-2 gap-3">
            {rewards.map((reward) => {
              const canAfford = stats.totalXp >= reward.cost;

              return (
                <motion.div key={reward.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className={`bg-card border rounded-2xl p-4 flex flex-col items-center text-center gap-2 shadow-sm transition-all ${canAfford ? "border-primary/30" : "border-card-border"}`}>
                  <div className="relative w-14 h-14 flex items-center justify-center">
                    {isImg(reward.emoji)
                      ? <img src={reward.emoji} alt="" className="w-14 h-14 rounded-2xl object-cover" />
                      : <span className="text-4xl">{reward.emoji}</span>}
                  </div>
                  <p className="font-bold text-sm leading-tight">{reward.label}</p>
                  <p className={`text-xs font-black ${canAfford ? "text-primary" : "text-muted-foreground"}`}>{reward.cost} bodova</p>
                  <button data-testid={`button-redeem-${reward.id}`} onClick={() => handleRedeem(reward)} disabled={!canAfford}
                    className={`w-full py-1.5 rounded-xl text-xs font-bold transition-all ${canAfford ? "bg-primary text-primary-foreground hover:opacity-90 active:scale-95" : "bg-muted text-muted-foreground cursor-not-allowed"}`}>
                    {canAfford ? "Zamijeni" : `Još ${reward.cost - stats.totalXp} bodova`}
                  </button>
                  <div className="flex gap-1.5 w-full">
                    <button data-testid={`button-edit-reward-${reward.id}`} onClick={() => startEdit(reward)}
                      className="flex-1 py-1 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center hover:bg-sky-100 transition">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button data-testid={`button-delete-reward-${reward.id}`} onClick={() => setPendingDeleteId(reward.id)}
                      className="flex-1 py-1 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-100 transition">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}

            {/* Add new reward */}
            <motion.div layout className="col-span-2">
              <button data-testid="button-add-reward" onClick={() => setAdding(true)}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary/8 border-2 border-primary/25 py-4 text-sm font-bold text-primary hover:bg-primary/15 hover:border-primary/50 transition-all">
                <Plus className="w-4 h-4" />
                Dodaj nagradu
              </button>
            </motion.div>
          </div>
        </>
      )}

      {/* ── POVIJEST TAB ── */}
      {mainTab === "povijest" && (
        <div className="space-y-4">
          {history.length === 0 ? (
            <div className="bg-card border border-card-border rounded-2xl p-8 text-center space-y-3">
              <div className="text-5xl">🎁</div>
              <p className="font-bold text-lg">Još nema iskorištenih nagrada.</p>
              <p className="text-muted-foreground text-sm">Zamijeni neku nagradu bodovima i ona će se ovdje prikazati.</p>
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
                  <p className="text-xs font-semibold text-muted-foreground">Ukupno: {history.length} iskorištenih nagrada</p>
                  {sortedHistory.map((r, idx) => (
                    <motion.div key={r.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.02 }}
                      className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3">
                      {isImg(r.rewardEmoji)
                        ? <img src={r.rewardEmoji} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                        : <span className="text-2xl shrink-0">{r.rewardEmoji}</span>}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{r.rewardLabel}</p>
                        <p className="text-xs text-muted-foreground">{r.date}{r.cost ? ` · ${r.cost} bod.` : ""}</p>
                      </div>
                      <span className="text-xs font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5 shrink-0">#{sortedHistory.length - idx}</span>
                      <button onClick={() => { setEditingRecordId(r.id); setEditRecordLabel(r.rewardLabel); setEditRecordEmoji(r.rewardEmoji); }}
                        className="w-7 h-7 rounded-lg bg-sky-50 text-sky-500 flex items-center justify-center hover:bg-sky-100 transition shrink-0">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setPendingDeleteRecordId(r.id)}
                        className="w-7 h-7 rounded-lg bg-rose-50 text-rose-400 flex items-center justify-center hover:bg-rose-100 transition shrink-0">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}

              {historyView === "sazetak" && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">{summary.length} vrsta nagrada iskorišteno</p>
                  {summary.map((s, idx) => (
                    <motion.div key={s.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }}
                      className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3">
                      {isImg(s.emoji)
                        ? <img src={s.emoji} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                        : <span className="text-2xl shrink-0">{s.emoji}</span>}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{s.label}</p>
                        <p className="text-xs text-muted-foreground">{s.dates.slice(-3).join(", ")}</p>
                      </div>
                      <span className="text-lg font-black text-primary shrink-0">{s.count}×</span>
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
