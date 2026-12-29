import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { AppShell } from "./components/AppShell";
import { LoginPage } from "./pages/LoginPage";
import { TeamPage } from "./pages/TeamPage";
import { TeamManagementPage } from "./pages/TeamManagementPage";
import { MilestonesPage } from "./pages/MilestonesPage";
import { MilestonePage } from "./pages/MilestonePage";
import { ProgressPage } from "./pages/ProgressPage";
import { OverviewPage } from "./pages/OverviewPage";

// Placeholder for screens outside the team-view increment.
function Placeholder({ title }: { title: string }) {
  return (
    <section className="home-panel">
      <h2>{title}</h2>
      <p className="muted">Coming in a later Sprint 1 feature.</p>
    </section>
  );
}

function ProtectedArea() {
  const { state } = useAuth();
  if (state.status === "loading") return <p className="content muted">Loading…</p>;
  if (state.status === "anonymous") return <Navigate to="/login" replace />;
  return <AppShell user={state.user} />;
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedArea />}>
          <Route index element={<Placeholder title="Home" />} />
          <Route path="team" element={<TeamPage role="STUDENT" />} />
          <Route path="teams" element={<TeamPage role="SUPERVISOR" />} />
          <Route path="teams/:teamId/manage" element={<TeamManagementPage />} />
          <Route path="milestones" element={<MilestonesPage />} />
          <Route path="teams/:teamId/milestones" element={<MilestonesPage />} />
          <Route path="milestones/:milestoneId" element={<MilestonePage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
