import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { userService } from '../../services/userService';

export default function ProjectsPage() {
  const [searchParams] = useSearchParams();
  const categoryId = searchParams.get('categoryId') || undefined;

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-projects', categoryId],
    queryFn: () => userService.getProjects({ categoryId }),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading projects...</div>;
  if (isError) return <div className="p-6 text-rose-700">Failed to load projects. <button onClick={refetch} className="underline">Retry</button></div>;

  const projects = res?.data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Active Projects</h1>
        <p className="text-sm text-slate-500">Select a project to view eligibility and refer a customer</p>
      </div>

      {!projects.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No active projects found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <div key={p._id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">{p.categoryId?.name}</span>
                  {p.effectiveReward && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      Reward: ₹{p.effectiveReward.amount}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-base font-semibold text-slate-900">{p.name}</h2>
                <p className="mt-1 text-xs text-slate-600 line-clamp-3">{p.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                <Link to={`/projects/${p._id}`} className="text-xs font-medium text-slate-600 hover:underline">
                  View Details
                </Link>
                <Link
                  to={`/leads/submit/${p._id}`}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  Refer Customer
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
