import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, CopyX } from 'lucide-react';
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

  const kpis = [
    { label: 'Total Leads', value: data.totalLeads ?? 0, icon: ClipboardList, bg: 'bg-blue-50 text-blue-600', to: '/leads' },
    { label: 'Pending Review', value: data.newAndPending ?? 0, icon: Clock, bg: 'bg-amber-50 text-amber-600', to: '/leads?status=Pending' },
    { label: 'Approved', value: data.approved ?? 0, icon: CheckCircle2, bg: 'bg-emerald-50 text-emerald-600', to: '/leads?status=Approved' },
    { label: 'Duplicate', value: data.duplicate ?? 0, icon: CopyX, bg: 'bg-rose-50 text-rose-600', to: '/leads?status=Duplicate' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Manage and review leads efficiently across all active projects</p>
        </div>
        <div className="flex gap-2">
          <Link to="/bank-verification" className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-xs font-semibold text-[#9A3412] hover:bg-orange-50">
            Bank Verify
          </Link>
          <Link to="/leads" className="rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9A3412]">
            Open Lead Queue
          </Link>
        </div>
      </div>

      {/* 4 Primary Operations Pro KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, bg, to }) => (
          <Link
            key={label}
            to={to}
            className="rounded-2xl border border-orange-100 bg-white p-5 shadow-2xs hover:border-orange-300 transition flex items-center gap-3.5"
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Project-wise Lead Statistics */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Lead by Project</h2>
        {data.leadsByProject?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFF8F2] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">Project</th>
                  <th className="px-3 py-2.5">Total</th>
                  <th className="px-3 py-2.5">Pending</th>
                  <th className="px-3 py-2.5">Approved</th>
                  <th className="px-3 py-2.5">Rejected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {data.leadsByProject.map((proj) => (
                  <tr key={proj._id || proj.projectName} className="hover:bg-orange-50/40">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{proj.projectName}</td>
                    <td className="px-3 py-2.5 tabular-nums">{proj.total}</td>
                    <td className="px-3 py-2.5 tabular-nums text-amber-700">{proj.pending}</td>
                    <td className="px-3 py-2.5 tabular-nums text-emerald-700">{proj.approved}</td>
                    <td className="px-3 py-2.5 tabular-nums text-rose-700">{proj.rejected}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No project lead statistics yet.</p>
        )}
      </div>

      {/* Recently Added Leads / Activity */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-900">Recently Added Leads &amp; Activity</h2>
          <Link to="/activity" className="text-xs font-semibold text-[#EA580C] hover:underline">View All</Link>
        </div>
        {data.recentActivity?.length ? (
          <ul className="divide-y divide-orange-50 text-sm">
            {data.recentActivity.map((log) => (
              <li key={log._id} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <span className="font-semibold text-slate-900">{log.action}</span>
                  <span className="ml-2 font-mono text-xs font-semibold text-[#EA580C]">{log.leadId?.leadId}</span>
                  {log.leadId?.customer?.fullName && (
                    <span className="ml-2 text-xs text-slate-500">
                      • {log.leadId.customer.fullName} ({log.leadId?.projectId?.name || 'Project'})
                    </span>
                  )}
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
