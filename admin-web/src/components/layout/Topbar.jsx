import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bell, ChevronDown, LifeBuoy, LogOut, Menu, Search, Settings, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/adminService';
import BackButton from '../common/BackButton';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);

  const { data: notifications = [] } = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: adminService.getNotifications,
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
    <header className="h-[64px] sm:h-[72px] w-full shrink-0 bg-[#061830] border-b border-white/10 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 text-white">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="rounded-xl p-1.5 sm:p-2 text-slate-200 hover:bg-white/10 lg:hidden cursor-pointer shrink-0"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="rounded-xl bg-white/10 text-white shrink-0">
          <BackButton />
        </div>
        <form
          onSubmit={handleSearch}
          className="hidden md:flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 w-80 focus-within:bg-white/15 transition"
        >
          <Search className="h-3.5 w-3.5 text-slate-300 shrink-0" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads, users, projects..."
            className="w-full bg-transparent text-xs text-white placeholder:text-slate-300 focus:outline-none"
          />
          <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
            Ctrl + K
          </span>
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-white/20 transition"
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
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
              {(user?.fullName || 'SA').slice(0, 2).toUpperCase()}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-white leading-tight">{user?.fullName || 'Super Admin'}</p>
              <p className="text-[10px] text-slate-300 leading-tight">Platform Admin</p>
            </div>
            <ChevronDown className={`h-3.5 w-3.5 text-slate-300 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl text-slate-900 z-50">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-bold truncate">{user?.fullName || 'Super Admin'}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
              </div>
              <Link
                to="/settings"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold hover:bg-blue-50 hover:text-[#2563EB]"
              >
                <Settings className="h-4 w-4 text-slate-400" /> Platform Settings
              </Link>
              <Link
                to="/audit-logs"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold hover:bg-blue-50 hover:text-[#2563EB]"
              >
                <ShieldCheck className="h-4 w-4 text-slate-400" /> Audit Logs
              </Link>
              <Link
                to="/support"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold hover:bg-blue-50 hover:text-[#2563EB]"
              >
                <LifeBuoy className="h-4 w-4 text-slate-400" /> Support Tickets
              </Link>
              <div className="my-1 border-t border-slate-100" />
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
