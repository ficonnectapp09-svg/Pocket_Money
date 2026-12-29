import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  ClipboardList,
  Briefcase,
  Banknote,
  ArrowUpRight,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import KpiCard from '../../components/common/KpiCard';
import SimpleBarChart from '../../components/charts/SimpleBarChart';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminService.getDashboard,
  });

  if (isLoading) return <Loader label="Loading enterprise dashboard..." />;
  if (isError) {
    return (
      <ErrorState
        message={error?.response?.data?.message || 'Unable to load dashboard'}
        onRetry={refetch}
      />
    );
  }

  const totalLeads = data?.leads?.total ?? 0;
  const approved = data?.leads?.approved ?? 0;
  const pending = data?.leads?.pending ?? 0;
  const rejected = data?.leads?.rejected ?? 0;
  const duplicate = data?.leads?.duplicate ?? 0;

  const donutSegments = [
    { label: 'Approved', value: approved, color: '#10B981' },
    { label: 'Pending', value: pending, color: '#F59E0B' },
    { label: 'Rejected', value: rejected, color: '#EF4444' },
    { label: 'Duplicate', value: duplicate, color: '#6366F1' },
  ];

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Platform performance overview & financial control</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/projects"
            className="rounded-xl bg-[#061830] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D2B52]"
          >
            Manage Projects
          </Link>
          <Link
            to="/withdrawals"
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Process Withdrawals
          </Link>
        </div>
      </div>

      {/* 4 Primary KPI Cards matching Reference */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          to="/leads"
          label="Total Leads"
          value={totalLeads.toLocaleString('en-IN')}
          subtitle={`${pending} pending review`}
          icon={ClipboardList}
          accent="blue"
        />
        <KpiCard
          to="/users"
          label="Total Users"
          value={(data?.users?.total ?? 0).toLocaleString('en-IN')}
          subtitle={`${data?.users?.active ?? 0} active partners`}
          icon={Users}
          accent="purple"
        />
        <KpiCard
          to="/projects"
          label="Active Projects"
          value={data?.projects?.active ?? 0}
          subtitle={`Total credited: ₹${Number(data?.wallets?.totalEarned ?? 0).toLocaleString('en-IN')}`}
          icon={Briefcase}
          accent="emerald"
        />
        <KpiCard
          to="/withdrawals?status=Pending"
          label="Pending Withdrawals"
          value={`₹${Number(data?.withdrawals?.pendingAmount ?? 0).toLocaleString('en-IN')}`}
          subtitle={`${data?.withdrawals?.pending ?? 0} pending • ₹${Number(data?.withdrawals?.paidAmount ?? 0).toLocaleString('en-IN')} paid`}
          icon={Banknote}
          accent="amber"
        />
      </div>

      {/* Leads Overview + Lead Status Donut */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SimpleBarChart
            title="Leads Overview"
            subtitle="Submitted vs Approved leads over time"
            data={data?.charts?.monthlyLeads || []}
            labelKey="_id"
            valueKey="submitted"
            secondaryKey="approved"
          />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Lead Status</h3>
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative h-32 w-32 shrink-0 flex items-center justify-center">
              <svg width="128" height="128" viewBox="0 0 112 112">
                <circle cx="56" cy="56" r={radius} stroke="#E2E8F0" strokeWidth="14" fill="none" />
                {totalLeads > 0 &&
                  donutSegments.map((seg, idx) => {
                    const dash = (seg.value / totalLeads) * circumference;
                    const cur = offset;
                    offset += dash;
                    return (
                      <circle
                        key={idx}
                        cx="56"
                        cy="56"
                        r={radius}
                        stroke={seg.color}
                        strokeWidth="14"
                        strokeDasharray={`${dash} ${circumference}`}
                        strokeDashoffset={-cur}
                        transform="rotate(-90 56 56)"
                        fill="none"
                      />
                    );
                  })}
              </svg>
              <div className="absolute text-center">
                <p className="text-lg font-bold text-slate-900">{totalLeads}</p>
                <p className="text-[10px] font-medium text-slate-500">Total</p>
              </div>
            </div>
            <div className="flex-1 w-full space-y-2">
              {donutSegments.map((s) => {
                const pct = totalLeads > 0 ? ((s.value / totalLeads) * 100).toFixed(1) : '0.0';
                return (
                  <div key={s.label} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-600 font-medium">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.label}
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {s.value} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Single Common Manager Strip */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#061830] text-blue-400">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Single Common Manager</h2>
            <p className="text-xs text-slate-500">
              {data?.manager
                ? `${data.manager.fullName} (${data.manager.email}) — Verifies all projects`
                : 'No common Manager created yet'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={data?.manager ? data.manager.status : 'Not Created'} />
          <Link to="/manager" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline">
            Manage <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Recent Leads & Recent Withdrawals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Recent Leads</h3>
            <Link to="/leads" className="text-xs font-semibold text-[#2563EB] hover:underline">View All</Link>
          </div>
          {data?.recentLeads?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Lead ID</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Project</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentLeads.slice(0, 5).map((l) => (
                    <tr key={l._id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-mono font-semibold text-[#2563EB]">
                        <Link to={`/leads?search=${encodeURIComponent(l.leadId || '')}`}>{l.leadId}</Link>
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-slate-900">{l.customer?.fullName}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{l.projectId?.name || 'Project'}</td>
                      <td className="py-2.5 text-right"><StatusBadge status={l.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center">No leads submitted yet.</p>
          )}
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Recent Withdrawals</h3>
            <Link to="/withdrawals" className="text-xs font-semibold text-[#2563EB] hover:underline">View All</Link>
          </div>
          {data?.recentWithdrawals?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Request ID</th>
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentWithdrawals.slice(0, 5).map((w) => (
                    <tr key={w._id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-mono font-semibold text-slate-700">{w.withdrawalId}</td>
                      <td className="py-2.5 pr-3 font-medium text-slate-900">{w.userId?.fullName}</td>
                      <td className="py-2.5 pr-3 font-bold text-slate-900 tabular-nums">₹{w.amount}</td>
                      <td className="py-2.5 text-right"><StatusBadge status={w.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center">No withdrawal requests yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
