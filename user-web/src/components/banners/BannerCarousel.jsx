import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';

export default function BannerCarousel() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const audience = isAuthenticated ? 'AUTHENTICATED' : 'GUEST';
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ['user-banners', audience],
    queryFn: () => userService.getBanners(audience),
    staleTime: 30_000,
  });

  const safeBanners = useMemo(() => (Array.isArray(banners) ? banners : []), [banners]);

  useEffect(() => {
    setActiveIdx(0);
  }, [safeBanners.length]);

  useEffect(() => {
    if (safeBanners.length <= 1 || paused) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % safeBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [safeBanners.length, paused]);

  if (isLoading) {
    return <div className="h-48 sm:h-64 lg:h-72 w-full rounded-2xl bg-slate-200/70 animate-pulse" />;
  }

  if (!safeBanners.length) {
    return (
      <section className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-gradient-to-r from-[#071B45] via-[#003B8F] to-[#0756B5] p-6 sm:p-10 text-white shadow-sm">
        <div className="max-w-xl space-y-1.5">
          <span className="inline-block rounded-full bg-[#FFCC00] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#071B45]">
            Sponsored &amp; Featured
          </span>
          <h2 className="text-lg sm:text-2xl font-extrabold">
            Advertisement &amp; Campaign Highlights
          </h2>
          <p className="text-xs sm:text-sm text-slate-200">
            Active promotions and featured referral campaigns published by Admin will appear here.
          </p>
        </div>
      </section>
    );
  }

  const current = safeBanners[activeIdx % safeBanners.length];

  const handleAction = (banner) => {
    if (!banner) return;
    if (banner.actionType === 'PROJECT' && banner.projectId) {
      const pid = banner.projectId?._id || banner.projectId;
      navigate(`/projects/${pid}`);
      return;
    }
    if (
      banner.actionType === 'INTERNAL_ROUTE' &&
      banner.targetUrl?.startsWith('/') &&
      !banner.targetUrl.startsWith('//')
    ) {
      navigate(banner.targetUrl);
      return;
    }
    if (banner.actionType === 'EXTERNAL_URL' && /^https?:\/\//i.test(banner.targetUrl || '')) {
      window.open(banner.targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section
      className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#08243D] shadow-sm"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="relative h-48 sm:h-64 lg:h-72 w-full">
        <picture>
          {current.mobileImageUrl && (
            <source media="(max-width: 639px)" srcSet={current.mobileImageUrl} />
          )}
          <img
            src={current.desktopImageUrl}
            alt={current.title}
            className="h-full w-full object-cover opacity-85 transition-opacity duration-500"
          />
        </picture>

        <div className="absolute inset-0 bg-gradient-to-r from-[#08243D]/90 via-[#08243D]/55 to-transparent flex flex-col justify-end p-5 sm:p-8 lg:p-10">
          <div className="max-w-xl space-y-2">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight">
              {current.title}
            </h2>
            {current.description && (
              <p className="text-xs sm:text-sm text-slate-200 line-clamp-2">{current.description}</p>
            )}
            {current.actionType !== 'NONE' && (
              <button
                type="button"
                onClick={() => handleAction(current)}
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#FFCC00] px-4 py-2 text-xs sm:text-sm font-extrabold text-[#08243D] hover:bg-amber-300 transition cursor-pointer"
              >
                {current.actionLabel || 'Explore Now'}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {safeBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIdx((prev) => (prev - 1 + safeBanners.length) % safeBanners.length)
              }
              aria-label="Previous banner"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs hover:bg-white/35 transition cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev + 1) % safeBanners.length)}
              aria-label="Next banner"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs hover:bg-white/35 transition cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {safeBanners.length > 1 && (
        <div className="absolute bottom-3 right-4 flex items-center gap-1.5">
          {safeBanners.map((b, idx) => (
            <button
              key={b._id || idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIdx ? 'w-6 bg-[#FFCC00]' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
