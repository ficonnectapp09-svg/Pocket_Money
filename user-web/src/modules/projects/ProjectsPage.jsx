import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, RefreshCw, Search } from 'lucide-react';
import { userService } from '../../services/userService';
import ProjectCard from '../../components/projects/ProjectCard';
import ReferAndEarnHeading from '../../components/projects/ReferAndEarnHeading';

export default function ProjectsPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-projects'],
    queryFn: () => userService.getProjects({ limit: 100 }),
  });

  const projects = res?.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const sOk =
        statusFilter === 'ALL' ||
        (statusFilter === 'Active' ? p.status === 'Active' : p.status !== 'Active');
      const qOk =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.projectCode?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [projects, search, statusFilter]);

  return (
    <div className="space-y-5 sm:space-y-6 rounded-3xl bg-[#A6A6A6] border border-[#BDBDBD] p-3.5 sm:p-6 shadow-sm">
      {/* Header + Search + Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#071B45]">Projects</h1>
          <p className="text-xs sm:text-sm font-medium text-[#111827] mt-0.5">
            Explore eligible projects, refer customers and earn rewards.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-full border border-[#BDBDBD] bg-[#F5F5F5] pl-10 pr-4 py-2 text-sm text-[#111827] placeholder:text-[#4B5563] focus:border-[#003B8F] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {['ALL', 'Active'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`rounded-full px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  statusFilter === f
                    ? 'bg-[#071B45] text-white'
                    : 'bg-[#F5F5F5] border border-[#BDBDBD] text-[#111827] hover:border-[#071B45]'
                }`}
              >
                {f === 'ALL' ? `All (${projects.length})` : 'Active'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Centred REFER & EARN Heading */}
      <ReferAndEarnHeading title="REFER & EARN" />

      {/* Content Grid / States */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-[160px] sm:h-[245px] rounded-[18px] sm:rounded-[22px] bg-white/80 border border-[#E2E8F0]" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700 space-y-3">
          <p className="font-semibold">Unable to load projects right now.</p>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#071B45] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      ) : !filtered.length ? (
        <div className="rounded-2xl border border-dashed border-[#BDBDBD] bg-[#F5F5F5] p-12 text-center space-y-2">
          <Briefcase className="mx-auto h-9 w-9 text-[#4B5563]" />
          <p className="text-sm font-bold text-[#111827]">No Projects Found</p>
          <p className="text-xs text-[#4B5563]">Try clearing your search or check back soon.</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#071B45] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
          {filtered.map((p, idx) => (
            <ProjectCard key={p._id} project={p} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
