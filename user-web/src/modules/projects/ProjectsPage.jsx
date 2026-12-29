import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Briefcase, Coins, Search } from 'lucide-react';
import { userService } from '../../services/userService';
import StatusBadge from '../../components/common/StatusBadge';

export default function ProjectsPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-projects'],
    queryFn: () => userService.getProjects({ limit: 100 }),
  });

  const projects = res?.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.projectCode?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    );
  }, [projects, search]);

  if (isLoading) return <div className="py-12 text-center text-sm text-[#64748B]">Loading projects...</div>;
  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Failed to load projects. <button onClick={refetch} className="underline ml-1">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#101828]">Available Projects</h1>
          <p className="text-sm text-[#64748B]">Explore active referral programs, eligibility, and rewards</p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name or code..."
            className="w-full rounded-full border border-[#E2E8F0] bg-white pl-10 pr-4 py-2.5 text-sm text-[#0F172A] focus:border-[#145A91] focus:outline-none"
          />
        </div>
      </div>

      {!filtered.length ? (
        <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-12 text-center text-sm text-[#64748B]">
          No active projects found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <div
              key={p._id}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between hover:border-[#145A91]/50 hover:shadow-sm transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#145A91]">
                    {p.projectCode}
                  </span>
                  <StatusBadge status={p.status} />
                </div>

                <div className="flex items-start gap-3.5">
                  {p.imageUrl || p.bannerUrl ? (
                    <img
                      src={p.imageUrl || p.bannerUrl}
                      alt={p.name}
                      className="h-16 w-20 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#062B50]">
                      <Briefcase className="h-7 w-7" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold text-[#0F172A]">{p.name}</h2>
                    <p className="mt-1 text-xs text-[#64748B] line-clamp-3">
                      {p.description || p.eligibilityConditions || 'Refer eligible customers for this project.'}
                    </p>
                  </div>
                </div>

                {p.effectiveReward && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#FEF9C3] border border-amber-200/80 px-3 py-2">
                    <Coins className="h-4 w-4 text-amber-600 shrink-0" />
                    <span className="text-xs font-bold text-[#062B50] tabular-nums">
                      Reward: ₹{p.effectiveReward.amount} / Lead
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 flex justify-between items-center">
                <Link to={`/projects/${p._id}`} className="text-xs font-semibold text-[#64748B] hover:text-[#062B50]">
                  View Details
                </Link>
                <Link
                  to={`/leads/submit/${p._id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#062B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#031D36] transition"
                >
                  Refer Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
