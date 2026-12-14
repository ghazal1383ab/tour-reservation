import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  Ticket,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { cn } from './ui';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

const primaryNav: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="size-4" aria-hidden="true" /> },
  { to: '/tours', label: 'Tours', icon: <Compass className="size-4" aria-hidden="true" /> },
  { to: '/reservations', label: 'My reservations', icon: <Ticket className="size-4" aria-hidden="true" /> },
];

const reportNav: NavItem[] = [
  { to: '/reports', label: 'Sales report', icon: <BarChart3 className="size-4" aria-hidden="true" />, end: true },
  { to: '/reports/best-selling', label: 'Best-selling tour', icon: <Sparkles className="size-4" aria-hidden="true" /> },
  { to: '/reports/reservations-per-tour', label: 'Reservations per tour', icon: <Users className="size-4" aria-hidden="true" /> },
  { to: '/reports/revenue', label: 'Revenue', icon: <TrendingUp className="size-4" aria-hidden="true" /> },
];

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      to="/dashboard"
      onClick={onNavigate}
      className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-300"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-sand-300 text-brand-950">
        <Compass className="size-5" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg text-white">Travello</span>
        <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-brand-200">
          Tour reservations
        </span>
      </span>
    </Link>
  );
}

function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-300',
                isActive
                  ? 'bg-white/12 text-white shadow-inner ring-1 ring-inset ring-white/15'
                  : 'text-brand-100/80 hover:bg-white/8 hover:text-white',
              )
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

function AccountBlock({ onNavigate }: { onNavigate?: () => void }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated || !user) {
    return (
      <div className="space-y-2">
        <Link
          to="/login"
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 rounded-xl bg-sand-300 px-3 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-sand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <LogIn className="size-4" aria-hidden="true" />
          Sign in
        </Link>
        <Link
          to="/register"
          onClick={onNavigate}
          className="block rounded-xl px-3 py-2 text-center text-xs font-medium text-brand-100/80 transition-colors hover:bg-white/8 hover:text-white"
        >
          Create an account
        </Link>
      </div>
    );
  }

  const initials = `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();

  return (
    <div className="rounded-xl bg-white/8 p-3 ring-1 ring-inset ring-white/10">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-300 text-sm font-bold text-brand-950">
          {initials}
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-semibold text-white">
            {user.first_name} {user.last_name}
          </span>
          <span className="block truncate text-[11px] text-brand-100/70">{user.email}</span>
        </span>
      </div>
      <button
        type="button"
        onClick={() => {
          logout();
          onNavigate?.();
          navigate('/login', { replace: true });
        }}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-brand-100/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-300"
      >
        <LogOut className="size-3.5" aria-hidden="true" />
        Sign out
      </button>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const initials = user ? `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase() : '';

  return (
    <div className="min-h-screen lg:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-800"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col bg-brand-900 px-4 py-6 lg:flex">
        <Brand />
        <nav aria-label="Main navigation" className="mt-8 flex-1 overflow-y-auto no-scrollbar">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300/70">
            Explore
          </p>
          <NavList items={primaryNav} />
          <p className="px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300/70">
            Reports
          </p>
          <NavList items={reportNav} />
        </nav>
        <div className="mt-6">
          <AccountBlock />
        </div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Dismiss navigation"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
          />
          <div className="relative flex h-full w-[17rem] flex-col bg-brand-900 px-4 py-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <Brand onNavigate={() => setOpen(false)} />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation"
                className="rounded-lg p-1.5 text-brand-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-300"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="mt-7 flex-1 overflow-y-auto">
              <NavList items={primaryNav} onNavigate={() => setOpen(false)} />
              <p className="px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300/70">
                Reports
              </p>
              <NavList items={reportNav} onNavigate={() => setOpen(false)} />
            </nav>
            <div className="mt-4">
              <AccountBlock onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink/10 bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
            className="rounded-lg p-2 text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <Link to="/dashboard" className="font-display text-lg text-ink">
            Travello
          </Link>
          {user ? (
            <span className="grid size-9 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">
              {initials}
            </span>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white"
            >
              Sign in
            </Link>
          )}
        </header>

        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          <div className="mx-auto w-full max-w-6xl space-y-8">
            <Outlet />
          </div>
          <footer className="mx-auto mt-12 w-full max-w-6xl border-t border-ink/10 pt-5 text-xs leading-relaxed text-ink/50">
            <p>
              Travello demo environment · Payments and cancellations are simulated by the reservation API.
              No real card is charged.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
