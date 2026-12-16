import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { userService } from '../../services/userService';
import StatusBadge from '../../components/common/StatusBadge';

export default function MyLeadsPage() {
  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-leads'],
    queryFn: () => userService.getMyLeads(),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading your leads...</div>;
  if (isError) return <div className="p-6 text-rose-700">Failed to load leads. <button onClick={refetch} className="underline">Retry</button></div>;

  const leads = res?.data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">My Leads</h1>
        <p className="text-sm text-slate-500">Track verification status and reward credits for your referrals</p>
      </div>

      {!leads.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          You have not submitted any leads yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Lead ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Reward</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((l) => (
                <tr key={l._id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{l.leadId}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{l.customer?.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{l.projectId?.name}</td>
                  <td className="px-4 py-3 text-emerald-700 font-medium">
                    {l.rewardSnapshot ? `₹${l.rewardSnapshot.amount}` : '—'}
                    {l.rewardCredited ? ' (Credited)' : ''}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/my-leads/${l._id}`} className="text-xs font-medium text-emerald-600 hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
