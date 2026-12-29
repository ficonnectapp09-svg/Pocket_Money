import { useState } from 'react';
import { Link, NavLink, Outlet, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Send,
  ClipboardList,
  Wallet,
  Banknote,
  Landmark,
  Bell,
  LifeBuoy,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';
import BackButton from '../common/BackButton';

export function ProtectedLayout({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || user?.role !== 'USER') {
    return <Navigate to="/login" replace />;
  }
  return children;
}

const TOP_NAV = [
  { to: '/', label: 'Home', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: Briefcase },
  { to: '/my-leads', label: 'My Leads', icon: ClipboardList },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/withdrawals', label: 'Withdrawals', icon: Banknote },
];

const ALL_NAV = [
  ...TOP_NAV,
  { to: '/leads/submit', label: 'Submit Lead', icon: Send },
  { to: '/bank-details', label: 'Bank / UPI', icon: Landmark },
  { to: '/support', label: 'Support', icon: LifeBuoy },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function UserLayout() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useRealtimeSync(Boolean(user));

  return (
    <div className="min-h-[100dvh] w-full bg-[#F0FDF4] flex flex-col">
      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#064E3B]/60" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-64 bg-[#064E3B] text-white flex flex-col h-full p-4">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <img src="/logo.svg" alt="Pocket Money" className="h-8 w-auto object-contain" />
              <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-emerald-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {ALL_NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-[#059669] text-white font-semibold' : 'text-emerald-100 hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Deep Emerald Top Navigation Bar matching User Reference */}
      <header className="sticky top-0 z-30 h-16 shrink-0 bg-[#064E3B] text-white border-b border-emerald-900/40 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-2 text-emerald-100 hover:bg-white/10 lg:hidden cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="rounded-lg bg-white/10 text-white">
            <BackButton />
          </div>
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="Pocket Money" className="h-8 w-auto object-contain" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1 ml-6">
            {TOP_NAV.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#059669] text-white shadow-xs'
                      : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/bank-details"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-white/20"
          >
            <Landmark className="h-3.5 w-3.5" /> Bank / UPI
          </Link>
          <Link
            to="/support"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-white/20"
          >
            <LifeBuoy className="h-3.5 w-3.5" /> Support
          </Link>
          <Link
            to="/notifications"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-emerald-100 hover:bg-white/20"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </Link>
          <Link to="/profile" className="flex items-center gap-2.5 rounded-xl bg-white/10 px-2.5 py-1.5 hover:bg-white/20">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#059669] text-[11px] font-bold text-white">
              {(user?.fullName || 'PM').slice(0, 2).toUpperCase()}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">{user?.fullName || 'Partner'}</p>
              <p className="text-[10px] text-emerald-200 leading-tight">Partner</p>
            </div>
          </Link>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-emerald-100 bg-white/70 px-6 py-4 text-xs text-slate-500 flex flex-wrap justify-between gap-2">
        <span>Forge India Connect — Pocket Money (Refer. Connect. Earn.)</span>
        <span>Rewards credited after Manager verification & backend eligibility checks</span>
      </footer>
    </div>
  );
}
