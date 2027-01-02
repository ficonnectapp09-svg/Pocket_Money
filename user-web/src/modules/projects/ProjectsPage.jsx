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

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-projects'],
    queryFn: () => userService.getProjects({ limit: 100 }),
  });

  const projects = res?.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const activeOnly = projects.filter((p) => p.status === 'Active');
    if (!q) return activeOnly;
    return activeOnly.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.projectCode?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    );
  }, [projects, search]);

  return (
    <div className="space-y-6">
      {/* Clean Soft-White Header Bar */}
      <div className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-bold text-[#0F172A]">Projects</h1>
          <p className="text-sm text-[#374151] mt-1">
            Explore eligible projects, refer customers and earn verified rewards.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="h-4 w-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-full border border-[#D1D5DB] bg-[#FFFFFF] pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#4B5563] focus:border-[#08243D] focus:outline-none"
          />
        </div>
      </div>

      {/* Centred REFER & EARN Heading */}
      <ReferAndEarnHeading title="REFER & EARN" />

      {/* Responsive Project Grid (Directly on #A6A6A6 main background) */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-[168px] sm:h-[245px] rounded-[18px] sm:rounded-[22px] bg-[#F8F9FA]/80 border border-[#D1D5DB]" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-300 bg-[#F8F9FA] p-8 text-center text-sm text-[#B91C1C] space-y-3">
          <p className="font-semibold">Unable to load projects right now.</p>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#08243D] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      ) : !filtered.length ? (
        <div className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-12 text-center space-y-2 shadow-xs">
          <Briefcase className="mx-auto h-9 w-9 text-[#4B5563]" />
          <p className="text-base font-semibold text-[#0F172A]">No Projects Available</p>
          <p className="text-sm text-[#374151]">Try clearing your search or refresh to check new projects.</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#08243D] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
          {filtered.map((p) => (
            <ProjectCard key={p._id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
