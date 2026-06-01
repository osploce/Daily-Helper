import { useState } from "react";
import { motion } from "framer-motion";
import { Printer, Star, Gift } from "lucide-react";
import {
  getDayHistory, getStats, getRedemptionHistory, getBadgeHistory,
} from "@/lib/gameStorage";

type View = "tjedan" | "mjesec" | "godina";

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

const ICON_EMOJI: Record<string, string> = {
  star: "⭐", "check-circle": "✅", award: "🎖️", trophy: "🏆",
  flame: "🔥", zap: "⚡", crown: "👑", heart: "❤️", users: "👥",
  home: "🏠", brain: "🧠", activity: "📊", gem: "💎", briefcase: "💼",
  sparkles: "✨", shield: "🛡️", rocket: "🚀",
};

function isImg(s: string) { return s.startsWith("http") || s.startsWith("data:") || s.startsWith("/"); }

function badgeColor(badgeId: string) {
  let h = 0;
  for (let i = 0; i < badgeId.length; i++) h = (h * 31 + badgeId.charCodeAt(i)) >>> 0;
  return BADGE_COLORS[h % BADGE_COLORS.length];
}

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

function MonthCalendar({ bars }: { bars: { label: string; value: number; date: string }[] }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const todayDay = now.getDate();
  const dayMap = new Map(bars.map((b) => [parseInt(b.label), b.value]));
  const maxVal = Math.max(...bars.map((b) => b.value), 1);

  function cellClass(day: number) {
    const val = dayMap.get(day) ?? 0;
    if (day > todayDay) return "bg-muted/30 text-muted-foreground/30";
    if (val === 0) return "bg-muted text-muted-foreground";
    const r = val / maxVal;
    if (r <= 0.25) return "bg-primary/20 text-primary";
    if (r <= 0.5) return "bg-primary/45 text-primary";
    if (r <= 0.75) return "bg-primary/70 text-white";
    return "bg-primary text-primary-foreground";
  }

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 mb-1.5">
        {["Pon","Uto","Sri","Čet","Pet","Sub","Ned"].map((d) => (
          <div key={d} className="text-center text-[9px] font-bold text-muted-foreground py-0.5">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startOffset }).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const val = dayMap.get(day) ?? 0;
          return (
            <div key={day} className={`aspect-square rounded-lg flex flex-col items-center justify-center leading-tight transition-all ${cellClass(day)}`}>
              <span className="text-[10px] font-bold">{day}</span>
              {val > 0 && day <= todayDay && <span className="text-[8px] opacity-75">{val}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Stats() {
  const [view, setView] = useState<View>("tjedan");
  const history = getDayHistory();
  const stats = getStats();
  const redemptionHistory = getRedemptionHistory();
  const badgeHistory = getBadgeHistory();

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

  function handlePrint() {
    const viewLabel = view === "tjedan" ? "Zadnjih 7 dana" : view === "mjesec" ? `${monthLabel}` : `Godina ${now.getFullYear()}.`;
    const summary = summaryMap[view];
    const bars = currentBars;
    const dataRows = bars.map((b) => `<tr><td style="padding:5px 8px">${b.label}</td><td style="padding:5px 8px;font-weight:bold">${b.value}</td></tr>`).join("");
    const actRows = [...history].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20).map((rec) => {
      const d = new Date(rec.date + "T12:00:00");
      const pct = rec.total > 0 ? Math.round((rec.completed / rec.total) * 100) : 0;
      return `<tr><td style="padding:5px 8px">${d.toLocaleDateString("hr-HR")}</td><td style="padding:5px 8px">${rec.completed}/${rec.total}</td><td style="padding:5px 8px">${pct}%</td><td style="padding:5px 8px">+${rec.xpEarned}</td></tr>`;
    }).join("");
    const summaryHtml = summary.map((s) => `<div style="background:#f5f5f5;padding:12px 16px;border-radius:10px;text-align:center;flex:1"><div style="font-size:24px;font-weight:900">${s.value}</div><div style="font-size:11px;color:#888">${s.label}</div></div>`).join("");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Napredak — Daily Helper</title>
    <style>body{font-family:sans-serif;padding:24px;max-width:600px;margin:0 auto}table{width:100%;border-collapse:collapse}th{text-align:left;font-size:12px;color:#888;padding:6px 8px;border-bottom:2px solid #e5e5e5}td{border-bottom:1px solid #f0f0f0;font-size:14px}@media print{body{padding:10px}}</style></head>
    <body>
    <h1 style="font-size:22px;margin-bottom:4px">Napredak</h1>
    <p style="color:#666;font-size:13px;margin-bottom:16px">${viewLabel}</p>
    <div style="display:flex;gap:12px;margin-bottom:20px">${summaryHtml}</div>
    <h2 style="font-size:15px;margin-bottom:8px">Podaci</h2>
    <table><thead><tr><th>Period</th><th>Završeno</th></tr></thead><tbody>${dataRows}</tbody></table>
    <h2 style="font-size:15px;margin-top:20px;margin-bottom:8px">Nedavna aktivnost</h2>
    <table><thead><tr><th>Datum</th><th>Zadaci</th><th>%</th><th>XP</th></tr></thead><tbody>${actRows}</tbody></table>
    </body></html>`;
    const w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); w.addEventListener("afterprint", () => w.close()); setTimeout(() => w.print(), 400); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold">Napredak</h2>
          <p className="text-muted-foreground text-base mt-0.5">Praćenje tvoje aktivnosti</p>
        </div>
        <button onClick={handlePrint} className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition px-2.5 py-1.5 rounded-xl hover:bg-muted/60 mt-1">
          <Printer className="w-3.5 h-3.5" />
          Ispiši
        </button>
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
          view === "mjesec"
            ? <MonthCalendar bars={monthBars} />
            : <BarChart bars={currentBars} maxVal={Math.max(...currentBars.map((b) => b.value), 1)} />
        ) : (
          <EmptyState />
        )}
      </div>

      {/* Earned badges (last 7) */}
      {badgeHistory.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Star className="w-4 h-4 text-primary" />
            <h3 className="text-lg font-bold">Osvoj. bedževi</h3>
            <span className="ml-auto text-xs font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5">{badgeHistory.length} ukupno</span>
          </div>
          <div className="space-y-2">
            {[...badgeHistory].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5).map((r, i) => (
              <div key={`${r.badgeId}-${r.timestamp}`}
                className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${badgeColor(r.badgeId)} flex items-center justify-center text-white shadow-sm shrink-0`}>
                  {isImg(r.icon)
                    ? <img src={r.icon} alt="" className="w-6 h-6 rounded-full object-cover" />
                    : <span className="text-lg">{ICON_EMOJI[r.icon] ?? r.icon}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{r.label}</p>
                  <p className="text-xs text-muted-foreground">{r.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Redeemed rewards (last 7) */}
      {redemptionHistory.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Gift className="w-4 h-4 text-primary" />
            <h3 className="text-lg font-bold">Iskorišt. nagrade</h3>
            <span className="ml-auto text-xs font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5">{redemptionHistory.length} ukupno</span>
          </div>
          <div className="space-y-2">
            {[...redemptionHistory].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5).map((r) => (
              <div key={r.id}
                className="bg-card border border-card-border rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm">
                <span className="text-2xl shrink-0">{r.rewardEmoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{r.rewardLabel}</p>
                  <p className="text-xs text-muted-foreground">{r.date}</p>
                </div>
                {r.cost > 0 && (
                  <span className="text-xs font-bold text-rose-500 shrink-0">−{r.cost} bod.</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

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
