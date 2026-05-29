import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, Circle, Pencil, Trash2, Plus, Check, X,
  HeartPulse, House, Users, Lightbulb, Dumbbell,
} from "lucide-react";
import { CATEGORIES, CATEGORY_ICON_BG, Category, CUSTOM_CAT_BG_OPTIONS } from "@/lib/gameData";
import {
  getEffectiveTasks, getTodayCompleted, completeTask,
  addCustomTask, deleteTask, editTaskLabel,
  getCustomCategories, addCustomCategory, deleteCustomCategory,
} from "@/lib/gameStorage";
import type { CustomCategoryDef } from "@/lib/gameData";

const BUILT_IN: Category[] = ["zdravlje", "dom", "socijalno", "um", "tijelo"];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  zdravlje: <HeartPulse className="w-5 h-5 text-white" />,
  dom: <House className="w-5 h-5 text-white" />,
  socijalno: <Users className="w-5 h-5 text-white" />,
  um: <Lightbulb className="w-5 h-5 text-white" />,
  tijelo: <Dumbbell className="w-5 h-5 text-white" />,
};

const EMOJI_OPTIONS = ["🏡","💼","🎸","✈️","🌍","🐾","🧪","🎓","🛠️","🌻","🏃","🧹","💡","🎯","🌟","🤝","🧠","🎨","💪","🍀"];

interface XpFloat { id: string; xp: number; bonus: number }

function CategorySection({
  catId, catLabel, catIcon, catBg, isCustom = false, onDeleteCategory,
  effectiveTasks, completed, onComplete, onDeleteTask, onEditTask, onAddTask,
}: {
  catId: string; catLabel: string; catIcon: React.ReactNode; catBg: string;
  isCustom?: boolean; onDeleteCategory?: () => void;
  effectiveTasks: ReturnType<typeof getEffectiveTasks>;
  completed: string[];
  onComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onEditTask: (id: string, label: string) => void;
  onAddTask: (label: string, cat: string) => void;
}) {
  const catTasks = effectiveTasks.filter((t) => t.category === catId);
  const catDone = completed.filter((id) => catTasks.some((t) => t.id === id)).length;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskLabel, setNewTaskLabel] = useState("");

  function saveEdit(taskId: string) {
    const trimmed = editingLabel.trim();
    if (trimmed) onEditTask(taskId, trimmed);
    setEditingId(null);
    setEditingLabel("");
  }

  function cancelEdit() { setEditingId(null); setEditingLabel(""); }

  function handleAdd() {
    const trimmed = newTaskLabel.trim();
    if (!trimmed) return;
    onAddTask(trimmed, catId);
    setNewTaskLabel("");
    setAddingTask(false);
  }

  return (
    <div className="space-y-2">
      {/* Category header */}
      <div className="flex items-center gap-3 mb-1">
        <div className={`w-9 h-9 rounded-xl ${catBg} flex items-center justify-center shrink-0`}>
          {catIcon}
        </div>
        <h3 className="text-base font-bold flex-1">{catLabel}</h3>
        <span className="text-sm font-semibold text-muted-foreground">{catDone}/{catTasks.length}</span>
        {isCustom && onDeleteCategory && (
          <button
            onClick={onDeleteCategory}
            className="w-7 h-7 rounded-lg bg-rose-50 text-rose-400 flex items-center justify-center hover:bg-rose-100 transition"
            title="Ukloni kategoriju"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Tasks */}
      {catTasks.map((task) => {
        const isDone = completed.includes(task.id);
        const isEditing = editingId === task.id;

        return (
          <motion.div
            key={task.id}
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition-all shadow-sm ${
              isDone ? "bg-emerald-50 border-emerald-200" : "bg-card border-card-border"
            }`}
          >
            {isEditing ? (
              <>
                <input
                  data-testid={`input-edit-task-${task.id}`}
                  className="flex-1 border border-input rounded-xl px-3 py-1.5 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  value={editingLabel}
                  onChange={(e) => setEditingLabel(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") saveEdit(task.id); if (e.key === "Escape") cancelEdit(); }}
                  autoFocus
                />
                <button onClick={() => saveEdit(task.id)} className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition shrink-0">
                  <Check className="w-4 h-4" />
                </button>
                <button onClick={cancelEdit} className="w-8 h-8 rounded-xl bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  data-testid={`task-btn-${task.id}`}
                  onClick={() => !isDone && onComplete(task.id)}
                  disabled={isDone}
                  className={`shrink-0 transition-transform ${!isDone ? "hover:scale-110 active:scale-95" : ""}`}
                >
                  {isDone
                    ? <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    : <Circle className="w-6 h-6 text-muted-foreground" />
                  }
                </button>
                <span className={`flex-1 text-sm font-semibold leading-snug ${isDone ? "line-through text-muted-foreground" : ""}`}>
                  {task.label}
                </span>
                {!isDone && (
                  <span className="text-[10px] font-bold text-primary bg-primary/10 rounded-full px-1.5 py-0.5 shrink-0">
                    +{task.xp}
                  </span>
                )}
                {!isDone && (
                  <button
                    data-testid={`button-edit-task-${task.id}`}
                    onClick={() => { setEditingId(task.id); setEditingLabel(task.label); }}
                    className="w-7 h-7 rounded-lg bg-sky-50 text-sky-500 flex items-center justify-center hover:bg-sky-100 transition shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  data-testid={`button-delete-task-${task.id}`}
                  onClick={() => onDeleteTask(task.id)}
                  className="w-7 h-7 rounded-lg bg-rose-50 text-rose-400 flex items-center justify-center hover:bg-rose-100 transition shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </motion.div>
        );
      })}

      {/* Add task */}
      {addingTask ? (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2">
          <input
            data-testid={`input-new-task-${catId}`}
            className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Naziv novog zadatka..."
            value={newTaskLabel}
            onChange={(e) => setNewTaskLabel(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); if (e.key === "Escape") { setAddingTask(false); setNewTaskLabel(""); } }}
            autoFocus
          />
          <button onClick={handleAdd} className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition shrink-0">
            <Check className="w-4 h-4" />
          </button>
          <button onClick={() => { setAddingTask(false); setNewTaskLabel(""); }} className="w-8 h-8 rounded-xl bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition shrink-0">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      ) : (
        <button
          data-testid={`button-add-task-${catId}`}
          onClick={() => setAddingTask(true)}
          className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-muted py-2.5 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted/20 transition"
        >
          <Plus className="w-4 h-4" />
          Dodaj zadatak
        </button>
      )}
    </div>
  );
}

export default function Tasks() {
  const [effectiveTasks, setEffectiveTasks] = useState(getEffectiveTasks);
  const [completed, setCompleted] = useState<string[]>(getTodayCompleted);
  const [customCats, setCustomCats] = useState<CustomCategoryDef[]>(getCustomCategories);
  const [floats, setFloats] = useState<XpFloat[]>([]);
  const [celebrating, setCelebrating] = useState<string | null>(null);

  const [addingCategory, setAddingCategory] = useState(false);
  const [newCatLabel, setNewCatLabel] = useState("");
  const [newCatEmoji, setNewCatEmoji] = useState("🌟");
  const [newCatBg, setNewCatBg] = useState("bg-violet-500");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  function refresh() {
    setEffectiveTasks(getEffectiveTasks());
    setCompleted(getTodayCompleted());
    setCustomCats(getCustomCategories());
  }

  const handleComplete = useCallback((taskId: string) => {
    if (completed.includes(taskId)) return;
    const result = completeTask(taskId);
    if (result.xpGained === 0) return;
    setCompleted(getTodayCompleted());

    const floatId = taskId + Date.now();
    setFloats((prev) => [...prev, { id: floatId, xp: result.xpGained, bonus: result.bonusXp }]);
    setTimeout(() => setFloats((prev) => prev.filter((f) => f.id !== floatId)), 1100);

    const task = getEffectiveTasks().find((t) => t.id === taskId);
    if (result.bonusXp > 0 && task) {
      setCelebrating(task.category);
      setTimeout(() => setCelebrating(null), 1800);
    }
  }, [completed]);

  function handleDeleteTask(taskId: string) { deleteTask(taskId); refresh(); }
  function handleEditTask(taskId: string, label: string) { editTaskLabel(taskId, label); refresh(); }
  function handleAddTask(label: string, cat: string) { addCustomTask(label, cat); refresh(); }

  function handleAddCategory() {
    const trimmed = newCatLabel.trim();
    if (!trimmed) return;
    addCustomCategory(trimmed, newCatEmoji, newCatBg);
    setNewCatLabel("");
    setNewCatEmoji("🌟");
    setNewCatBg("bg-violet-500");
    setAddingCategory(false);
    refresh();
  }

  function handleDeleteCategory(id: string) {
    deleteCustomCategory(id);
    refresh();
  }

  const totalTasks = effectiveTasks.length;
  const doneCount = completed.filter((id) => effectiveTasks.some((t) => t.id === id)).length;

  return (
    <div className="space-y-6 relative">
      {/* XP floats */}
      <AnimatePresence>
        {floats.map((f) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -60, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="fixed top-24 right-6 z-50 pointer-events-none"
          >
            <span className="bg-primary text-foreground font-black text-2xl rounded-full px-4 py-1 shadow-lg">
              +{f.xp + f.bonus} bodova
            </span>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Današnji zadaci</h2>
        <p className="text-muted-foreground text-base mt-0.5">{doneCount}/{totalTasks} završeno</p>
      </div>

      {/* Category bonus toast */}
      <AnimatePresence>
        {celebrating && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl bg-yellow-100 border border-yellow-300 px-4 py-3 text-center"
          >
            <span className="font-bold text-yellow-800">Kategorija završena! +25 bodova bonus!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Built-in categories */}
      {BUILT_IN.map((cat) => (
        <CategorySection
          key={cat}
          catId={cat}
          catLabel={CATEGORIES[cat].label}
          catIcon={CATEGORY_ICONS[cat]}
          catBg={CATEGORY_ICON_BG[cat]}
          effectiveTasks={effectiveTasks}
          completed={completed}
          onComplete={handleComplete}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
          onAddTask={handleAddTask}
        />
      ))}

      {/* Custom categories */}
      {customCats.map((cat) => (
        <CategorySection
          key={cat.id}
          catId={cat.id}
          catLabel={cat.label}
          catIcon={<span className="text-lg">{cat.emoji}</span>}
          catBg={cat.bgClass}
          isCustom
          onDeleteCategory={() => handleDeleteCategory(cat.id)}
          effectiveTasks={effectiveTasks}
          completed={completed}
          onComplete={handleComplete}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
          onAddTask={handleAddTask}
        />
      ))}

      {/* ── DODAJ KATEGORIJU ── */}
      <div className="border-t border-card-border pt-5">
        {addingCategory ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-card-border rounded-2xl p-4 space-y-4 shadow-sm"
          >
            <p className="font-bold">Nova kategorija</p>

            {/* Name + emoji */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowEmojiPicker((v) => !v)}
                className="w-12 h-10 rounded-xl bg-muted text-2xl flex items-center justify-center border border-input hover:bg-muted/80 transition"
              >
                {newCatEmoji}
              </button>
              <input
                data-testid="input-new-category-label"
                className="flex-1 border border-input rounded-xl px-3 py-2 text-sm font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Naziv kategorije..."
                value={newCatLabel}
                onChange={(e) => setNewCatLabel(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setAddingCategory(false)}
                autoFocus
              />
            </div>

            {showEmojiPicker && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-2">
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={em}
                    onClick={() => { setNewCatEmoji(em); setShowEmojiPicker(false); }}
                    className={`text-xl p-1.5 rounded-xl border-2 transition-all ${newCatEmoji === em ? "border-primary bg-primary/10" : "border-transparent hover:border-muted"}`}
                  >
                    {em}
                  </button>
                ))}
              </motion.div>
            )}

            {/* Color picker */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">Boja kategorije</p>
              <div className="flex flex-wrap gap-2">
                {CUSTOM_CAT_BG_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    data-testid={`cat-color-${opt.id}`}
                    onClick={() => setNewCatBg(opt.bgClass)}
                    className={`w-8 h-8 rounded-xl ${opt.bgClass} border-2 transition-all ${newCatBg === opt.bgClass ? "border-foreground scale-110 shadow-md" : "border-transparent"}`}
                  />
                ))}
              </div>
            </div>

            {/* Preview + save/cancel */}
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl ${newCatBg} flex items-center justify-center text-lg`}>
                {newCatEmoji}
              </div>
              <span className="font-bold flex-1">{newCatLabel || "Naziv kategorije"}</span>
              <button
                data-testid="button-save-new-category"
                onClick={handleAddCategory}
                className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition"
              >
                <Check className="w-5 h-5" />
              </button>
              <button
                onClick={() => { setAddingCategory(false); setNewCatLabel(""); }}
                className="w-9 h-9 rounded-xl bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ) : (
          <button
            data-testid="button-add-category"
            onClick={() => setAddingCategory(true)}
            className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-muted py-4 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted/20 transition"
          >
            <Plus className="w-4 h-4" />
            Dodaj novu kategoriju
          </button>
        )}
      </div>
    </div>
  );
}
