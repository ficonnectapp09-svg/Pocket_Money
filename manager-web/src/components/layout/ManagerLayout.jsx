import { useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Clock,
  SearchCheck,
  CheckCircle2,
  XCircle,
  CopyX,
  MessageSquareWarning,
  Activity,
  Landmark,
  Bell,
  User,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';
import BackButton from '../common/BackButton';

export function ProtectedLayout({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || user?.role !== 'MANAGER') {
    return <Navigate to="/login" replace />;
  }
  return children;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, matchExact: true },
  { to: '/leads', label: 'All Leads', icon: ClipboardList, matchExact: true },
  { to: '/leads?status=Pending', label: 'Pending Verification', icon: Clock },
  { to: '/leads?status=Under+Verification', label: 'Under Verification', icon: SearchCheck },
  { to: '/leads?status=Approved', label: 'Approved Leads', icon: CheckCircle2 },
  { to: '/leads?status=Rejected', label: 'Rejected Leads', icon: XCircle },
  { to: '/leads?status=Duplicate', label: 'Duplicate Leads', icon: CopyX },
  { to: '/leads?status=Additional+Information+Required', label: 'Additional Info', icon: MessageSquareWarning },
  { to: '/activity', label: 'Activity History', icon: Activity },
  { to: '/bank-verification', label: 'Bank Verification', icon: Landmark, matchExact: true },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
];

export function Sidebar({ open, onClose }) {
  const location = useLocation();
  const currentFull = `${location.pathname}${location.search}`;

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-[#5C1D0C]/50 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 h-[100dvh] w-64 shrink-0 bg-white border-r border-orange-100 text-slate-800 flex flex-col overflow-hidden transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-orange-100 bg-[#5C1D0C]">
          <img src="/logo.svg" alt="Pocket Money" className="h-9 w-auto object-contain" />
          <button onClick={onClose} className="rounded-lg p-1 text-white/80 hover:bg-white/10 lg:hidden cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="shrink-0 px-6 pt-5 pb-3">
          <span className="inline-flex items-center rounded-md bg-orange-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#9A3412]">
            Operations Pro CRM
          </span>
        </div>

        <nav className="sidebar-scroll flex-1 min-h-0 px-4 py-2 space-y-1 overflow-y-auto overflow-x-hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const isActive = currentFull === to;
            return (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={`flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#EA580C] text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-orange-50 hover:text-[#9A3412]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="shrink-0 px-6 py-4 border-t border-orange-100 text-[11px] text-slate-500">
          Single Common Queue • All Projects
        </div>
      </aside>
    </>
  );
}

export function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/leads?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <header className="h-16 shrink-0 border-b border-orange-950/20 bg-[#5C1D0C] text-white px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 text-orange-100 hover:bg-white/10 lg:hidden cursor-pointer">
          <Menu className="h-5 w-5" />
        </button>
        <div className="rounded-lg bg-white/10 text-white">
          <BackButton />
        </div>
        <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 w-72">
          <Search className="h-4 w-4 text-orange-200 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads, users..."
            className="w-full bg-transparent text-xs text-white placeholder:text-orange-200/80 focus:outline-none"
          />
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/notifications"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-orange-100 hover:bg-white/20"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </Link>
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-white">{user?.fullName || 'Common Manager'}</p>
          <p className="text-[11px] text-orange-200">Operations</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EA580C] text-xs font-bold text-white">
          {(user?.fullName || 'MG').slice(0, 2).toUpperCase()}
        </div>
        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

export default function ManagerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useRealtimeSync(true);

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#FFF8F2] flex">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 h-[100dvh] min-w-0 min-h-0 flex flex-col overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="main-scroll flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
