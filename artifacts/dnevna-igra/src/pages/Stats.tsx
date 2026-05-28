import { useState } from "react";
import { motion } from "framer-motion";
import { getDayHistory } from "@/lib/gameStorage";
import { DayRecord } from "@/lib/gameStorage";

type View = "tjedan" | "mjesec" | "godina";

const HR_DAYS = ["Ned", "Pon", "Uto", "Sri", "Čet", "Pet", "Sub"];
const HR_MONTHS = ["Sij", "Velj", "Ožu", "Tra", "Svi", "Lip", "Srp", "Kol", "Ruj", "Lis", "Stu", "Pro"];
const HR_MONTHS_FULL = ["Siječanj", "Veljača", "Ožujak", "Travanj", "Svibanj", "Lipanj",
  "Srpanj", "Kolovoz", "Rujan", "Listopad", "Studeni", "Prosinac"];

function formatDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function BarChart({ bars, maxVal, labelKey }: {
  bars: { label: string; value: number; pct: number; date?: string }[];
  maxVal: number;
  labelKey?: string;
}) {
  if (bars.length === 0) return null;
  return (
    <div className="flex items-end gap-1.5 h-40">
      {bars.map((bar, i) => (
        <div key={bar.label + i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-xs font-bold text-primary">{bar.value > 0 ? bar.value : ""}</span>
          <div className="w-full flex flex-col justify-end" style={{ height: "100px" }}>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${bar.pct}%` }}
              transition={{ duration: 0.5, delay: i * 0.04, ease: "easeOut" }}
              className={`w-full rounded-t-lg ${bar.value > 0 ? "bg-primary" : "bg-muted"}`}
              style={{ minHeight: bar.value > 0 ? 4 : 0 }}
            />
          </div>
          <span className="text-[10px] text-muted-foreground leading-tight text-center">{bar.label}</span>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12 text-muted-foreground">
      <p className="text-5xl mb-3">📊</p>
      <p className="font-bold text-base">Nema još podataka</p>
      <p className="text-sm mt-1">Počni završavati zadatke da vidiš napredak!</p>
    </div>
  );
}

export default function Stats() {
  const [view, setView] = useState<View>("tjedan");
  const history = getDayHistory();

  const todayStr = new Date().toISOString().slice(0, 10);

  // ── WEEKLY ──────────────────────────────────────────
  function buildWeekly() {
    const bars = [];
    for (let i = 6; i >= 0; i--) {
      const date = formatDate(i);
      const d = new Date(date + "T12:00:00");
      const rec = history.find((r) => r.date === date);
      bars.push({
        label: i === 0 ? "Danas" : HR_DAYS[d.getDay()],
        value: rec?.completed ?? 0,
        pct: 0,
        date,
      });
    }
    const maxVal = Math.max(...bars.map((b) => b.value), 1);
    return bars.map((b) => ({ ...b, pct: Math.round((b.value / maxVal) * 100) }));
  }

  // ── MONTHLY ──────────────────────────────────────────
  function buildMonthly() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const bars = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (date > todayStr) break;
      const rec = history.find((r) => r.date === date);
      bars.push({ label: String(day), value: rec?.completed ?? 0, pct: 0, date });
    }
    const maxVal = Math.max(...bars.map((b) => b.value), 1);
    return bars.map((b) => ({ ...b, pct: Math.round((b.value / maxVal) * 100) }));
  }

  // ── YEARLY ──────────────────────────────────────────
  function buildYearly() {
    const now = new Date();
    const year = now.getFullYear();
    const bars = [];
    for (let m = 0; m < 12; m++) {
      const prefix = `${year}-${String(m + 1).padStart(2, "0")}`;
      if (prefix > todayStr.slice(0, 7)) break;
      const monthRecs = history.filter((r) => r.date.startsWith(prefix));
      const total = monthRecs.reduce((s, r) => s + r.completed, 0);
      bars.push({ label: HR_MONTHS[m], value: total, pct: 0 });
    }
    const maxVal = Math.max(...bars.map((b) => b.value), 1);
    return bars.map((b) => ({ ...b, pct: Math.round((b.value / maxVal) * 100) }));
  }

  const weekBars = buildWeekly();
  const monthBars = buildMonthly();
  const yearBars = buildYearly();
  const hasAnyData = history.length > 0;

  // Summary stats
  const totalCompletedThisWeek = weekBars.reduce((s, b) => s + b.value, 0);
  const totalCompletedThisMonth = monthBars.reduce((s, b) => s + b.value, 0);
  const totalCompletedThisYear = yearBars.reduce((s, b) => s + b.value, 0);
  const activeDaysThisMonth = monthBars.filter((b) => b.value > 0).length;

  const summaryMap: Record<View, { value: number; label: string }[]> = {
    tjedan: [
      { value: totalCompletedThisWeek, label: "Zadaća ovaj tjedan" },
      { value: weekBars.filter((b) => b.value > 0).length, label: "Aktivnih dana" },
      { value: weekBars.length > 0 ? Math.round(totalCompletedThisWeek / 7) : 0, label: "Prosjek/dan" },
    ],
    mjesec: [
      { value: totalCompletedThisMonth, label: "Zadaća ovaj mjesec" },
      { value: activeDaysThisMonth, label: "Aktivnih dana" },
      { value: activeDaysThisMonth > 0 ? Math.round(totalCompletedThisMonth / activeDaysThisMonth) : 0, label: "Prosjek/dan" },
    ],
    godina: [
      { value: totalCompletedThisYear, label: "Zadaća ove godine" },
      { value: yearBars.filter((b) => b.value > 0).length, label: "Aktivnih mjeseci" },
      { value: yearBars.length > 0 ? Math.round(totalCompletedThisYear / Math.max(yearBars.length, 1)) : 0, label: "Prosjek/mj." },
    ],
  };

  const now = new Date();
  const monthLabel = `${HR_MONTHS_FULL[now.getMonth()]} ${now.getFullYear()}`;

  const currentBars = view === "tjedan" ? weekBars : view === "mjesec" ? monthBars : yearBars;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Napredak</h2>
        <p className="text-muted-foreground text-base mt-0.5">Praćenje tvoje aktivnosti</p>
      </div>

      {/* Tab switcher */}
      <div className="flex rounded-2xl bg-muted p-1 gap-1">
        {(["tjedan", "mjesec", "godina"] as View[]).map((v) => (
          <button
            key={v}
            data-testid={`tab-stats-${v}`}
            onClick={() => setView(v)}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all capitalize ${
              view === v ? "bg-card shadow text-foreground" : "text-muted-foreground"
            }`}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {summaryMap[view].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.07 }}
            className="bg-card border border-card-border rounded-2xl p-3 flex flex-col items-center gap-1 shadow-sm text-center"
          >
            <span className="text-2xl font-black text-primary">{s.value}</span>
            <span className="text-[11px] text-muted-foreground leading-tight">{s.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-card border border-card-border rounded-2xl p-5 shadow-sm">
        <p className="text-sm font-bold text-muted-foreground mb-4">
          {view === "tjedan" && "Zadnjih 7 dana"}
          {view === "mjesec" && `${monthLabel}.`}
          {view === "godina" && `Godina ${now.getFullYear()}.`}
        </p>
        {hasAnyData && currentBars.some((b) => b.value > 0) ? (
          <BarChart bars={currentBars} maxVal={Math.max(...currentBars.map((b) => b.value), 1)} />
        ) : (
          <EmptyState />
        )}
      </div>

      {/* Activity log (last 5 days with data) */}
      {hasAnyData && (
        <div>
          <h3 className="text-lg font-bold mb-3">Nedavna aktivnost</h3>
          <div className="space-y-2">
            {[...history]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 7)
              .map((rec) => {
                const d = new Date(rec.date + "T12:00:00");
                const pct = rec.total > 0 ? Math.round((rec.completed / rec.total) * 100) : 0;
                const isToday = rec.date === todayStr;
                return (
                  <div
                    key={rec.date}
                    className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm"
                    data-testid={`activity-${rec.date}`}
                  >
                    <div className="text-sm text-muted-foreground w-20 shrink-0">
                      {isToday ? "Danas" : d.toLocaleDateString("hr-HR", { day: "numeric", month: "short" })}
                    </div>
                    <div className="flex-1">
                      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-primary"
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                    <div className="text-sm font-bold shrink-0">
                      {rec.completed}/{rec.total}
                    </div>
                    <div className="text-xs text-primary font-bold shrink-0">
                      +{rec.xpEarned} bod.
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
