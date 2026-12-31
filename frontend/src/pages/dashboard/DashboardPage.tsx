import { useEffect, useState } from "react";
import { BarChart3, Bell, ChevronDown, GraduationCap, LayoutDashboard, LogOut, Menu, Moon, Search, Sun, UserRound, Users, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../services/api";

interface DashboardData {
  totals: { students: number; teachers: number; classes: number; examinations: number; questionPapers: number; averagePerformance: number };
  attendanceOverview: { present: number; absent: number; leave: number };
  activeSession: { name: string } | null;
}

const navItems = [
  ["Dashboard", LayoutDashboard], ["Students", Users], ["Teachers", UserRound],
  ["Examinations", GraduationCap], ["Analytics", BarChart3]
] as const;

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [dark, setDark] = useState(() => localStorage.getItem("edumanage_theme") === "dark");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("edumanage_theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.classList.add("nav-open");
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("nav-open");
    };
  }, [menuOpen]);

  useEffect(() => {
    apiRequest<DashboardData>("/dashboard")
      .then(setData)
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load dashboard"));
  }, []);

  return (
    <div className="app-shell">
      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
        <div className="sidebar-brand">
          <div className="brand-mark small">EA</div>
          <span>EduManage <b>AI</b></span>
          <button className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <nav>
          {navItems.map(([label, Icon], index) => (
            <button className={index === 0 ? "nav-item active" : "nav-item"} key={label} onClick={() => setMenuOpen(false)} aria-current={index === 0 ? "page" : undefined}>
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <button className="nav-item logout" onClick={logout}><LogOut size={18} /><span>Sign out</span></button>
      </aside>
      {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <label className="search"><Search size={17} /><input aria-label="Search" placeholder="Search students, teachers, exams..." /></label>
          <div className="topbar-actions">
            <button className="icon-button" onClick={() => setDark((value) => !value)} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="icon-button notification" aria-label="Notifications"><Bell size={18} /><span /></button>
            <div className="profile"><div className="avatar">{user?.name?.charAt(0) || "A"}</div><div><strong>{user?.name}</strong><span>{user?.role.replaceAll("_", " ")}</span></div><ChevronDown size={15} /></div>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div><p className="eyebrow">Overview</p><h1>School Dashboard</h1></div>
            <div className="session-pill">{data?.activeSession?.name || "No active academic session"}</div>
          </div>

          {error && <div className="alert error">{error}</div>}
          {!data && !error && <div className="loading-panel">Loading dashboard data...</div>}

          {data && (
            <>
              <section className="stat-grid">
                <StatCard label="Total students" value={data.totals.students} tone="blue" />
                <StatCard label="Total teachers" value={data.totals.teachers} tone="violet" />
                <StatCard label="Total classes" value={data.totals.classes} tone="green" />
                <StatCard label="Examinations" value={data.totals.examinations} tone="orange" />
                <StatCard label="Question papers" value={data.totals.questionPapers} tone="cyan" />
                <StatCard label="Average performance" value={`${data.totals.averagePerformance}%`} tone="pink" />
              </section>

              <section className="dashboard-grid">
                <div className="panel attendance-panel">
                  <div className="panel-heading"><div><p className="eyebrow">Today</p><h2>Attendance overview</h2></div></div>
                  <div className="attendance-values">
                    <div><span className="dot present" /><b>{data.attendanceOverview.present}</b><small>Present</small></div>
                    <div><span className="dot absent" /><b>{data.attendanceOverview.absent}</b><small>Absent</small></div>
                    <div><span className="dot leave" /><b>{data.attendanceOverview.leave}</b><small>Leave</small></div>
                  </div>
                </div>
                <div className="panel activity-panel">
                  <div className="panel-heading"><div><p className="eyebrow">Updates</p><h2>Recent activity</h2></div></div>
                  <div className="empty-state">No activity recorded yet.</div>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: number | string; tone: string }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Users size={20} /></div>
      <div><p>{label}</p><strong>{value}</strong></div>
    </article>
  );
}
