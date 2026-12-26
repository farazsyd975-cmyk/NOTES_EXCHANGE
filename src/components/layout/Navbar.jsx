import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Database,
  LayoutDashboard,
  LogOut,
  Menu,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { Button } from '../ui/Button.jsx';

const NAV_LINKS = [
  { to: '/explore', label: 'Explore' },
  { to: '/semesters', label: 'Semesters' },
  { to: '/requests', label: 'Requests' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

export function Navbar() {
  const { university, user, isAuthenticated, isAdmin, logoutMock, openUploadModal } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSignOut = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    logoutMock();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="container-page flex h-14 items-center justify-between gap-4">
        <div className="flex items-center gap-7">
          <Link to="/" className="flex items-center gap-2 text-ink">
            <span className="text-[15px] font-semibold tracking-tight">
              Notes<span className="text-accent">Exchange</span>
            </span>
            <span
              title={university.name}
              className="rounded border border-line px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-ink-secondary"
            >
              {university.shortName}
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-subtle text-ink'
                      : 'text-ink-secondary hover:bg-subtle/70 hover:text-ink'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openUploadModal()}
            className="text-[13px]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload</span>
          </Button>

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-md border border-line bg-surface py-1 pl-1 pr-2 text-[13px] transition-colors hover:border-line-strong"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <Avatar initials={user.initials} name={user.name} size="xs" />
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-52 rounded-lg border border-line bg-surface py-1 shadow-popover"
                >
                  <div className="border-b border-line px-3 py-2">
                    <p className="truncate text-[13px] font-medium text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-secondary">{user.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-1.5 text-[13px] text-ink-secondary hover:bg-subtle hover:text-ink"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-1.5 text-[13px] text-ink-secondary hover:bg-subtle hover:text-ink"
                    >
                      <User className="h-3.5 w-3.5" />
                      Profile
                    </Link>
                    <Link
                      to="/admin/dataset"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-1.5 text-[13px] text-ink-secondary hover:bg-subtle hover:text-ink"
                    >
                      <Database className="h-3.5 w-3.5" />
                      Dataset Management
                      {isAdmin && (
                        <span className="ml-auto rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent">
                          Admin
                        </span>
                      )}
                    </Link>
                  </div>
                  <div className="border-t border-line pt-1">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-status-danger hover:bg-status-danger-bg"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" to="/login">
                Log in
              </Button>
              <Button variant="primary" size="sm" to="/register">
                Register
              </Button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-secondary hover:bg-subtle md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-surface md:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-subtle text-ink' : 'text-ink-secondary hover:bg-subtle/70'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div className="my-1.5 border-t border-line" />

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openUploadModal();
              }}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-ink-secondary hover:bg-subtle"
            >
              <Upload className="h-4 w-4" />
              Upload Notes
            </button>

            <Link
              to="/admin/dataset"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle"
            >
              <Database className="h-4 w-4" />
              Dataset Management
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle"
                >
                  <User className="h-4 w-4" />
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-status-danger hover:bg-status-danger-bg"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </>
            ) : (
              <div className="mt-1 grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" to="/login" onClick={() => setMobileOpen(false)}>
                  Log in
                </Button>
                <Button variant="primary" size="sm" to="/register" onClick={() => setMobileOpen(false)}>
                  Register
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
