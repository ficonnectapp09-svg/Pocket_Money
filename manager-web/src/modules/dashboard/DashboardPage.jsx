import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import StatusBadge from '../../components/common/StatusBadge';

export default function DashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['manager-dashboard'],
    queryFn: managerService.getDashboard,
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading dashboard...</div>;
  if (isError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Failed to load dashboard. <button onClick={refetch} className="underline ml-2">Retry</button>
      </div>
    );
  }

  const stats = [
    { label: 'Total Leads', value: data.totalLeads },
    { label: 'Pending Verification', value: data.newAndPending },
    { label: 'Under Verification', value: data.underVerification },
    { label: 'Info Requested', value: data.infoRequested },
    { label: 'Approved', value: data.approved },
    { label: 'Rejected', value: data.rejected },
    { label: 'Duplicates', value: data.duplicate },
    { label: 'Approval Rate', value: `${data.approvalRate}%` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Verification Dashboard</h1>
          <p className="text-sm text-slate-500">Single common queue metrics across all categories & projects</p>
        </div>
        <Link to="/leads" className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700">
          Open Lead Queue
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500 uppercase">{s.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Recent Verification Activity</h2>
        {data.recentActivity?.length ? (
          <ul className="divide-y divide-slate-100 text-sm">
            {data.recentActivity.map((log) => (
              <li key={log._id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-medium text-slate-900">{log.action}</span>
                  <span className="ml-2 text-slate-500">{log.leadId?.leadId}</span>
                </div>
                <StatusBadge status={log.newStatus} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No recent verification actions yet.</p>
        )}
      </div>
    </div>
  );
}
