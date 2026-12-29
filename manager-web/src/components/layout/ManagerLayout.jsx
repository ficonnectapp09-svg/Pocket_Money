import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
  ChevronDown,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';
import { managerService } from '../../services/managerService';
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
        <div className="h-[72px] shrink-0 flex items-center justify-between px-6 border-b border-orange-950/20 bg-[#5C1D0C]">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/forge-logo.jpg" alt="Forge India Connect" className="h-9 w-9 rounded-full object-cover ring-1 ring-white/25 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-extrabold tracking-wide text-white leading-tight truncate">FORGE INDIA</p>
              <p className="text-[10px] font-bold tracking-widest text-[#FFC900] leading-tight">CONNECT</p>
            </div>
          </div>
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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);

  const { data: notifications = [] } = useQuery({
    queryKey: ['manager-notifications'],
    queryFn: managerService.getNotifications,
    enabled: Boolean(user),
  });
  const unreadCount = Array.isArray(notifications) ? notifications.filter((n) => !n.isRead).length : 0;

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/leads?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <header className="h-[64px] sm:h-[72px] w-full shrink-0 border-b border-orange-950/20 bg-[#5C1D0C] text-white px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button onClick={onMenuClick} className="rounded-xl p-1.5 sm:p-2 text-orange-100 hover:bg-white/10 lg:hidden cursor-pointer shrink-0">
          <Menu className="h-5 w-5" />
        </button>
        <div className="rounded-xl bg-white/10 text-white shrink-0">
          <BackButton />
        </div>
        <form
          onSubmit={handleSearch}
          className="hidden md:flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 w-80 focus-within:bg-white/15 transition"
        >
          <Search className="h-3.5 w-3.5 text-orange-200 shrink-0" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads, customers, users..."
            className="w-full bg-transparent text-xs text-white placeholder:text-orange-200/80 focus:outline-none"
          />
          <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-orange-100">
            Ctrl + K
          </span>
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-orange-100 hover:bg-white/20 transition"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex items-center gap-2.5 rounded-full bg-white/10 py-1 pl-1.5 pr-3 hover:bg-white/20 transition cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EA580C] text-xs font-bold text-white">
              {(user?.fullName || 'MG').slice(0, 2).toUpperCase()}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-white leading-tight">{user?.fullName || 'Common Manager'}</p>
              <p className="text-[10px] text-orange-200 leading-tight">Operations</p>
            </div>
            <ChevronDown className={`h-3.5 w-3.5 text-orange-200 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-orange-100 bg-white p-1.5 shadow-xl text-slate-900 z-50">
              <div className="px-3 py-2 border-b border-orange-50 mb-1">
                <p className="text-xs font-bold truncate">{user?.fullName || 'Common Manager'}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
              </div>
              <Link
                to="/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold hover:bg-orange-50 hover:text-[#9A3412]"
              >
                <User className="h-4 w-4 text-slate-400" /> Profile &amp; Security
              </Link>
              <Link
                to="/bank-verification"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold hover:bg-orange-50 hover:text-[#9A3412]"
              >
                <Landmark className="h-4 w-4 text-slate-400" /> Bank Verification
              </Link>
              <Link
                to="/activity"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold hover:bg-orange-50 hover:text-[#9A3412]"
              >
                <Activity className="h-4 w-4 text-slate-400" /> Activity History
              </Link>
              <div className="my-1 border-t border-orange-50" />
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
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
        <main className="main-scroll flex-1 w-full min-h-0 min-w-0 p-3 sm:p-6 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
