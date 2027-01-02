import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function resolveBackMeta(pathname) {
  if (/^\/projects\//.test(pathname)) return { label: 'Back to Projects', to: '/projects' };
  if (/^\/my-leads\//.test(pathname)) return { label: 'Back to My Leads', to: '/my-leads' };
  if (/^\/leads\/submit/.test(pathname)) return { label: 'Back to Projects', to: '/projects' };
  if (/^\/my-teams/.test(pathname)) return { label: 'Back to Dashboard', to: '/' };
  if (/^\/wallet/.test(pathname)) return { label: 'Back to Dashboard', to: '/' };
  if (/^\/withdrawals/.test(pathname)) return { label: 'Back to Wallet', to: '/wallet' };
  return { label: 'Back to Dashboard', to: '/' };
}

export default function BackButton({ label, fallback }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (pathname === '/' || pathname === '/dashboard') return null;

  const meta = resolveBackMeta(pathname);
  const text = label || meta.label;
  const target = fallback || meta.to;

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(target);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F6] border border-[#D1D5DB] px-3 py-1.5 text-xs font-bold text-[#08243D] hover:bg-[#FFFFFF] active:scale-95 transition cursor-pointer"
    >
      <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
      <span>{text}</span>
    </button>
  );
}
