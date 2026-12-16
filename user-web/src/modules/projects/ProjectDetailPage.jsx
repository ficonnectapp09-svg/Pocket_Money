import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { userService } from '../../services/userService';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { data: project, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-project-detail', id],
    queryFn: () => userService.getProjectById(id),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading project...</div>;
  if (isError) return <div className="p-6 text-rose-700">Failed to load project. <button onClick={refetch} className="underline">Retry</button></div>;

  return (
    <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">{project.categoryId?.name}</p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{project.name}</h1>
        </div>
        {project.effectiveReward && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-right">
            <p className="text-[11px] uppercase text-emerald-700 font-medium">Reward</p>
            <p className="text-xl font-bold text-emerald-700">₹{project.effectiveReward.amount}</p>
          </div>
        )}
      </div>

      <p className="text-sm text-slate-700">{project.description}</p>

      {project.eligibilityConditions && (
        <div className="rounded-lg bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-900">Eligibility Criteria</p>
          <p className="mt-1 text-slate-600">{project.eligibilityConditions}</p>
        </div>
      )}

      {project.termsAndConditions && (
        <div className="rounded-lg bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-900">Terms & Conditions</p>
          <p className="mt-1 text-slate-600">{project.termsAndConditions}</p>
        </div>
      )}

      <div className="pt-2">
        <Link
          to={`/leads/submit/${project._id}`}
          className="inline-flex rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Submit Customer Lead
        </Link>
      </div>
    </div>
  );
}
