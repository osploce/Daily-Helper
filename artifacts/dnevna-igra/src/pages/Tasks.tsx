import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, Pencil, Trash2, Plus, Check, X, Settings2 } from "lucide-react";
import { CATEGORIES, CATEGORY_ICON_BG, Category } from "@/lib/gameData";
import {
  getEffectiveTasks,
  getTodayCompleted,
  completeTask,
  addCustomTask,
  deleteTask,
  editTaskLabel,
} from "@/lib/gameStorage";

const categoryList: Category[] = ["zdravlje", "dom", "socijalno", "um", "tijelo"];

interface XpFloat {
  id: string;
  xp: number;
  bonus: number;
}

export default function Tasks() {
  const [effectiveTasks, setEffectiveTasks] = useState(() => getEffectiveTasks());
  const [completed, setCompleted] = useState<string[]>(() => getTodayCompleted());
  const [floats, setFloats] = useState<XpFloat[]>([]);
  const [celebrating, setCelebrating] = useState<string | null>(null);

  const [managing, setManaging] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  const [addingCategory, setAddingCategory] = useState<Category | null>(null);
  const [newTaskLabel, setNewTaskLabel] = useState("");

  function refresh() {
    setEffectiveTasks(getEffectiveTasks());
    setCompleted(getTodayCompleted());
  }

  const handleComplete = useCallback((taskId: string) => {
    if (completed.includes(taskId)) return;
    const result = completeTask(taskId);
    if (result.xpGained === 0) return;

    setCompleted(getTodayCompleted());

    const floatId = taskId + Date.now();
    setFloats((prev) => [...prev, { id: floatId, xp: result.xpGained, bonus: result.bonusXp }]);
    setTimeout(() => setFloats((prev) => prev.filter((f) => f.id !== floatId)), 1200);

    if (result.bonusXp > 0) {
      const task = getEffectiveTasks().find((t) => t.id === taskId);
      if (task) {
        setCelebrating(task.category);
        setTimeout(() => setCelebrating(null), 1800);
      }
    }
  }, [completed]);

  function handleDelete(taskId: string) {
    deleteTask(taskId);
    refresh();
  }

  function startEdit(taskId: string, currentLabel: string) {
    setEditingId(taskId);
    setEditingLabel(currentLabel);
  }

  function saveEdit(taskId: string) {
    const trimmed = editingLabel.trim();
    if (trimmed) {
      editTaskLabel(taskId, trimmed);
      refresh();
    }
    setEditingId(null);
    setEditingLabel("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingLabel("");
  }

  function handleAddTask(cat: Category) {
    const trimmed = newTaskLabel.trim();
    if (!trimmed) return;
    addCustomTask(trimmed, cat);
    setNewTaskLabel("");
    setAddingCategory(null);
    refresh();
  }

  return (
    <div className="space-y-6 relative">
      {/* Floating XP indicators */}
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Današnji zadaci</h2>
          <p className="text-muted-foreground text-base mt-0.5">
            {completed.length}/{effectiveTasks.length} završeno
          </p>
        </div>
        <button
          data-testid="button-manage-tasks"
          onClick={() => {
            setManaging((m) => !m);
            setEditingId(null);
            setAddingCategory(null);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${
            managing
              ? "bg-primary text-foreground shadow-md"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          <Settings2 className="w-4 h-4" />
          {managing ? "Gotovo" : "Uredi"}
        </button>
      </div>

      {managing && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-primary/10 border border-primary/20 px-4 py-3 text-sm font-semibold text-foreground"
        >
          Uredi naziv zadatka, obrišite ga ili dodajte novi.
        </motion.div>
      )}

      {categoryList.map((cat, catIdx) => {
        const catTasks = effectiveTasks.filter((t) => t.category === cat);
        const catDone = completed.filter((id) => catTasks.some((t) => t.id === id)).length;
        const allDone = catDone === catTasks.length && catTasks.length > 0;
        const info = CATEGORIES[cat];
        const iconBg = CATEGORY_ICON_BG[cat];
        const isCelebrating = celebrating === cat;

        return (
          <motion.div
            key={cat}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: catIdx * 0.06 }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center text-white font-bold shrink-0`}>
                {info.label[0]}
              </div>
              <h3 className={`text-lg font-bold ${info.color}`}>{info.label}</h3>
              <span className="ml-auto text-sm font-semibold text-muted-foreground">
                {catDone}/{catTasks.length}
              </span>
              {allDone && !managing && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-xs font-bold bg-emerald-100 text-emerald-700 rounded-full px-3 py-1"
                >
                  +25 XP!
                </motion.span>
              )}
            </div>

            <AnimatePresence>
              {isCelebrating && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-3 rounded-2xl bg-yellow-100 border border-yellow-300 px-4 py-3 text-center"
                >
                  <span className="font-bold text-yellow-800">Kategorija završena! +25 XP bonus!</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              {catTasks.map((task) => {
                const isDone = completed.includes(task.id);
                const isEditing = editingId === task.id;

                if (managing) {
                  return (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-3 bg-card border border-card-border rounded-2xl p-3 shadow-sm"
                    >
                      {isEditing ? (
                        <>
                          <input
                            data-testid={`input-edit-task-${task.id}`}
                            className="flex-1 border border-input rounded-xl px-3 py-1.5 text-base bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                            value={editingLabel}
                            onChange={(e) => setEditingLabel(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit(task.id);
                              if (e.key === "Escape") cancelEdit();
                            }}
                            autoFocus
                          />
                          <button
                            data-testid={`button-save-edit-${task.id}`}
                            onClick={() => saveEdit(task.id)}
                            className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition shrink-0"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            data-testid={`button-cancel-edit-${task.id}`}
                            onClick={cancelEdit}
                            className="w-8 h-8 rounded-xl bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="flex-1 text-base font-semibold leading-snug">{task.label}</span>
                          <button
                            data-testid={`button-edit-task-${task.id}`}
                            onClick={() => startEdit(task.id, task.label)}
                            className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center hover:bg-sky-100 transition shrink-0"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            data-testid={`button-delete-task-${task.id}`}
                            onClick={() => handleDelete(task.id)}
                            className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </motion.div>
                  );
                }

                return (
                  <motion.button
                    key={task.id}
                    data-testid={`task-btn-${task.id}`}
                    onClick={() => handleComplete(task.id)}
                    disabled={isDone}
                    whileHover={!isDone ? { scale: 1.015 } : {}}
                    whileTap={!isDone ? { scale: 0.97 } : {}}
                    className={`w-full flex items-center gap-4 rounded-2xl border p-4 text-left transition-all shadow-sm ${
                      isDone
                        ? "bg-emerald-50 border-emerald-200 cursor-default"
                        : "bg-card border-card-border hover:border-primary hover:shadow-md"
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {isDone ? (
                        <motion.div
                          key="done"
                          initial={{ scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          className="shrink-0"
                        >
                          <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                        </motion.div>
                      ) : (
                        <motion.div key="open" className="shrink-0">
                          <Circle className="w-7 h-7 text-muted-foreground" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <span
                      className={`flex-1 text-base font-semibold leading-snug ${
                        isDone ? "line-through text-muted-foreground" : ""
                      }`}
                    >
                      {task.label}
                    </span>
                    {!isDone && (
                      <span className="text-xs font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5 shrink-0">
                        +{task.xp} bod.
                      </span>
                    )}
                  </motion.button>
                );
              })}

              {/* Add task for this category */}
              {managing && (
                <div>
                  {addingCategory === cat ? (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 mt-2"
                    >
                      <input
                        data-testid={`input-new-task-${cat}`}
                        className="flex-1 border border-input rounded-xl px-3 py-2 text-base bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Naziv novog zadatka..."
                        value={newTaskLabel}
                        onChange={(e) => setNewTaskLabel(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddTask(cat);
                          if (e.key === "Escape") {
                            setAddingCategory(null);
                            setNewTaskLabel("");
                          }
                        }}
                        autoFocus
                      />
                      <button
                        data-testid={`button-save-new-task-${cat}`}
                        onClick={() => handleAddTask(cat)}
                        className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition shrink-0"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => { setAddingCategory(null); setNewTaskLabel(""); }}
                        className="w-9 h-9 rounded-xl bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition shrink-0"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </motion.div>
                  ) : (
                    <button
                      data-testid={`button-add-task-${cat}`}
                      onClick={() => { setAddingCategory(cat); setNewTaskLabel(""); setEditingId(null); }}
                      className={`mt-2 w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed py-3 text-sm font-bold transition-all ${iconBg.replace("bg-", "border-").replace("-500", "-300")} text-muted-foreground hover:text-foreground hover:bg-muted/30`}
                    >
                      <Plus className="w-4 h-4" />
                      Dodaj zadatak
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
