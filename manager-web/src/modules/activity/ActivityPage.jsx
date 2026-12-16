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
      <h1 className="text-xl font-bold text-slate-900">Verification Activity</h1>
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">New Status</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((log) => (
              <tr key={log._id}>
                <td className="px-4 py-3 font-medium text-slate-900">{log.action}</td>
                <td className="px-4 py-3 text-slate-600">{log.leadId?.leadId || '—'}</td>
                <td className="px-4 py-3"><StatusBadge status={log.newStatus} /></td>
                <td className="px-4 py-3 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
