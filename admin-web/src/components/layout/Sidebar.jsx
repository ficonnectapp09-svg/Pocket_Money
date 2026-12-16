import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderTree,
  Layers,
  Briefcase,
  Award,
  UserCheck,
  Users,
  ClipboardList,
  Wallet,
  Banknote,
  Handshake,
  BarChart3,
  Bell,
  LifeBuoy,
  ShieldCheck,
  Settings,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/categories', label: 'Categories', icon: FolderTree },
  { to: '/projects', label: 'Projects', icon: Briefcase },
  { to: '/rewards', label: 'Rewards', icon: Award },
  { to: '/manager', label: 'Manager (Single)', icon: UserCheck },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/leads', label: 'Leads', icon: ClipboardList },
  { to: '/wallet', label: 'Wallets & Ledger', icon: Wallet },
  { to: '/withdrawals', label: 'Withdrawals', icon: Banknote },
  { to: '/partners', label: 'Partners', icon: Handshake },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/support', label: 'Support', icon: LifeBuoy },
  { to: '/audit-logs', label: 'Audit Logs', icon: ShieldCheck },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-[#082B50]/60 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 h-[100dvh] w-64 shrink-0 bg-[#082B50] text-white flex flex-col overflow-hidden transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-white/10">
          <img src="/logo.svg" alt="Forge India Connect" className="h-9 w-auto object-contain" />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="shrink-0 px-6 pt-5 pb-3">
          <span className="inline-flex items-center rounded-md bg-[#145A91]/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#FFC900]">
            Super Admin Console
          </span>
        </div>

        <nav className="sidebar-scroll flex-1 min-h-0 px-4 py-2 space-y-1.5 overflow-y-auto overflow-x-hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FFC900] text-[#082B50] font-semibold shadow-xs'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0 px-6 py-4 border-t border-white/10 text-[11px] text-slate-300">
          Pocket Money • Refer. Connect. Earn.
        </div>
      </aside>
    </>
  );
}
