import { Briefcase, ClipboardList, Home, Plus, User } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function FloatingBottomNavbar() {
  const { isAuthenticated, user } = useAuth();
  const authed = Boolean(isAuthenticated && user?.role === 'USER');
  const location = useLocation();
  const navigate = useNavigate();

  // Hide floating bar on full-screen lead submission form
  if (location.pathname.startsWith('/leads/submit')) {
    return null;
  }

  const isHome = location.pathname === '/';
  const isProjects = location.pathname.startsWith('/projects');
  const isLeads = location.pathname.startsWith('/my-leads');
  const isProfile =
    location.pathname.startsWith('/profile') ||
    location.pathname.startsWith('/wallet') ||
    location.pathname.startsWith('/withdrawals') ||
    location.pathname.startsWith('/bank-details');

  const handleAddLead = () => {
    if (!authed) {
      navigate(`/login?redirect=${encodeURIComponent('/leads/submit')}`);
      return;
    }
    navigate('/leads/submit');
  };

  const tabClass = (active) =>
    `flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 transition-colors ${
      active ? 'text-[#071B45]' : 'text-[#64748B]'
    }`;

  const iconWrapClass = (active) =>
    `flex items-center justify-center rounded-xl px-2.5 py-1 transition-colors ${
      active ? 'bg-[#FFF4CD] text-[#003B8F]' : 'text-[#64748B]'
    }`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden pointer-events-none px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Mobile bottom navigation"
        className="pointer-events-auto mx-auto flex h-[66px] max-w-md items-center justify-between rounded-[34px] border border-[#E2E8F0] bg-white px-2 shadow-[0_8px_28px_rgba(7,27,69,0.14)]"
      >
        <Link to="/" className={tabClass(isHome)}>
          <span className={iconWrapClass(isHome)}>
            <Home className="h-5 w-5" />
          </span>
          <span className={`text-[10px] ${isHome ? 'font-extrabold' : 'font-medium'}`}>Home</span>
        </Link>

        <Link to="/projects" className={tabClass(isProjects)}>
          <span className={iconWrapClass(isProjects)}>
            <Briefcase className="h-5 w-5" />
          </span>
          <span className={`text-[10px] ${isProjects ? 'font-extrabold' : 'font-medium'}`}>Projects</span>
        </Link>

        {/* Central Circular Add Lead Action Button */}
        <div className="flex flex-1 justify-center">
          <button
            type="button"
            onClick={handleAddLead}
            aria-label="Add Lead"
            className="-mt-7 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#FFCC00] text-[#071B45] shadow-[0_6px_18px_rgba(7,27,69,0.22)] active:scale-95 transition-transform cursor-pointer"
          >
            <Plus className="h-8 w-8 stroke-[2.7]" />
          </button>
        </div>

        <Link
          to={authed ? '/my-leads' : `/login?redirect=${encodeURIComponent('/my-leads')}`}
          className={tabClass(isLeads)}
        >
          <span className={iconWrapClass(isLeads)}>
            <ClipboardList className="h-5 w-5" />
          </span>
          <span className={`text-[10px] ${isLeads ? 'font-extrabold' : 'font-medium'}`}>My Leads</span>
        </Link>

        <Link
          to={authed ? '/profile' : '/login'}
          className={tabClass(isProfile)}
        >
          <span className={iconWrapClass(isProfile)}>
            <User className="h-5 w-5" />
          </span>
          <span className={`text-[10px] ${isProfile ? 'font-extrabold' : 'font-medium'}`}>
            {authed ? 'Profile' : 'Sign In'}
          </span>
        </Link>
      </nav>
    </div>
  );
}
