import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, Coins, FileText } from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const authed = Boolean(isAuthenticated && user?.role === 'USER');
  const { data: project, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-project-detail', id],
    queryFn: () => userService.getProjectById(id),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-[#64748B]">Loading project...</div>;
  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Failed to load project. <button onClick={refetch} className="underline ml-1 cursor-pointer">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] mb-1">
            <Link to="/projects" className="hover:text-[#047857]">Projects</Link>
            <span>/</span>
            <span className="text-[#101828] font-semibold">{project.projectCode}</span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#101828]">{project.name}</h1>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 cols */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-5">
          <div className="flex items-start gap-4">
            {project.imageUrl || project.bannerUrl ? (
              <img
                src={project.imageUrl || project.bannerUrl}
                alt={project.name}
                className="h-20 w-24 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#062B50]">
                <Briefcase className="h-7 w-7" />
              </div>
            )}
            <div>
              <span className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#145A91]">
                {project.projectCode}
              </span>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                {project.description || 'Refer eligible customers for this project.'}
              </p>
            </div>
          </div>

          {project.eligibilityConditions && (
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-sm">
              <p className="flex items-center gap-2 font-bold text-[#101828]">
                <CheckCircle2 className="h-4 w-4 text-[#047857]" /> Eligibility Criteria
              </p>
              <p className="mt-1.5 text-[#64748B]">{project.eligibilityConditions}</p>
            </div>
          )}

          {project.termsAndConditions && (
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-sm">
              <p className="flex items-center gap-2 font-bold text-[#101828]">
                <FileText className="h-4 w-4 text-[#64748B]" /> Terms &amp; Conditions
              </p>
              <p className="mt-1.5 text-[#64748B]">{project.termsAndConditions}</p>
            </div>
          )}
        </div>

        {/* Right 4 cols */}
        <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#062B50] to-[#031D36] p-6 text-white space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Reward Per Lead</span>
            <Coins className="h-5 w-5 text-[#FFC900]" />
          </div>
          <p className="text-3xl font-extrabold text-[#FFC900] tabular-nums">
            {project.effectiveReward ? `₹${project.effectiveReward.amount}` : 'Configured on Review'}
          </p>
          <p className="text-xs text-slate-200 leading-relaxed">
            Rewards are credited to your wallet immediately after Manager verification and approval.
          </p>
          <Link
            to={
              authed
                ? `/leads/submit/${project._id}`
                : `/login?redirect=${encodeURIComponent(`/leads/submit/${project._id}`)}`
            }
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FFCC00] px-5 py-3 text-sm font-extrabold text-[#08243D] hover:bg-amber-300 transition"
          >
            Refer Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
