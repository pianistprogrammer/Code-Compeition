import {
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  LayoutDashboard,
  Navigation,
  History as HistoryIcon,
  Search,
  Bell,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Plus,
  X,
  Moon,
  Command,
  ArrowUpRight,
  ShieldAlert,
  Check,
  Menu,
  Users,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import { useWorld, type View } from "./state/store";
import {
  timeLabel,
  recommendations,
  statistics,
  plural,
} from "../shared/engine";
import { Brand, Star } from "./components/Brand";
import { Modal } from "./components/Modal";
import { CrisisDialog } from "./components/CrisisDialog";
import { Dashboard } from "./features/Dashboard";
import { DeliveryNotice } from "./components/DeliveryImpact";
import { GuidedRescue } from "./components/GuidedRescue";
import { Control } from "./features/Control";
import { Intelligence } from "./features/Intelligence";
import { Headquarters } from "./features/Headquarters";
import { History } from "./features/History";
const nav = [
  { id: "overview", label: "North Pole Overview", icon: LayoutDashboard },
  { id: "control", label: "Sleigh Control", icon: Navigation },
  { id: "headquarters", label: "Elf Headquarters", icon: Users },
  { id: "intelligence", label: "North Star", icon: Star },
  { id: "history", label: "Operations Log", icon: HistoryIcon },
] as const;
/** Mounted by the workspace key after the old page exits. Local changes never remount it. */
function WorkspacePage({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  useLayoutEffect(() => {
    // The document is the measured page scroll container; panels scroll independently.
    document.scrollingElement?.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.18 }}
    >
      {children}
    </motion.div>
  );
}
export default function App() {
  const {
    state,
    view,
    navigate,
    playing,
    setPlaying,
    speed,
    setSpeed,
    command,
    busy,
    toast,
    replay,
    reset,
  } = useWorld();
  const [dialog, setDialog] = useState<"crisis" | "reset" | "search" | null>(
      null,
    ),
    [query, setQuery] = useState(""),
    [menu, setMenu] = useState(false);
  useLayoutEffect(() => {
    // A rapid Back/Forward can cancel an exit and reuse the outgoing page.
    // Reset on the workspace change as well as after the next page mounts.
    document.scrollingElement?.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [view]);
  const count = recommendations(state).filter(
    (r) => r.priority !== "ready",
  ).length;
  const stats = statistics(state);
  const matchMission = (m: (typeof state.missions)[number]) =>
    (
      m.id +
      " " +
      m.name +
      " " +
      state.nodes.find((n) => n.id === m.destination)?.name
    )
      .toLowerCase()
      .includes(query.toLowerCase());
  const matchingPages = nav.filter((n) =>
    n.label.toLowerCase().includes(query.toLowerCase()),
  );
  const matchingMissions = state.missions.filter(matchMission);
  const incidentMatch = "simulate an incident".includes(query.toLowerCase());
  useEffect(() => {
    if (!playing || replay !== null) return;
    const timer = setInterval(() => {
      if (!useWorld.getState().busy)
        void useWorld.getState().command({ type: "advance", minutes: 1 });
    }, 1000 / speed);
    return () => clearInterval(timer);
  }, [playing, speed, replay]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setDialog((d) => (d === "search" ? null : "search"));
        setQuery("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const read = () => {
      const hash = window.location.hash.slice(1);
      if (nav.some((n) => n.id === hash))
        useWorld.setState({ view: hash as View, replay: null });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("hashchange", read);
      history.scrollRestoration = previous;
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => useWorld.setState({ toast: null }), 5500);
    return () => clearTimeout(timer);
  }, [toast]);
  function openCrisis() {
    setPlaying(false);
    setDialog("crisis");
  }
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="app-shell"
        style={
          {
            "--unit-duration": playing ? 1 / speed + "s" : "0s",
          } as CSSProperties
        }
      >
        <DeliveryNotice />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <aside className={"sidebar " + (menu ? "sidebar-open" : "")}>
          <a
            className="brand-link"
            href="#overview"
            aria-label="ElfOS overview"
            onClick={() => navigate("overview")}
          >
            <Brand />
          </a>
          <div className="sidebar-label">YOUR WORKSPACE</div>
          <nav aria-label="Main navigation">
            {nav.map((n) => (
              <button
                key={n.id}
                className={"nav-item " + (view === n.id ? "active" : "")}
                aria-current={view === n.id ? "page" : undefined}
                onClick={() => {
                  navigate(n.id);
                  setMenu(false);
                }}
              >
                <n.icon size={18} />
                <span>{n.label}</span>
                {n.id === "intelligence" && count > 0 && <b>{count}</b>}
              </button>
            ))}
          </nav>
          <div className="sidebar-watch">
            <span className="eyebrow">TONIGHT’S WATCH</span>
            <strong>
              {stats.available} {plural(stats.available, "crew")} ready.
            </strong>
            <p>
              {statistics(state).repositioning} repositioning ·{" "}
              {statistics(state).active} deliveries in transit
            </p>
            <p>{statistics(state).unallocated} gifts awaiting allocation</p>
          </div>
          <section className="simulation-dock" aria-label="Simulation controls">
            <div className="simulation-heading">
              <span className="live-dot" />
              <span>
                {replay !== null
                  ? "LIVE CLOCK · REPLAY OPEN"
                  : "CHRISTMAS EVE SIMULATION"}
              </span>
            </div>
            <div className="simulation-time">
              {timeLabel(state.clock)}
              <span>NST</span>
              <small>24 DEC</small>
            </div>
            <div className="simulation-buttons">
              <button
                className="play-button"
                aria-label={playing ? "Pause simulation" : "Resume simulation"}
                disabled={replay !== null || state.clock >= 1440}
                onClick={() => setPlaying(!playing)}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              {[1, 4, 10].map((s) => (
                <button
                  key={s}
                  className={speed === s ? "active" : ""}
                  aria-pressed={speed === s}
                  onClick={() => setSpeed(s)}
                  aria-label={"Simulation speed " + s + "x"}
                >
                  {s}×
                </button>
              ))}
              <button
                aria-label="Advance simulation 5 minutes"
                disabled={busy || replay !== null || state.clock >= 1440}
                onClick={() => command({ type: "advance", minutes: 5 })}
              >
                <Plus size={14} />
                5m
              </button>
            </div>
            <button
              className="reset-link"
              disabled={busy}
              onClick={() => {
                setPlaying(false);
                setDialog("reset");
              }}
            >
              <RotateCcw size={12} /> Reset demo scenario
            </button>
            <div className="night-phase">
              <span>
                {stats.complete
                  ? "Every planned wish delivered"
                  : state.clock >= 1380
                    ? "Final delivery window"
                    : state.clock >= 1200
                      ? "The midnight approach"
                      : stats.delivered > 740
                        ? "Deliveries finding their homes"
                        : "First light of delivery"}
              </span>
              <strong>
                {count} {count === 1 ? "alert" : "alerts"}
              </strong>
            </div>
          </section>
          <div className="sidebar-footer">
            <span className="status-dot" />
            ALL SYSTEMS FULL OF WONDER
          </div>
        </aside>
        {menu && (
          <button
            className="sidebar-scrim"
            aria-label="Close navigation"
            onClick={() => setMenu(false)}
          />
        )}
        <div className="app-content">
          <header className="topbar">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMenu(!menu)}
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={13} />
              <strong>{nav.find((n) => n.id === view)?.label}</strong>
            </div>
            <div className="topbar-actions">
              <button
                className="command-trigger"
                onClick={() => {
                  setQuery("");
                  setDialog("search");
                }}
                aria-label="Open command palette"
              >
                <Search size={15} />
                <span>Search anything</span>
                <kbd>⌘ K</kbd>
              </button>
              <span
                className="topbar-weather"
                title="Fictional polar-night setting; not a live weather feed"
              >
                <Moon size={15} />
                <span>−12° · Polar night</span>
              </span>
              <button
                className="notification-button icon-button"
                aria-label="Open operational notifications"
                onClick={() => navigate("intelligence")}
              >
                <Bell size={18} />
                {count > 0 && <i />}
              </button>
              <div className="operator-avatar" title="Juniper · Chief Elf">
                JC
              </div>
            </div>
          </header>
          <GuidedRescue />
          <main id="main" className={"main-content view-" + view}>
            <AnimatePresence mode="wait">
              <WorkspacePage key={view}>
                {view === "overview" ? (
                  <Dashboard />
                ) : view === "control" ? (
                  <Control onCrisis={openCrisis} />
                ) : view === "headquarters" ? (
                  <Headquarters />
                ) : view === "intelligence" ? (
                  <Intelligence onCrisis={openCrisis} />
                ) : (
                  <History />
                )}
              </WorkspacePage>
            </AnimatePresence>
            <footer className="page-footer">
              <span>
                ELFOS <span className="footer-star">✦</span> BUILT FOR THE MOST
                IMPORTANT NIGHT OF THE YEAR.
              </span>
              <span>A fictional world. A little real wonder.</span>
            </footer>
          </main>
        </div>
        <AnimatePresence>
          {toast && (
            <motion.div
              role={toast.error ? "alert" : "status"}
              className={"toast " + (toast.error ? "toast-error" : "")}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              {toast.error ? <ShieldAlert size={18} /> : <Check size={18} />}
              <span>{toast.message}</span>
              <button
                className="icon-button"
                aria-label="Dismiss notification"
                onClick={() => useWorld.setState({ toast: null })}
              >
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        {dialog === "crisis" && (
          <CrisisDialog onClose={() => setDialog(null)} />
        )}
        {dialog === "reset" && (
          <Modal title="A fresh Christmas Eve?" onClose={() => setDialog(null)}>
            <p className="modal-intro">
              Restore the original missions, crew assignments, and Frostbridge
              incident. Your current scenario and session replay will be
              replaced.
            </p>
            <div className="modal-actions">
              <button
                className="button button-secondary"
                onClick={() => setDialog(null)}
              >
                Keep this night
              </button>
              <button
                className="button button-primary"
                disabled={busy}
                onClick={() => {
                  reset();
                  setDialog(null);
                }}
              >
                Reset scenario <RotateCcw size={16} />
              </button>
            </div>
          </Modal>
        )}
        {dialog === "search" && (
          <Modal title="Where shall we go?" onClose={() => setDialog(null)}>
            <label className="palette-input">
              <Search size={20} />
              <input
                autoFocus
                aria-label="Search commands and missions"
                placeholder="Search missions, destinations, workspaces or incidents…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>ESC</kbd>
            </label>
            <div className="palette-results">
              {matchingPages.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    navigate(n.id);
                    setDialog(null);
                  }}
                >
                  <n.icon size={18} />
                  <span>{n.label}</span>
                  <ArrowUpRight size={15} />
                </button>
              ))}
              {matchingMissions.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    navigate("control", m.id);
                    setDialog(null);
                  }}
                >
                  <Navigation size={18} />
                  <span>
                    {m.name}
                    <small>
                      {m.id} · {m.gifts} gifts
                    </small>
                  </span>
                  <ArrowUpRight size={15} />
                </button>
              ))}
              {incidentMatch && (
                <button onClick={openCrisis}>
                  <ShieldAlert size={18} />
                  <span>Simulate an incident</span>
                  <ArrowUpRight size={15} />
                </button>
              )}
              {!matchingPages.length &&
                !matchingMissions.length &&
                !incidentMatch && (
                  <p className="form-note" role="status">
                    No matching mission, destination or workspace. Try a mission
                    ID or a shorter search.
                  </p>
                )}
            </div>
          </Modal>
        )}
      </div>
    </MotionConfig>
  );
}
