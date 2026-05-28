import { useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { Home as HomeIcon, ListChecks, User, Award } from "lucide-react";
import { getPlayerName, setPlayerName, getAvatar, setAvatar } from "@/lib/gameStorage";
import { AVATAR_OPTIONS } from "@/lib/gameData";
import Home from "@/pages/Home";
import Tasks from "@/pages/Tasks";
import Profile from "@/pages/Profile";
import Badges from "@/pages/Badges";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

const NAV = [
  { path: "/", label: "Početna", icon: HomeIcon },
  { path: "/zadaci", label: "Zadaci", icon: ListChecks },
  { path: "/profil", label: "Profil", icon: User },
  { path: "/bedzevi", label: "Bedževi", icon: Award },
];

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
              className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-all ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <motion.div
                animate={{ scale: active ? 1.2 : 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                <Icon className="w-6 h-6" strokeWidth={active ? 2.5 : 1.8} />
              </motion.div>
              <span className={`text-xs font-bold ${active ? "text-primary" : ""}`}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function WelcomeModal({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [selectedAvatar, setSelectedAvatarState] = useState("sun");
  const [step, setStep] = useState(0);

  function handleStart() {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPlayerName(trimmed);
    setAvatar(selectedAvatar);
    onDone();
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card border border-card-border rounded-3xl shadow-xl max-w-sm w-full p-8 text-center"
      >
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="space-y-5"
            >
              <div className="text-6xl">🌟</div>
              <h1 className="text-3xl font-bold">Dobrodošli u Dnevnu Igru!</h1>
              <p className="text-muted-foreground text-base leading-relaxed">
                Svakodnevni zadaci postaju igra. Skupljajte bodove, osvajajte bedževe i napredujte razinu po razinu!
              </p>
              <button
                data-testid="button-welcome-next"
                onClick={() => setStep(1)}
                className="w-full bg-primary text-foreground font-bold py-3 rounded-2xl text-lg hover:opacity-90 active:scale-95 transition-all shadow-md"
              >
                Počnimo!
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="space-y-5"
            >
              <h2 className="text-2xl font-bold">Kako se zoveš?</h2>
              <input
                data-testid="input-welcome-name"
                className="w-full border border-input rounded-xl px-4 py-3 text-lg font-semibold text-center bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Tvoje ime..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep(2)}
                autoFocus
              />

              <button
                data-testid="button-welcome-continue"
                disabled={!name.trim()}
                onClick={() => setStep(2)}
                className="w-full bg-primary text-foreground font-bold py-3 rounded-2xl text-lg hover:opacity-90 active:scale-95 transition-all shadow-md disabled:opacity-40"
              >
                Nastavi
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="space-y-5"
            >
              <h2 className="text-2xl font-bold">Odaberi avatar</h2>
              <div className="flex justify-center gap-3 flex-wrap">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    data-testid={`avatar-welcome-${opt.id}`}
                    onClick={() => setSelectedAvatarState(opt.id)}
                    className={`text-4xl p-3 rounded-2xl border-2 transition-all ${
                      selectedAvatar === opt.id
                        ? "border-primary bg-primary/10 scale-110"
                        : "border-transparent hover:border-muted"
                    }`}
                  >
                    {opt.emoji}
                  </button>
                ))}
              </div>
              <p className="text-muted-foreground text-sm">
                Zdravo, <strong>{name}</strong>! Spreman/na za igru?
              </p>
              <button
                data-testid="button-welcome-start"
                onClick={handleStart}
                className="w-full bg-primary text-foreground font-bold py-3 rounded-2xl text-lg hover:opacity-90 active:scale-95 transition-all shadow-md"
              >
                Kreni!
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function AppContent() {
  const [ready, setReady] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [location] = useLocation();

  useEffect(() => {
    const name = getPlayerName();
    if (!name) {
      setShowWelcome(true);
    }
    setReady(true);
  }, []);

  if (!ready) return null;

  return (
    <>
      {showWelcome && (
        <WelcomeModal onDone={() => setShowWelcome(false)} />
      )}

      <div className="min-h-screen bg-background pb-24">
        <div className="max-w-lg mx-auto px-4 pt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Switch>
                <Route path="/" component={Home} />
                <Route path="/zadaci" component={Tasks} />
                <Route path="/profil" component={Profile} />
                <Route path="/bedzevi" component={Badges} />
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
