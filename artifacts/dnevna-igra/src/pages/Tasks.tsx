import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, Circle, Pencil, Trash2, Plus, Check, X,
  HeartPulse, House, Users, Lightbulb, Dumbbell, Camera, Printer, Globe, ImagePlus,
} from "lucide-react";
import { CATEGORIES, CATEGORY_ICON_BG, Category, CUSTOM_CAT_BG_OPTIONS, CUSTOM_CAT_ICONS } from "@/lib/gameData";
import {
  getEffectiveTasks, getTodayCompleted, completeTask,
  addCustomTask, deleteTask, editTaskLabel, editTaskXp,
  getCustomCategories, addCustomCategory, deleteCustomCategory, renameCustomCategory, editCustomCategoryIcon,
  getDeletedBuiltInCategories, getBuiltInCategoryLabel, renameBuiltInCategory, deleteBuiltInCategory,
  getBuiltInCategoryIcon, setBuiltInCategoryIcon,
} from "@/lib/gameStorage";
import type { CustomCategoryDef } from "@/lib/gameData";
import { BingSearchModal } from "@/components/BingSearchModal";

const BUILT_IN: Category[] = ["zdravlje", "dom", "socijalno", "um", "tijelo"];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  zdravlje: <HeartPulse className="w-5 h-5 text-white" />,
  dom: <House className="w-5 h-5 text-white" />,
  socijalno: <Users className="w-5 h-5 text-white" />,
  um: <Lightbulb className="w-5 h-5 text-white" />,
  tijelo: <Dumbbell className="w-5 h-5 text-white" />,
};

const isImgSrc = (s: string) => s.startsWith("data:") || s.startsWith("http");

type PendingDelete =
  | { type: "task"; id: string }
  | { type: "customCat"; id: string }
  | { type: "builtinCat"; id: string };

interface XpFloat { id: string; xp: number; bonus: number }

function CatIcon({ emoji, bgClass, size = "sm" }: { emoji: string; bgClass?: string; size?: "sm" | "md" }) {
  const dim = size === "md" ? "w-9 h-9 text-lg" : "w-5 h-5 text-base";
  if (isImgSrc(emoji)) {
    return <img src={emoji} alt="" className={`${size === "md" ? "w-9 h-9" : "w-5 h-5"} rounded-full object-cover`} />;
  }
  if (bgClass) {
    return (
      <div className={`${size === "md" ? "w-9 h-9" : "w-9 h-9"} rounded-xl ${bgClass} flex items-center justify-center text-lg`}>
        {emoji}
      </div>
    );
  }
  return <span className={dim}>{emoji}</span>;
}

interface CategorySectionProps {
  catId: string;
  catLabel: string;
  catIcon: React.ReactNode;
  catBg: string;
  canRename?: boolean;
  canDelete?: boolean;
  canChangeIcon?: boolean;
  onRenameCategory?: (label: string) => void;
  onDeleteCategory?: () => void;
  onChangeIcon?: (icon: string) => void;
  effectiveTasks: ReturnType<typeof getEffectiveTasks>;
  completed: string[];
  onComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onEditTask: (id: string, label: string, xp: number) => void;
  onAddTask: (label: string, cat: string, xp: number) => void;
}

function CategorySection({
  catId, catLabel, catIcon, catBg,
  canRename, canDelete, canChangeIcon, onRenameCategory, onDeleteCategory, onChangeIcon,
  effectiveTasks, completed, onComplete, onDeleteTask, onEditTask, onAddTask,
}: CategorySectionProps) {
  const catTasks = effectiveTasks.filter((t) => t.category === catId);
  const catDone = completed.filter((id) => catTasks.some((t) => t.id === id)).length;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  const [editingXp, setEditingXp] = useState(10);
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskLabel, setNewTaskLabel] = useState("");
  const [newTaskXp, setNewTaskXp] = useState(10);
  const [renamingCat, setRenamingCat] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [showCatIconPicker, setShowCatIconPicker] = useState(false);
  const [showCatBingSearch, setShowCatBingSearch] = useState(false);
  const catEditImgRef = useRef<HTMLInputElement>(null);

  function startEdit(taskId: string, currentLabel: string, currentXp: number) {
    setEditingId(taskId); setEditingLabel(currentLabel); setEditingXp(currentXp);
  }
  function commitEdit(taskId: string) {
    const trimmed = editingLabel.trim();
    if (trimmed) onEditTask(taskId, trimmed, editingXp);
    setEditingId(null); setEditingLabel("");
  }
  function cancelEdit() { setEditingId(null); setEditingLabel(""); }
  function handleAdd() {
    const trimmed = newTaskLabel.trim();
    if (!trimmed) return;
    onAddTask(trimmed, catId, newTaskXp);
    setNewTaskLabel(""); setNewTaskXp(10); setAddingTask(false);
  }
  function startRename() { setRenameValue(catLabel); setRenamingCat(true); }
  function commitRename() {
    const trimmed = renameValue.trim();
    if (trimmed && onRenameCategory) onRenameCategory(trimmed);
    setRenamingCat(false);
  }
  function handleCatIconUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { if (onChangeIcon) { onChangeIcon(reader.result as string); setShowCatIconPicker(false); } };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const mc = "bg-card rounded-3xl p-5 w-full max-w-sm shadow-xl space-y-4";
  const mb = "fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4";
  const inp = "w-full border border-input rounded-xl px-3 py-2.5 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary";
  const bp = "flex-1 py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition";
  const bs = "flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 transition";

  return (
    <div className="space-y-2">
      {/* Category header */}
      <div className="flex items-center gap-3 mb-1">
        <div className={`w-9 h-9 rounded-xl ${catBg} flex items-center justify-center shrink-0 overflow-hidden`}>{catIcon}</div>
        <h3 className="text-base font-bold flex-1">{catLabel}</h3>
        <span className="text-sm font-semibold text-muted-foreground">{catDone}/{catTasks.length}</span>
        {canChangeIcon && onChangeIcon && (
          <button onClick={() => setShowCatIconPicker(true)} className="w-7 h-7 rounded-lg bg-violet-50 text-violet-500 flex items-center justify-center hover:bg-violet-100 transition" title="Promijeni ikonu">
            <ImagePlus className="w-3.5 h-3.5" />
          </button>
        )}
        {canRename && (
          <button onClick={startRename} className="w-7 h-7 rounded-lg bg-sky-50 text-sky-500 flex items-center justify-center hover:bg-sky-100 transition" title="Preimenuj">
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
        {canDelete && onDeleteCategory && (
          <button onClick={onDeleteCategory} className="w-7 h-7 rounded-lg bg-rose-50 text-rose-400 flex items-center justify-center hover:bg-rose-100 transition" title="Ukloni kategoriju">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Tasks */}
      {catTasks.map((task) => {
        const isDone = completed.includes(task.id);
        return (
          <motion.div key={task.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 transition-all shadow-sm ${isDone ? "bg-emerald-50 border-emerald-200" : "bg-card border-card-border"}`}>
            <button data-testid={`task-btn-${task.id}`} onClick={() => !isDone && onComplete(task.id)} disabled={isDone}
              className={`shrink-0 transition-transform ${!isDone ? "hover:scale-110 active:scale-95" : ""}`}>
              {isDone ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : <Circle className="w-6 h-6 text-muted-foreground" />}
            </button>
            <span className={`flex-1 text-sm font-semibold leading-snug ${isDone ? "line-through text-muted-foreground" : ""}`}>{task.label}</span>
            {!isDone && <span className="text-[10px] font-bold text-primary bg-primary/10 rounded-full px-1.5 py-0.5 shrink-0">+{task.xp}</span>}
            {!isDone && (
              <button data-testid={`button-edit-task-${task.id}`} onClick={() => startEdit(task.id, task.label, task.xp)}
                className="w-7 h-7 rounded-lg bg-sky-50 text-sky-500 flex items-center justify-center hover:bg-sky-100 transition shrink-0">
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            <button data-testid={`button-delete-task-${task.id}`} onClick={() => onDeleteTask(task.id)}
              className="w-7 h-7 rounded-lg bg-rose-50 text-rose-400 flex items-center justify-center hover:bg-rose-100 transition shrink-0">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        );
      })}

      {/* Add task button */}
      <button data-testid={`button-add-task-${catId}`} onClick={() => setAddingTask(true)}
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary/8 border-2 border-primary/25 py-2.5 text-sm font-bold text-primary hover:bg-primary/15 hover:border-primary/50 transition-all">
        <Plus className="w-4 h-4" />
        Dodaj zadatak
      </button>

      {/* ── Rename category modal ── */}
      {renamingCat && (
        <div className={mb} onClick={() => setRenamingCat(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()} className={mc}>
            <p className="font-bold text-lg">Preimenuj kategoriju</p>
            <input className={inp} value={renameValue} onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") commitRename(); if (e.key === "Escape") setRenamingCat(false); }}
              autoFocus />
            <div className="flex gap-3">
              <button onClick={() => setRenamingCat(false)} className={bs}>Odustani</button>
              <button onClick={commitRename} className={bp}>Spremi</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ── Edit task modal ── */}
      {editingId && (
        <div className={mb} onClick={cancelEdit}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()} className={mc}>
            <p className="font-bold text-lg">Uredi zadatak</p>
            <input data-testid={`input-edit-task-${editingId}`} className={inp} value={editingLabel}
              onChange={(e) => setEditingLabel(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") commitEdit(editingId); if (e.key === "Escape") cancelEdit(); }}
              autoFocus />
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-muted-foreground">Bodovi:</span>
              <input type="number" min="0" max="100" value={editingXp}
                onChange={(e) => setEditingXp(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))}
                className="w-20 border border-input rounded-xl px-3 py-2 text-sm font-bold bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="flex gap-3">
              <button onClick={cancelEdit} className={bs}>Odustani</button>
              <button onClick={() => commitEdit(editingId)} className={bp}>Spremi</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ── Add task modal ── */}
      {addingTask && (
        <div className={mb} onClick={() => { setAddingTask(false); setNewTaskLabel(""); setNewTaskXp(10); }}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()} className={mc}>
            <div>
              <p className="font-bold text-lg">Dodaj zadatak</p>
              <p className="text-sm text-muted-foreground">{catLabel}</p>
            </div>
            <input data-testid={`input-new-task-${catId}`} className={inp} value={newTaskLabel}
              onChange={(e) => setNewTaskLabel(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); if (e.key === "Escape") { setAddingTask(false); setNewTaskLabel(""); } }}
              placeholder="Naziv novog zadatka" autoFocus />
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-muted-foreground">Bodovi:</span>
              <input type="number" min="0" max="100" value={newTaskXp}
                onChange={(e) => setNewTaskXp(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))}
                className="w-20 border border-input rounded-xl px-3 py-2 text-sm font-bold bg-background focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setAddingTask(false); setNewTaskLabel(""); setNewTaskXp(10); }} className={bs}>Odustani</button>
              <button onClick={handleAdd} className={bp}>Dodaj</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ── Change icon modal ── */}
      {showCatIconPicker && (
        <div className={mb} onClick={() => setShowCatIconPicker(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()} className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-xl space-y-3 max-h-[80vh] overflow-y-auto">
            <p className="font-bold text-lg">Promijeni ikonu kategorije</p>
            <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
              {CUSTOM_CAT_ICONS.map((em) => (
                <button key={em} onClick={() => { onChangeIcon!(em); setShowCatIconPicker(false); }}
                  className="text-2xl p-1.5 rounded-xl border-2 border-transparent hover:border-muted transition-all">{em}</button>
              ))}
            </div>
            <button onClick={() => catEditImgRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-primary/40 rounded-xl py-2.5 text-sm font-semibold text-primary hover:bg-primary/5 transition">
              <Camera className="w-4 h-4" /> Odaberi iz galerije
            </button>
            <button onClick={() => { setShowCatIconPicker(false); setShowCatBingSearch(true); }}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-2.5 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
              <Globe className="w-4 h-4" /> Slika s interneta
            </button>
            <input ref={catEditImgRef} type="file" accept="image/*" className="hidden" onChange={handleCatIconUpload} />
          </motion.div>
        </div>
      )}
      {showCatBingSearch && (
        <BingSearchModal onSelect={(url) => { onChangeIcon!(url); setShowCatBingSearch(false); }} onClose={() => setShowCatBingSearch(false)} />
      )}
    </div>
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

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────

export default function Tasks() {
  const [effectiveTasks, setEffectiveTasks] = useState(getEffectiveTasks);
  const [completed, setCompleted] = useState<string[]>(getTodayCompleted);
  const [customCats, setCustomCats] = useState<CustomCategoryDef[]>(getCustomCategories);
  const [deletedBuiltIn, setDeletedBuiltIn] = useState<string[]>(getDeletedBuiltInCategories);
  const [builtInLabels, setBuiltInLabels] = useState<Record<string, string | null>>(() =>
    Object.fromEntries(BUILT_IN.map((c) => [c, getBuiltInCategoryLabel(c)]))
  );
  const [builtInIcons, setBuiltInIcons] = useState<Record<string, string | null>>(() =>
    Object.fromEntries(BUILT_IN.map((c) => [c, getBuiltInCategoryIcon(c)]))
  );
  const [floats, setFloats] = useState<XpFloat[]>([]);
  const [celebrating, setCelebrating] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const [addingCategory, setAddingCategory] = useState(false);
  const [newCatLabel, setNewCatLabel] = useState("");
  const [newCatEmoji, setNewCatEmoji] = useState("📚");
  const [newCatBg, setNewCatBg] = useState("bg-violet-500");
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showNewCatBingSearch, setShowNewCatBingSearch] = useState(false);
  const catImgRef = useRef<HTMLInputElement>(null);

  const [showPrintOptions, setShowPrintOptions] = useState(false);
  const [printSelectedCats, setPrintSelectedCats] = useState<string[]>([]);
  const [printSelectedTasks, setPrintSelectedTasks] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const catId = params.get("cat");
    if (catId) {
      setTimeout(() => {
        const el = document.getElementById(`cat-section-${catId}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }
  }, []);

  function refresh() {
    setEffectiveTasks(getEffectiveTasks());
    setCompleted(getTodayCompleted());
    setCustomCats(getCustomCategories());
    setDeletedBuiltIn(getDeletedBuiltInCategories());
    setBuiltInLabels(Object.fromEntries(BUILT_IN.map((c) => [c, getBuiltInCategoryLabel(c)])));
    setBuiltInIcons(Object.fromEntries(BUILT_IN.map((c) => [c, getBuiltInCategoryIcon(c)])));
  }

  const handleComplete = useCallback((taskId: string) => {
    if (completed.includes(taskId)) return;
    const result = completeTask(taskId);
    if (result.xpGained === 0) return;
    setCompleted(getTodayCompleted());

    const floatId = taskId + Date.now();
    setFloats((prev) => [...prev, { id: floatId, xp: result.xpGained, bonus: result.bonusXp }]);
    setTimeout(() => setFloats((prev) => prev.filter((f) => f.id !== floatId)), 1100);

    if (result.bonusXp > 0) {
      const task = getEffectiveTasks().find((t) => t.id === taskId);
      if (task) { setCelebrating(task.category); setTimeout(() => setCelebrating(null), 1800); }
    }
  }, [completed]);

  function handleDeleteTask(id: string) { deleteTask(id); refresh(); }

  function handleEditTask(id: string, label: string, xp: number) {
    editTaskLabel(id, label);
    editTaskXp(id, xp);
    refresh();
  }

  function handleAddTask(label: string, cat: string, xp: number) { addCustomTask(label, cat, xp); refresh(); }

  function handleAddCategory() {
    const trimmed = newCatLabel.trim();
    if (!trimmed) return;
    addCustomCategory(trimmed, newCatEmoji, newCatBg);
    setNewCatLabel(""); setNewCatEmoji("📚"); setNewCatBg("bg-violet-500");
    setShowIconPicker(false); setAddingCategory(false); refresh();
  }

  function handleCatImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setNewCatEmoji(reader.result as string); setShowIconPicker(false); };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    if (pendingDelete.type === "task") handleDeleteTask(pendingDelete.id);
    else if (pendingDelete.type === "builtinCat") { deleteBuiltInCategory(pendingDelete.id); refresh(); }
    else { deleteCustomCategory(pendingDelete.id); refresh(); }
    setPendingDelete(null);
  }

  const totalTasks = effectiveTasks.length;
  const doneCount = completed.filter((id) => effectiveTasks.some((t) => t.id === id)).length;
  const allCatsForPrint = [
    ...BUILT_IN.filter((c) => !deletedBuiltIn.includes(c)).map((c) => ({ id: c, label: builtInLabels[c] ?? CATEGORIES[c].label })),
    ...customCats.map((c) => ({ id: c.id, label: c.label })),
  ];
  const totalCats = allCatsForPrint.length;
  const earnedXp = effectiveTasks.filter((t) => completed.includes(t.id)).reduce((s, t) => s + t.xp, 0);
  const totalPossibleXp = effectiveTasks.reduce((s, t) => s + t.xp, 0);

  function openPrintOptions() {
    setPrintSelectedCats(allCatsForPrint.map((c) => c.id));
    setPrintSelectedTasks(effectiveTasks.map((t) => t.id));
    setShowPrintOptions(true);
  }

  function doPrint(selectedCatIds: string[], selectedTaskIds: string[]) {
    const now = new Date();
    const dateStr = now.toLocaleDateString("hr-HR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const catsToUse = allCatsForPrint.filter((c) => selectedCatIds.includes(c.id));
    const selTasks = effectiveTasks.filter((t) => catsToUse.some((c) => c.id === t.category) && selectedTaskIds.includes(t.id));
    const selDone = selTasks.filter((t) => completed.includes(t.id)).length;
    const selEarned = selTasks.filter((t) => completed.includes(t.id)).reduce((s, t) => s + t.xp, 0);
    const selTotal = selTasks.reduce((s, t) => s + t.xp, 0);
    const sections = catsToUse.map((cat) => {
      const tasks = effectiveTasks.filter((t) => t.category === cat.id && selectedTaskIds.includes(t.id));
      if (tasks.length === 0) return "";
      const rows = tasks.map((t) => {
        const isDone = completed.includes(t.id);
        return `<tr><td style="padding:6px 4px;font-size:18px">${isDone ? "☑" : "☐"}</td><td style="padding:6px 8px;font-size:14px;${isDone ? "color:#888;text-decoration:line-through" : ""}">${t.label}</td><td style="padding:6px 4px;font-size:12px;color:#999">+${t.xp}</td></tr>`;
      }).join("");
      return `<div style="margin-bottom:20px"><h3 style="font-size:15px;font-weight:bold;margin-bottom:6px;padding-bottom:4px;border-bottom:2px solid #e5e5e5">${cat.label}</h3><table style="width:100%;border-collapse:collapse">${rows}</table></div>`;
    }).join("");
    const statsHtml = `<div style="display:flex;gap:12px;margin-bottom:20px">
      <div style="background:#f5f5f5;padding:10px 14px;border-radius:10px;text-align:center;flex:1"><div style="font-size:20px;font-weight:900">${catsToUse.length}</div><div style="font-size:10px;color:#888">Kategorije</div></div>
      <div style="background:#f5f5f5;padding:10px 14px;border-radius:10px;text-align:center;flex:1"><div style="font-size:20px;font-weight:900">${selDone}/${selTasks.length}</div><div style="font-size:10px;color:#888">Zadaci</div></div>
      <div style="background:#f5f5f5;padding:10px 14px;border-radius:10px;text-align:center;flex:1"><div style="font-size:20px;font-weight:900">${selEarned}/${selTotal}</div><div style="font-size:10px;color:#888">Bodovi</div></div>
    </div>`;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Zadaci — Daily Helper</title>
    <style>body{font-family:sans-serif;padding:24px;max-width:600px;margin:0 auto}@media print{body{padding:10px}}</style></head><body>
    <p style="font-size:12px;color:#aaa;text-align:right">${dateStr}</p>
    <h1 style="font-size:22px;margin-bottom:4px">Današnji zadaci</h1>
    <p style="color:#666;font-size:13px;margin-bottom:16px">${selDone}/${selTasks.length} završeno</p>
    ${statsHtml}${sections}</body></html>`;
    const w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); w.addEventListener("afterprint", () => w.close()); setTimeout(() => w.print(), 400); }
  }

  return (
    <div className="space-y-6 relative">
      <AnimatePresence>
        {pendingDelete && <ConfirmDialog onConfirm={confirmDelete} onCancel={() => setPendingDelete(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {floats.map((f) => (
          <motion.div key={f.id} initial={{ opacity: 1, y: 0, scale: 1 }} animate={{ opacity: 0, y: -60, scale: 1.2 }} exit={{ opacity: 0 }} transition={{ duration: 1 }}
            className="fixed top-24 right-6 z-40 pointer-events-none">
            <span className="bg-primary text-primary-foreground font-black text-2xl rounded-full px-4 py-1 shadow-lg">+{f.xp + f.bonus} bodova</span>
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold">Današnji zadaci</h2>
          <p className="text-muted-foreground text-base mt-0.5">{doneCount}/{totalTasks} završeno</p>
        </div>
        <button onClick={openPrintOptions} className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition px-2.5 py-1.5 rounded-xl hover:bg-muted/60 mt-1">
          <Printer className="w-3.5 h-3.5" />
          Ispiši
        </button>
      </div>

      <AnimatePresence>
        {celebrating && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl bg-yellow-100 border border-yellow-300 px-4 py-3 text-center">
            <span className="font-bold text-yellow-800">Kategorija završena! +25 bodova bonus!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Built-in categories */}
      {BUILT_IN.filter((cat) => !deletedBuiltIn.includes(cat)).map((cat) => {
        const label = builtInLabels[cat] ?? CATEGORIES[cat].label;
        const customIcon = builtInIcons[cat];
        const catIconNode: React.ReactNode = customIcon
          ? isImgSrc(customIcon)
            ? <img src={customIcon} alt="" className="w-full h-full object-cover" />
            : <span className="text-lg">{customIcon}</span>
          : CATEGORY_ICONS[cat];
        return (
          <div key={cat} id={`cat-section-${cat}`}>
            <CategorySection
              catId={cat} catLabel={label} catIcon={catIconNode} catBg={CATEGORY_ICON_BG[cat]}
              canRename canDelete canChangeIcon
              onRenameCategory={(newLabel) => { renameBuiltInCategory(cat, newLabel); refresh(); }}
              onDeleteCategory={() => setPendingDelete({ type: "builtinCat", id: cat })}
              onChangeIcon={(icon) => { setBuiltInCategoryIcon(cat, icon); refresh(); }}
              effectiveTasks={effectiveTasks} completed={completed}
              onComplete={handleComplete}
              onDeleteTask={(id) => setPendingDelete({ type: "task", id })}
              onEditTask={handleEditTask} onAddTask={handleAddTask} />
          </div>
        );
      })}

      {/* Custom categories */}
      {customCats.map((cat) => (
        <div key={cat.id} id={`cat-section-${cat.id}`}>
          <CategorySection
            catId={cat.id}
            catLabel={cat.label}
            catIcon={isImgSrc(cat.emoji)
              ? <img src={cat.emoji} alt="" className="w-full h-full object-cover" />
              : <span className="text-lg">{cat.emoji}</span>}
            catBg={cat.bgClass}
            canRename canDelete canChangeIcon
            onRenameCategory={(newLabel) => { renameCustomCategory(cat.id, newLabel); refresh(); }}
            onDeleteCategory={() => setPendingDelete({ type: "customCat", id: cat.id })}
            onChangeIcon={(icon) => { editCustomCategoryIcon(cat.id, icon); refresh(); }}
            effectiveTasks={effectiveTasks} completed={completed}
            onComplete={handleComplete}
            onDeleteTask={(id) => setPendingDelete({ type: "task", id })}
            onEditTask={handleEditTask} onAddTask={handleAddTask} />
        </div>
      ))}

      {/* ── STATS BAR ── */}
      <div className="bg-muted/50 border border-card-border rounded-2xl px-4 py-3 flex items-center justify-around text-center">
        <div>
          <div className="text-xl font-black text-primary">{totalCats}</div>
          <div className="text-[10px] text-muted-foreground font-semibold mt-0.5">Kategorije</div>
        </div>
        <div>
          <div className="text-xl font-black text-primary">{doneCount}<span className="text-sm font-semibold text-muted-foreground">/{totalTasks}</span></div>
          <div className="text-[10px] text-muted-foreground font-semibold mt-0.5">Zadaci</div>
        </div>
        <div>
          <div className="text-xl font-black text-primary">{earnedXp}<span className="text-sm font-semibold text-muted-foreground">/{totalPossibleXp}</span></div>
          <div className="text-[10px] text-muted-foreground font-semibold mt-0.5">Bodovi</div>
        </div>
      </div>

      {/* ── DODAJ KATEGORIJU ── */}
      <div className="border-t border-card-border pt-5">
        {addingCategory ? (
          <>
            <div className="fixed inset-0 z-[10]" onClick={() => { setAddingCategory(false); setNewCatLabel(""); setShowIconPicker(false); }} />
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-card-border rounded-2xl p-4 space-y-4 shadow-sm relative z-[11]">
            <p className="font-bold">Nova kategorija</p>

            {/* Name + icon trigger */}
            <div className="flex items-center gap-2">
              <button onClick={() => setShowIconPicker((v) => !v)}
                className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-input hover:bg-muted/80 transition shrink-0 overflow-hidden">
                {isImgSrc(newCatEmoji)
                  ? <img src={newCatEmoji} alt="" className="w-full h-full object-cover" />
                  : <span className="text-2xl">{newCatEmoji}</span>}
              </button>
              <input data-testid="input-new-category-label"
                className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Naziv kategorije" value={newCatLabel}
                onChange={(e) => setNewCatLabel(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setAddingCategory(false)}
                autoFocus />
            </div>

            {/* Icon / image picker */}
            {showIconPicker && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {CUSTOM_CAT_ICONS.map((em) => (
                    <button key={em} onClick={() => { setNewCatEmoji(em); setShowIconPicker(false); }}
                      className={`text-2xl p-2 rounded-xl border-2 transition-all ${newCatEmoji === em ? "border-primary bg-primary/10 scale-110" : "border-transparent hover:border-muted"}`}>
                      {em}
                    </button>
                  ))}
                </div>
                <button onClick={() => catImgRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-primary/40 rounded-xl py-2.5 text-sm font-semibold text-primary hover:bg-primary/5 transition">
                  <Camera className="w-4 h-4" />
                  Odaberi sliku iz galerije
                </button>
                <button onClick={() => { setShowIconPicker(false); setShowNewCatBingSearch(true); }}
                  className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-violet-400/60 rounded-xl py-2.5 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
                  <Globe className="w-4 h-4" />
                  Slika s interneta
                </button>
                <input ref={catImgRef} type="file" accept="image/*" className="hidden" onChange={handleCatImageUpload} />
              </motion.div>
            )}

            {/* Color picker */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">Boja</p>
              <div className="flex flex-wrap gap-2">
                {CUSTOM_CAT_BG_OPTIONS.map((opt) => (
                  <button key={opt.id} data-testid={`cat-color-${opt.id}`} onClick={() => setNewCatBg(opt.bgClass)}
                    className={`w-8 h-8 rounded-xl ${opt.bgClass} border-2 transition-all ${newCatBg === opt.bgClass ? "border-foreground scale-110 shadow-md" : "border-transparent hover:border-white/80"}`} />
                ))}
              </div>
            </div>

            {/* Preview + save/cancel */}
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl ${newCatBg} flex items-center justify-center overflow-hidden shrink-0`}>
                {isImgSrc(newCatEmoji)
                  ? <img src={newCatEmoji} alt="" className="w-full h-full object-cover" />
                  : <span className="text-lg">{newCatEmoji}</span>}
              </div>
              <span className="font-bold flex-1 truncate">{newCatLabel || "Naziv kategorije"}</span>
              <button data-testid="button-save-new-category" onClick={handleAddCategory}
                className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition">
                <Check className="w-5 h-5" />
              </button>
              <button onClick={() => { setAddingCategory(false); setNewCatLabel(""); setShowIconPicker(false); }}
                className="w-9 h-9 rounded-xl bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
          </>
        ) : (
          <button data-testid="button-add-category" onClick={() => setAddingCategory(true)}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary/8 border-2 border-primary/25 py-4 text-sm font-bold text-primary hover:bg-primary/15 hover:border-primary/50 transition-all">
            <Plus className="w-4 h-4" />
            Dodaj novu kategoriju
          </button>
        )}
      </div>

      {showNewCatBingSearch && (
        <BingSearchModal onSelect={(url) => { setNewCatEmoji(url); setShowNewCatBingSearch(false); }} onClose={() => setShowNewCatBingSearch(false)} />
      )}

      {/* ── PRINT OPTIONS MODAL ── */}
      {showPrintOptions && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-4 pb-6" onClick={() => setShowPrintOptions(false)}>
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
            className="bg-card rounded-3xl p-5 w-full max-w-sm shadow-xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-lg">Odaberi što ispisati</h3>
            <div className="space-y-0.5 max-h-64 overflow-y-auto pr-1">
              {allCatsForPrint.map((cat) => {
                const catTasks = effectiveTasks.filter((t) => t.category === cat.id);
                const isCatSelected = printSelectedCats.includes(cat.id);
                return (
                  <div key={cat.id}>
                    <label className="flex items-center gap-3 py-2 px-1 rounded-xl cursor-pointer hover:bg-muted/60 transition">
                      <input type="checkbox" className="w-4 h-4 rounded accent-primary"
                        checked={isCatSelected}
                        onChange={(e) => {
                          const catTaskIds = catTasks.map((t) => t.id);
                          if (e.target.checked) {
                            setPrintSelectedCats((prev) => [...prev, cat.id]);
                            setPrintSelectedTasks((prev) => [...new Set([...prev, ...catTaskIds])]);
                          } else {
                            setPrintSelectedCats((prev) => prev.filter((id) => id !== cat.id));
                            setPrintSelectedTasks((prev) => prev.filter((id) => !catTaskIds.includes(id)));
                          }
                        }} />
                      <span className="text-sm font-bold flex-1">{cat.label}</span>
                      <span className="text-xs text-muted-foreground shrink-0">{catTasks.length} zad.</span>
                    </label>
                    {isCatSelected && catTasks.map((task) => (
                      <label key={task.id} className="flex items-center gap-3 py-1.5 px-1 pl-8 rounded-xl cursor-pointer hover:bg-muted/40 transition">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded accent-primary"
                          checked={printSelectedTasks.includes(task.id)}
                          onChange={(e) => setPrintSelectedTasks((prev) =>
                            e.target.checked ? [...prev, task.id] : prev.filter((id) => id !== task.id)
                          )} />
                        <span className="text-xs font-semibold flex-1">{task.label}</span>
                        <span className="text-[10px] text-primary font-bold shrink-0">+{task.xp}</span>
                      </label>
                    ))}
                  </div>
                );
              })}
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={() => setShowPrintOptions(false)}
                className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground font-bold text-sm hover:bg-muted/80 transition">
                Odustani
              </button>
              <button
                onClick={() => { doPrint(printSelectedCats, printSelectedTasks); setShowPrintOptions(false); }}
                disabled={printSelectedCats.length === 0 || printSelectedTasks.length === 0}
                className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition disabled:opacity-40">
                <Printer className="w-4 h-4" /> Ispiši
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
