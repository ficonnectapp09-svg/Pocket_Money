import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BackButton from '../common/BackButton';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 shrink-0 border-b border-slate-200 bg-white px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#15263B] hover:bg-slate-100 lg:hidden cursor-pointer"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <BackButton />
        <div className="hidden sm:block">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#145A91]">
            Forge India Connect
          </span>
          <span className="mx-2 text-slate-300">|</span>
          <span className="text-xs text-[#64748B]">Enterprise Fintech Control Centre</span>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-[#15263B]">{user?.fullName || 'Super Admin'}</p>
          <p className="text-xs text-[#64748B]">{user?.email}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#082B50] text-xs font-bold text-[#FFC900]">
          {(user?.fullName || 'SA').slice(0, 2).toUpperCase()}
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
  );
}
