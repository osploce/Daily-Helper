import { useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { Home as HomeIcon, ListChecks, BarChart3, Award, Gift, Eye, EyeOff, Plus, LogOut, Users } from "lucide-react";
import {
  getPlayerName, setPlayerName, getAvatar, setAvatar,
  getCurrentUser, listUsers, addUser, loginAsUser, logoutUser, migrateExistingUser,
  getAppTheme, UserAccount,
} from "@/lib/gameStorage";
import { AVATAR_OPTIONS, THEME_COLORS, THEME_FONTS } from "@/lib/gameData";
import Home from "@/pages/Home";
import Tasks from "@/pages/Tasks";
import Stats from "@/pages/Stats";
import Badges from "@/pages/Badges";
import Nagrade from "@/pages/Nagrade";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

const NAV = [
  { path: "/", label: "Početna", icon: HomeIcon },
  { path: "/zadaci", label: "Zadaci", icon: ListChecks },
  { path: "/napredak", label: "Napredak", icon: BarChart3 },
  { path: "/bedzevi", label: "Bedževi", icon: Award },
  { path: "/nagrade", label: "Nagrade", icon: Gift },
];

// ── Theme application ─────────────────────────────────────────────────────────
export function applyTheme(theme: { fontId: string; colorId: string }) {
  const color = THEME_COLORS.find((c) => c.id === theme.colorId) ?? THEME_COLORS[0];
  const font = THEME_FONTS.find((f) => f.id === theme.fontId) ?? THEME_FONTS[0];
  const root = document.documentElement;
  root.style.setProperty("--primary", color.primary);
  root.style.setProperty("--primary-foreground", color.foreground);
  root.style.setProperty("--ring", color.primary);
  root.style.setProperty("--sidebar-primary", color.primary);
  root.style.setProperty("--sidebar-primary-foreground", color.foreground);
  root.style.setProperty("--app-font-sans", font.value);
  let el = document.getElementById("theme-heading-override");
  if (!el) { el = document.createElement("style"); el.id = "theme-heading-override"; document.head.appendChild(el); }
  el.textContent = `h1,h2,h3,h4,h5,h6{font-family:${font.value}!important;}body{font-family:${font.value}!important;}`;
}

// ── NavBar ────────────────────────────────────────────────────────────────────
function NavBar() {
  const [location, setLocation] = useLocation();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-card-border shadow-lg">
      <div className="max-w-lg mx-auto flex">
        {NAV.map((item) => {
          const active = location === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              data-testid={`nav-${item.label.toLowerCase()}`}
              onClick={() => setLocation(item.path)}
              className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-all ${active ? "text-primary" : "text-muted-foreground"}`}
            >
              <motion.div animate={{ scale: active ? 1.15 : 1 }} transition={{ type: "spring", stiffness: 400, damping: 20 }}>
                <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 1.8} />
              </motion.div>
              <span className={`text-[10px] font-bold leading-tight ${active ? "text-primary" : ""}`}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ── Welcome / Signup ──────────────────────────────────────────────────────────
function WelcomeFlow({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [selectedAvatar, setSelectedAvatarState] = useState("sun");

  function handleStart() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const user = addUser(trimmed, password, selectedAvatar);
    setPlayerName(trimmed);
    setAvatar(selectedAvatar);
    applyTheme(getAppTheme());
    onDone();
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-card border border-card-border rounded-3xl shadow-xl max-w-sm w-full p-8 text-center">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
              <div className="text-6xl">🌟</div>
              <h1 className="text-3xl font-bold">Dobrodošli u Daily Helper!</h1>
              <p className="text-muted-foreground text-base leading-relaxed">Svakodnevni zadaci postaju igra. Skupljajte bodove, osvajajte bedževe i napredujte razinu po razinu!</p>
              <button data-testid="button-welcome-next" onClick={() => setStep(1)} className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl text-lg hover:opacity-90 active:scale-95 transition-all shadow-md">
                Počnimo!
              </button>
            </motion.div>
          )}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
              <h2 className="text-2xl font-bold">Kako se zoveš?</h2>
              <input data-testid="input-welcome-name"
                className="w-full border border-input rounded-xl px-4 py-3 text-lg font-semibold text-center bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Ime ili nadimak..." value={name} onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep(2)} autoFocus />
              <div className="relative">
                <input
                  className="w-full border border-input rounded-xl px-4 py-3 text-base font-semibold text-center bg-background focus:outline-none focus:ring-2 focus:ring-primary pr-12"
                  placeholder="Lozinka (nije obavezno)" type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep(2)} />
                <button onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <button data-testid="button-welcome-continue" disabled={!name.trim()} onClick={() => setStep(2)}
                className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl text-lg hover:opacity-90 active:scale-95 transition-all shadow-md disabled:opacity-40">
                Nastavi
              </button>
            </motion.div>
          )}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
              <h2 className="text-2xl font-bold">Odaberi avatar</h2>
              <div className="flex flex-wrap justify-center gap-2 max-h-48 overflow-y-auto">
                {AVATAR_OPTIONS.map((opt) => (
                  <button key={opt.id} data-testid={`avatar-welcome-${opt.id}`} onClick={() => setSelectedAvatarState(opt.id)}
                    className={`text-2xl p-1.5 rounded-xl border-2 transition-all ${selectedAvatar === opt.id ? "border-primary bg-primary/10 scale-110" : "border-transparent hover:border-muted"}`}>
                    {opt.emoji}
                  </button>
                ))}
              </div>
              <p className="text-muted-foreground text-sm">Pozdrav, <strong>{name}</strong>! Spreman/na?</p>
              <button data-testid="button-welcome-start" onClick={handleStart}
                className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl text-lg hover:opacity-90 active:scale-95 transition-all shadow-md">
                Kreni!
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

// ── Login (user picker) ───────────────────────────────────────────────────────
function LoginScreen({ onLoggedIn, onNewUser }: { onLoggedIn: () => void; onNewUser: () => void }) {
  const users = listUsers();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");

  const selectedUser = users.find((u) => u.id === selectedUserId);

  function handleLogin() {
    if (!selectedUserId) return;
    const ok = loginAsUser(selectedUserId, password);
    if (!ok) { setError("Pogrešna lozinka. Pokušajte opet."); return; }
    applyTheme(getAppTheme());
    onLoggedIn();
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-card border border-card-border rounded-3xl shadow-xl max-w-sm w-full p-6 space-y-5">
        <div className="text-center space-y-1">
          <div className="text-4xl">👋</div>
          <h2 className="text-2xl font-bold">Dobro došao/la natrag!</h2>
          <p className="text-muted-foreground text-sm">Odaberi korisnika</p>
        </div>

        <div className="space-y-2">
          {users.map((u) => {
            const avo = AVATAR_OPTIONS.find((a) => a.id === u.avatarId) ?? AVATAR_OPTIONS[0];
            const isSelected = selectedUserId === u.id;
            return (
              <button key={u.id} onClick={() => { setSelectedUserId(u.id); setPassword(""); setError(""); }}
                className={`w-full flex items-center gap-3 rounded-2xl border-2 px-4 py-3 transition-all ${isSelected ? "border-primary bg-primary/10" : "border-card-border bg-background hover:border-muted-foreground"}`}>
                <span className="text-2xl">{avo.emoji}</span>
                <span className="font-bold text-base">{u.name}</span>
                {u.password && <span className="ml-auto text-xs text-muted-foreground">🔒</span>}
              </button>
            );
          })}
        </div>

        {selectedUser && selectedUser.password && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
            <div className="relative">
              <input type={showPw ? "text" : "password"} placeholder="Lozinka..." value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                className="w-full border border-input rounded-xl px-4 py-2.5 font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary pr-12" autoFocus />
              <button onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {error && <p className="text-rose-500 text-sm font-semibold">{error}</p>}
          </motion.div>
        )}

        {selectedUserId && (
          <button onClick={handleLogin}
            className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl text-base hover:opacity-90 active:scale-95 transition-all shadow-md">
            Prijavi se
          </button>
        )}

        <button onClick={onNewUser}
          className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-muted py-2.5 rounded-2xl text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted/20 transition">
          <Plus className="w-4 h-4" />
          Dodaj novog korisnika
        </button>
      </motion.div>
    </div>
  );
}

// ── User switcher modal (exported so Home can use it) ─────────────────────────
export function UserSwitcherModal({ onClose, onSwitch }: { onClose: () => void; onSwitch: () => void }) {
  const users = listUsers();
  const current = getCurrentUser();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [addingNew, setAddingNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newAvatar, setNewAvatar] = useState("star");

  const selectedUser = users.find((u) => u.id === selectedUserId);

  function handleSwitch() {
    if (!selectedUserId || selectedUserId === current?.id) return;
    const ok = loginAsUser(selectedUserId, password);
    if (!ok) { setError("Pogrešna lozinka."); return; }
    applyTheme(getAppTheme());
    onSwitch();
  }

  function handleAddNew() {
    if (!newName.trim()) return;
    addUser(newName.trim(), newPw, newAvatar);
    setPlayerName(newName.trim());
    setAvatar(newAvatar);
    applyTheme(getAppTheme());
    onSwitch();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end" onClick={onClose}>
      <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        className="bg-card rounded-t-3xl w-full max-w-lg mx-auto p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold">Korisnici</h3>
          <button onClick={onClose} className="text-muted-foreground font-bold text-lg">✕</button>
        </div>

        {!addingNew ? (
          <>
            <div className="space-y-2">
              {users.map((u) => {
                const avo = AVATAR_OPTIONS.find((a) => a.id === u.avatarId) ?? AVATAR_OPTIONS[0];
                const isCurrent = u.id === current?.id;
                const isSelected = selectedUserId === u.id;
                return (
                  <button key={u.id} onClick={() => { if (!isCurrent) { setSelectedUserId(u.id); setPassword(""); setError(""); } }}
                    className={`w-full flex items-center gap-3 rounded-2xl border-2 px-4 py-3 transition-all ${isCurrent ? "border-emerald-400 bg-emerald-50" : isSelected ? "border-primary bg-primary/10" : "border-card-border hover:border-muted-foreground"}`}>
                    <span className="text-2xl">{avo.emoji}</span>
                    <span className="font-bold">{u.name}</span>
                    {isCurrent && <span className="ml-auto text-xs font-bold text-emerald-600">Aktivni</span>}
                    {!isCurrent && u.password && <span className="ml-auto text-xs text-muted-foreground">🔒</span>}
                  </button>
                );
              })}
            </div>

            {selectedUser && !selectedUser.password && selectedUser.id !== current?.id && (
              <button onClick={handleSwitch} className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl hover:opacity-90 transition">
                Prebaci se na {selectedUser.name}
              </button>
            )}
            {selectedUser && selectedUser.password && selectedUser.id !== current?.id && (
              <div className="space-y-2">
                <div className="relative">
                  <input type={showPw ? "text" : "password"} placeholder="Lozinka..." value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && handleSwitch()}
                    className="w-full border border-input rounded-xl px-4 py-2.5 font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary pr-12" autoFocus />
                  <button onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {error && <p className="text-rose-500 text-sm font-semibold">{error}</p>}
                <button onClick={handleSwitch} className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-2xl hover:opacity-90 transition">
                  Prijavi se kao {selectedUser.name}
                </button>
              </div>
            )}

            <button onClick={() => setAddingNew(true)}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-muted py-2.5 rounded-2xl text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted/20 transition">
              <Plus className="w-4 h-4" />
              Dodaj korisnika
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <p className="font-bold">Novi korisnik</p>
            <input placeholder="Ime ili nadimak..." value={newName} onChange={(e) => setNewName(e.target.value)}
              className="w-full border border-input rounded-xl px-4 py-2.5 font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary" autoFocus />
            <div className="relative">
              <input type={showPw ? "text" : "password"} placeholder="Lozinka (nije obavezno)" value={newPw} onChange={(e) => setNewPw(e.target.value)}
                className="w-full border border-input rounded-xl px-4 py-2.5 font-semibold bg-background focus:outline-none focus:ring-2 focus:ring-primary pr-12" />
              <button onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {AVATAR_OPTIONS.slice(0, 20).map((opt) => (
                <button key={opt.id} onClick={() => setNewAvatar(opt.id)}
                  className={`text-2xl p-1.5 rounded-xl border-2 transition-all ${newAvatar === opt.id ? "border-primary bg-primary/10 scale-110" : "border-transparent hover:border-muted"}`}>
                  {opt.emoji}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setAddingNew(false)} className="flex-1 py-2.5 rounded-2xl border border-card-border font-bold text-muted-foreground hover:bg-muted/20 transition">
                Odustani
              </button>
              <button onClick={handleAddNew} disabled={!newName.trim()}
                className="flex-1 bg-primary text-primary-foreground font-bold py-2.5 rounded-2xl hover:opacity-90 transition disabled:opacity-40">
                Dodaj
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ── AppContent ────────────────────────────────────────────────────────────────
type AppState = "checking" | "login" | "signup" | "app";

function AppContent() {
  const [appState, setAppState] = useState<AppState>("checking");
  const [location] = useLocation();

  useEffect(() => {
    // Try to migrate existing (pre-multiuser) data
    migrateExistingUser();
    const user = getCurrentUser();
    if (user) {
      applyTheme(getAppTheme());
      setAppState("app");
    } else if (listUsers().length > 0) {
      setAppState("login");
    } else {
      setAppState("signup");
    }
  }, []);

  if (appState === "checking") return null;

  if (appState === "signup") {
    return <WelcomeFlow onDone={() => setAppState("app")} />;
  }

  if (appState === "login") {
    return (
      <LoginScreen
        onLoggedIn={() => setAppState("app")}
        onNewUser={() => setAppState("signup")}
      />
    );
  }

  return (
    <>
      <div className="min-h-screen bg-background pb-24">
        <div className="max-w-lg mx-auto px-4 pt-6">
          <AnimatePresence mode="wait">
            <motion.div key={location} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <Switch>
                <Route path="/" component={Home} />
                <Route path="/zadaci" component={Tasks} />
                <Route path="/napredak" component={Stats} />
                <Route path="/bedzevi" component={Badges} />
                <Route path="/nagrade" component={Nagrade} />
                <Route component={NotFound} />
              </Switch>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <NavBar />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppContent />
        </WouterRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
