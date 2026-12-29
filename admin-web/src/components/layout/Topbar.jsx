import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BackButton from '../common/BackButton';

export default function Topbar({ onMenuClick }) {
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
    <header className="h-16 shrink-0 bg-[#061830] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4 text-white">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10 lg:hidden cursor-pointer"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="rounded-lg bg-white/10 text-white">
          <BackButton />
        </div>
        <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 w-72">
          <Search className="h-4 w-4 text-slate-300 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search anything..."
            className="w-full bg-transparent text-xs text-white placeholder:text-slate-300 focus:outline-none"
          />
        </form>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          to="/notifications"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-slate-200 hover:bg-white/20"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </Link>
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-white">{user?.fullName || 'Super Admin'}</p>
          <p className="text-[11px] text-slate-300">Platform Admin</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
          {(user?.fullName || 'SA').slice(0, 2).toUpperCase()}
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
