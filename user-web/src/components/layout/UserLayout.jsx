import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Home,
  Briefcase,
  ClipboardList,
  Wallet,
  Banknote,
  Landmark,
  Bell,
  LifeBuoy,
  User,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Search,
  ChevronDown,
  Send,
  HelpCircle,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';
import { userService } from '../../services/userService';
import BackButton from '../common/BackButton';
import FloatingBottomNavbar from './FloatingBottomNavbar';

export function ProtectedLayout({ children }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  if (!isAuthenticated || user?.role !== 'USER') {
    const target = `${location.pathname}${location.search || ''}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(target)}`} replace />;
  }
  return children;
}

const AUTH_TOP_NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/projects', label: 'Projects', icon: Briefcase },
  { to: '/my-leads', label: 'My Leads', icon: ClipboardList },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/withdrawals', label: 'Withdrawals', icon: Banknote },
];

const GUEST_TOP_NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/projects', label: 'Projects', icon: Briefcase },
  { to: '/#how-it-works', label: 'How It Works', icon: HelpCircle, isHash: true },
  { to: '/login', label: 'Login', icon: LogIn },
  { to: '/register', label: 'Register', icon: UserPlus },
];

const DROPDOWN_ITEMS = [
  { to: '/profile', label: 'My Profile', icon: User },
  { to: '/bank-details', label: 'Bank / UPI', icon: Landmark },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/withdrawals', label: 'Withdrawals', icon: Banknote },
  { to: '/profile#security', label: 'Security & Settings', icon: ShieldCheck },
  { to: '/support', label: 'Support', icon: LifeBuoy },
];

export default function UserLayout() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const authed = Boolean(isAuthenticated && user?.role === 'USER');

  useRealtimeSync(authed);

  const { data: notifications = [] } = useQuery({
    queryKey: ['user-notifications'],
    queryFn: userService.getNotifications,
    enabled: authed,
  });
  const unreadCount = Array.isArray(notifications)
    ? notifications.filter((n) => !n.isRead).length
    : 0;

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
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
    const q = searchQuery.trim();
    if (!q) return;
    if (/^LD-/i.test(q)) {
      navigate(`/my-leads?search=${encodeURIComponent(q)}`);
    } else {
      navigate(`/projects?search=${encodeURIComponent(q)}`);
    }
  };

  const initials = (user?.fullName || 'PM')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[#F3F6FA] flex flex-col">
      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#08243D]/60 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-72 bg-[#08243D] text-white flex flex-col h-full p-5">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <img src="/forge-logo.jpg" alt="Forge India Connect" className="h-8 w-8 rounded-full object-cover ring-1 ring-white/25 shrink-0" />
                <div>
                  <p className="text-xs font-extrabold tracking-wide text-white leading-tight">FORGE INDIA</p>
                  <p className="text-[10px] font-bold tracking-widest text-[#FFCC00] leading-tight">CONNECT</p>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {(authed
                ? [...AUTH_TOP_NAV, { to: '/leads/submit', label: 'Submit Lead', icon: Send }, ...DROPDOWN_ITEMS]
                : GUEST_TOP_NAV
              ).map(({ to, label, icon: Icon, isHash }) =>
                isHash ? (
                  <a
                    key={to}
                    href={to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </a>
                ) : (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        isActive ? 'bg-[#FFCC00] text-[#08243D] font-bold' : 'text-slate-200 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </NavLink>
                )
              )}
            </nav>
            {authed && (
              <button
                onClick={logout}
                className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            )}
          </aside>
        </div>
      )}

      {/* Crisp White Sticky Header */}
      <header className="sticky top-0 z-30 h-[64px] sm:h-[72px] w-full shrink-0 bg-white text-[#101828] border-b border-[#E2E8F0] shadow-2xs">
        <div className="mx-auto flex h-full w-full max-w-[1600px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-10">
          {/* Left: Logo + Tagline */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl p-1.5 sm:p-2 text-[#08243D] hover:bg-slate-100 lg:hidden cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BackButton />
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <img
                src="/forge-logo.jpg"
                alt="Forge India Connect"
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover ring-1 ring-[#E2E8F0] shrink-0"
              />
              <span className="hidden sm:block h-7 w-px bg-[#E2E8F0]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold tracking-tight text-[#071B45] leading-none truncate">
                  Pocket Money
                </p>
                <p className="text-[9px] sm:text-[11px] font-medium text-[#64748B] mt-0.5 leading-none truncate">
                  Refer • Connect • Earn
                </p>
              </div>
            </Link>
          </div>

          {/* Centre: Outline Icon Navigation with Golden Yellow Active Pill */}
          <nav className="hidden lg:flex items-center gap-1">
            {(authed ? AUTH_TOP_NAV : GUEST_TOP_NAV).map(({ to, label, icon: Icon, isHash }) =>
              isHash ? (
                <a
                  key={to}
                  href={to}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[#475569] hover:bg-slate-100 hover:text-[#08243D] transition-all"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </a>
              ) : (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#FFCC00] text-[#08243D] shadow-2xs'
                        : 'text-[#475569] hover:bg-slate-100 hover:text-[#08243D]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              )
            )}
          </nav>

          {/* Right: Guest CTAs or Authenticated Search + Notifications + Profile */}
          {!authed ? (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/login"
                className="rounded-full border border-[#E2E8F0] px-3.5 py-2 text-xs font-bold text-[#08243D] hover:bg-slate-50 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#FFCC00] px-4 py-2 text-xs font-extrabold text-[#08243D] hover:bg-amber-300 transition"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <form
                onSubmit={handleSearch}
                className="hidden xl:flex items-center gap-2 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-1.5 w-60 focus-within:border-[#0756B5] focus-within:bg-white transition"
              >
                <Search className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects, leads..."
                  className="w-full bg-transparent text-xs text-[#101828] placeholder:text-[#94A3B8] focus:outline-none"
                />
                <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-[#64748B]">
                  Ctrl+K
                </span>
              </form>

              <Link
                to="/notifications"
                className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#08243D] hover:bg-slate-100 transition shrink-0"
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
                  className="flex items-center gap-2 rounded-full py-1 pl-1 pr-1.5 sm:pr-2.5 hover:bg-slate-100 transition cursor-pointer"
                >
                  <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[#08243D] text-xs font-bold text-white">
                    {initials}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-[#101828] leading-tight max-w-[120px] truncate">
                      {user?.fullName || 'Partner'}
                    </p>
                    <p className="text-[10px] text-[#64748B] leading-tight">Partner</p>
                  </div>
                  <ChevronDown className={`h-3.5 w-3.5 text-[#64748B] transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl text-[#101828] z-50">
                    <div className="px-3 py-2 border-b border-[#E2E8F0] mb-1">
                      <p className="text-xs font-bold text-[#101828] truncate">{user?.fullName}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{user?.mobile || user?.email}</p>
                    </div>
                    {DROPDOWN_ITEMS.map(({ to, label, icon: Icon }) => (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#101828] hover:bg-[#EFF6FF] hover:text-[#08243D] transition"
                      >
                        <Icon className="h-4 w-4 text-[#64748B]" />
                        {label}
                      </Link>
                    ))}
                    <div className="my-1 border-t border-[#E2E8F0]" />
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="main-scroll flex-1 w-full min-w-0 pb-24 lg:pb-0">
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-6 lg:px-10 py-5 sm:py-6">
          <Outlet />
        </div>
      </main>

      <footer className="hidden lg:block border-t border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-10 py-4">
        <div className="mx-auto max-w-[1600px] flex flex-wrap justify-between gap-2 text-xs text-[#64748B]">
          <span>Forge India Connect — Pocket Money (Refer. Connect. Earn.)</span>
          <span>Rewards credited after Manager verification & backend eligibility checks</span>
        </div>
      </footer>

      <FloatingBottomNavbar />
    </div>
  );
}
