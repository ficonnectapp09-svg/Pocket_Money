import { useQuery } from '@tanstack/react-query';
import { managerService } from '../../services/managerService';
import StatusBadge from '../../components/common/StatusBadge';

export default function ActivityPage() {
  const { data: res, isLoading } = useQuery({
    queryKey: ['manager-activity'],
    queryFn: () => managerService.getActivity(),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading activity...</div>;

  const logs = res?.data || [];
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Verification Activity</h1>
        <p className="text-sm text-slate-500">Detailed audit trail of lead verification actions</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Lead ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Referred By</th>
              <th className="px-4 py-3">Reward</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Remarks</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((log) => (
              <tr key={log._id}>
                <td className="px-4 py-3 font-medium text-slate-900">{log.action}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{log.leadId?.leadId || '—'}</td>
                <td className="px-4 py-3 text-slate-700">
                  <p className="font-medium">{log.leadId?.customer?.fullName || '—'}</p>
                  <p className="text-xs text-slate-500">{log.leadId?.customer?.mobile || ''}</p>
                </td>
                <td className="px-4 py-3 text-slate-700">{log.leadId?.projectId?.name || '—'}</td>
                <td className="px-4 py-3 text-slate-700">
                  <p>{log.leadId?.userId?.fullName || '—'}</p>
                  <p className="text-xs text-slate-500">{log.leadId?.userId?.userId || ''}</p>
                </td>
                <td className="px-4 py-3 font-semibold text-emerald-700 tabular-nums">
                  ₹{log.leadId?.rewardSnapshot?.amount ?? 0}
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-1">
                    <StatusBadge status={log.newStatus} />
                    {log.previousStatus && (
                      <p className="text-[11px] text-slate-500">from {log.previousStatus}</p>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">
                  {log.publicRemarks || '—'}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleString('en-IN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
