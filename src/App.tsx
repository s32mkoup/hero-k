import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { SessionProvider } from "./context/SessionContext";
import { useSessionContext } from "./context/SessionContext";
import Today from "./pages/Today";
import WorkoutStart from "./pages/WorkoutStart";
import WorkoutActive from "./pages/WorkoutActive";
import WorkoutSummary from "./pages/WorkoutSummary";
import History from "./pages/History";
import HistoryDetail from "./pages/HistoryDetail";
import Progress from "./pages/Progress";
import Templates from "./pages/Templates";
import TemplateEdit from "./pages/TemplateEdit";
import Settings from "./pages/Settings";

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

const TABS = [
  { label: "Today", path: "/", Icon: HomeIcon },
  { label: "History", path: "/history", Icon: CalendarIcon },
  { label: "Progress", path: "/progress", Icon: ChartIcon },
  { label: "Templates", path: "/templates", Icon: ListIcon },
];

function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeSession, currentExerciseIndex } = useSessionContext();

  if (location.pathname === "/workout/active") return null;

  return (
    <>
      {activeSession && (
        <button
          onClick={() => navigate("/workout/active")}
          className="fixed left-4 right-4 z-50 flex items-center justify-between rounded-2xl bg-[#1E1B4B] px-4 py-3 text-left shadow-lg active:opacity-90"
          style={{ bottom: "76px" }}
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-white/60">
              Workout In Progress
            </p>
            <p className="truncate text-sm font-bold text-white">
              {activeSession.templateName ?? "Workout"}
            </p>
          </div>
          <div className="ml-3 shrink-0 text-right">
            <p className="text-xs text-white/70">
              {currentExerciseIndex + 1}/{activeSession.exercises.length || 0}
            </p>
            <p className="text-sm font-semibold text-[#C4B5FD]">Resume</p>
          </div>
        </button>
      )}

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#E5E7EB] flex z-50 safe-bottom">
        {TABS.map(({ label, path, Icon }) => {
          const isActive =
            path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
                isActive ? "text-[#7C3AED]" : "text-[#6B7280]"
              }`}
            >
              <Icon />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/workout/start" element={<WorkoutStart />} />
        <Route path="/workout/active" element={<WorkoutActive />} />
        <Route path="/workout/summary" element={<WorkoutSummary />} />
        <Route path="/history" element={<History />} />
        <Route path="/history/session/:sessionId" element={<HistoryDetail />} />
        <Route path="/history/:date" element={<HistoryDetail />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/templates/new" element={<TemplateEdit />} />
        <Route path="/templates/:id" element={<TemplateEdit />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
      <BottomNav />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <AppRoutes />
      </SessionProvider>
    </BrowserRouter>
  );
}
