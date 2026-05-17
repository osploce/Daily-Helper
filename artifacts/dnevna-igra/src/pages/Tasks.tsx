import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle } from "lucide-react";
import { TASKS, CATEGORIES, CATEGORY_ICON_BG, Category } from "@/lib/gameData";
import { getTodayCompleted, completeTask } from "@/lib/gameStorage";

const categoryList: Category[] = ["zdravlje", "dom", "socijalno", "um", "tijelo"];

interface XpFloat {
  id: string;
  xp: number;
  bonus: number;
}

export default function Tasks() {
  const [completed, setCompleted] = useState<string[]>(() => getTodayCompleted());
  const [floats, setFloats] = useState<XpFloat[]>([]);
  const [celebrating, setCelebrating] = useState<string | null>(null);

  const handleComplete = useCallback((taskId: string) => {
    if (completed.includes(taskId)) return;
    const result = completeTask(taskId);
    if (result.xpGained === 0) return;

    setCompleted(getTodayCompleted());

    const floatId = taskId + Date.now();
    setFloats((prev) => [...prev, { id: floatId, xp: result.xpGained, bonus: result.bonusXp }]);
    setTimeout(() => setFloats((prev) => prev.filter((f) => f.id !== floatId)), 1200);

    if (result.bonusXp > 0) {
      const task = TASKS.find((t) => t.id === taskId);
      if (task) {
        setCelebrating(task.category);
        setTimeout(() => setCelebrating(null), 1800);
      }
    }
  }, [completed]);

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
              +{f.xp + f.bonus} XP
            </span>
          </motion.div>
        ))}
      </AnimatePresence>

      <div>
        <h2 className="text-2xl font-bold">Današnji zadaci</h2>
        <p className="text-muted-foreground text-base mt-0.5">
          {completed.length}/{TASKS.length} završeno
        </p>
      </div>

      {categoryList.map((cat, catIdx) => {
        const catTasks = TASKS.filter((t) => t.category === cat);
        const catDone = completed.filter((id) => catTasks.some((t) => t.id === id)).length;
        const allDone = catDone === catTasks.length;
        const info = CATEGORIES[cat];
        const iconBg = CATEGORY_ICON_BG[cat];
        const isCelebrating = celebrating === cat;

        return (
          <motion.div
            key={cat}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: catIdx * 0.07 }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center text-white font-bold shrink-0`}>
                {info.label[0]}
              </div>
              <h3 className={`text-lg font-bold ${info.color}`}>{info.label}</h3>
              <span className="ml-auto text-sm font-semibold text-muted-foreground">
                {catDone}/{catTasks.length}
              </span>
              {allDone && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-xs font-bold bg-emerald-100 text-emerald-700 rounded-full px-3 py-1"
                >
                  +25 XP bonus!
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
                        +{task.xp} XP
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
