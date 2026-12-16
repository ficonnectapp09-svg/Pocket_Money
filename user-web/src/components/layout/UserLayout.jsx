import { useState } from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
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

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/categories', label: 'Explore Categories', icon: FolderOpen },
  { to: '/projects', label: 'Explore Projects', icon: Briefcase },
  { to: '/leads/submit', label: 'Submit a Lead', icon: Send },
  { to: '/my-leads', label: 'My Leads', icon: ClipboardList },
  { to: '/wallet', label: 'Wallet & Earnings', icon: Wallet },
  { to: '/withdrawals', label: 'Withdrawals', icon: Banknote },
  { to: '/bank-details', label: 'Bank / UPI Details', icon: Landmark },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/support', label: 'Support', icon: LifeBuoy },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function UserLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useRealtimeSync(Boolean(user));

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#F5F7FA] flex">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-[#082B50]/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 h-[100dvh] w-64 shrink-0 bg-[#082B50] text-white flex flex-col overflow-hidden transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-white/10">
          <img src="/logo.svg" alt="Forge India Connect" className="h-9 w-auto object-contain" />
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="shrink-0 px-6 pt-5 pb-3">
          <span className="inline-flex items-center rounded-md bg-[#145A91]/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#FFC900]">
            Pocket Money Partner
          </span>
        </div>

        <nav className="sidebar-scroll flex-1 min-h-0 px-4 py-2 space-y-1.5 overflow-y-auto overflow-x-hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FFC900] text-[#082B50] font-semibold shadow-xs'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0 px-6 py-4 border-t border-white/10 text-[11px] text-slate-300">
          Refer. Connect. Earn.
        </div>
      </aside>

      <div className="flex-1 h-[100dvh] min-w-0 min-h-0 flex flex-col overflow-hidden">
        <header className="h-16 shrink-0 border-b border-slate-200 bg-white px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#15263B] hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BackButton />
            <div className="hidden sm:block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#145A91]">Forge India Connect</span>
              <span className="mx-2 text-slate-300">|</span>
              <span className="text-xs text-[#64748B]">Pocket Money Referral Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-[#15263B]">{user?.fullName}</p>
              <p className="text-xs text-[#64748B]">{user?.mobile}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#082B50] text-xs font-bold text-[#FFC900]">
              {(user?.fullName || 'PM').slice(0, 2).toUpperCase()}
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#15263B] hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="main-scroll flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
          <footer className="mt-8 border-t border-slate-200 pt-4 text-xs text-[#64748B] flex flex-wrap justify-between gap-2">
            <span>Forge India Connect — Pocket Money (Refer. Connect. Earn.)</span>
            <span>Rewards credited after Manager verification & backend eligibility checks</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
