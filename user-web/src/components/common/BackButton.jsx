import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function resolveFallback(pathname) {
  if (/^\/projects\//.test(pathname)) return '/projects';
  if (/^\/my-leads\//.test(pathname)) return '/my-leads';
  if (/^\/leads\/submit/.test(pathname)) return '/projects';
  return '/';
}

export default function BackButton({ fallback }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (pathname === '/' || pathname === '/dashboard') return null;

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallback || resolveFallback(pathname));
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go Back"
      title="Go Back"
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#082B50] hover:bg-[#F5F7FA] active:scale-95 transition cursor-pointer shrink-0"
    >
      <ArrowLeft className="h-4 w-4" />
    </button>
  );
}
