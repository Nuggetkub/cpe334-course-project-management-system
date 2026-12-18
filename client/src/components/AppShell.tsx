import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth, type User } from "../auth/AuthContext";

type NavIcon = "team" | "calendar" | "progress" | "overview";

const ICON_PATHS: Record<NavIcon, string> = {
  team: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M16 3v4 M8 3v4 M3 10h18 M8 15h2 M14 15h2",
  progress: "M3 3v18h18 M8 16v-5 M13 16V7 M18 16V4",
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
};

function NavigationIcon({ icon }: { icon: NavIcon }) {
  return <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={ICON_PATHS[icon]} />
  </svg>;
}

// FR-04: navigation depends on the role the server returned, never on a client choice.
const NAV: Record<User["role"], Array<{ to: string; label: string; icon: NavIcon }>> = {
  STUDENT: [
    { to: "/team", label: "My team", icon: "team" },
    { to: "/milestones", label: "Milestones", icon: "calendar" },
    { to: "/progress", label: "Progress", icon: "progress" },
  ],
  SUPERVISOR: [
    { to: "/teams", label: "My teams", icon: "team" },
    { to: "/milestones", label: "Milestones", icon: "calendar" },
    { to: "/overview", label: "Overview", icon: "overview" },
  ],
};

const ROLE_LABEL: Record<User["role"], string> = { STUDENT: "Student", SUPERVISOR: "Supervisor" };

export function AppShell({ user }: { user: User }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-layout">
      <header className="topbar">
        <span className="brand"><span className="brand-mark" aria-hidden="true"><NavigationIcon icon="overview" /></span>Course Project Management</span>
        <nav aria-label="Main">
          {NAV[user.role].map((item) => (
            <NavLink key={item.to} to={item.to}>
              <NavigationIcon icon={item.icon} />{item.label}
            </NavLink>
          ))}
        </nav>
        <div className="account-actions">
          <span className="who">
            <span>{user.name}</span> <span className="muted">· {ROLE_LABEL[user.role]}</span>
          </span>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
