import {
  LayoutDashboard,
  Calendar,
  Megaphone,
  Users,
  ClipboardList,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/timetable', label: 'Timetable', icon: Calendar },
  { to: '/notices', label: 'Notices', icon: Megaphone },
  { to: '/faculty', label: 'Faculty', icon: Users },
  { to: '/assignments', label: 'Assignments', icon: ClipboardList },
];

export default function AppShell() {
  const { user, logout, theme, toggleTheme } = useApp();

  const roleLabel =
    user?.role === 'admin'
      ? 'Admin'
      : user?.role === 'faculty'
        ? 'Faculty'
        : 'Student';

  return (
    <div className="app-shell">
      {/* Wide screen sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-mark">CC</span>
          <span className="brand-name">
            Campus
            <br />
            Companion
          </span>
        </div>

        <div className="sidebar-divider" />

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `rail-item${isActive ? ' active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-divider" style={{ marginBottom: 14 }} />
          <div style={{ fontSize: 13, fontWeight: 600, color: '#edebe2' }}>
            {user?.rollOrId || '—'}
          </div>
          <div style={{ fontSize: 12, color: '#9497ac', marginBottom: 12 }}>
            {roleLabel}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#c9cada',
                padding: '6px 9px',
                borderRadius: 2,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            </button>
            <button
              type="button"
              onClick={logout}
              style={{
                flex: 1,
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#c9cada',
                padding: '6px 10px',
                borderRadius: 2,
                fontSize: 12.5,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <LogOut size={13} />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="brand-mark" style={{ fontSize: 15 }}>
            CC
          </span>
          <span style={{ fontFamily: 'Fraunces, serif', fontSize: 16, fontWeight: 600 }}>
            Campus Companion
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            style={{
              background: 'none',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#edebe2',
              padding: '5px 8px',
              borderRadius: 2,
              cursor: 'pointer',
              display: 'flex',
            }}
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            style={{
              background: 'none',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#edebe2',
              padding: '5px 8px',
              borderRadius: 2,
              cursor: 'pointer',
              display: 'flex',
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      {/* Mobile bottom bar */}
      <nav className="mobile-bottombar">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `mobile-nav-btn${isActive ? ' active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
