import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  ClipboardList,
  CheckCircle2,
  Clock,
  Award,
  Wallet,
  Banknote,
  ArrowUpRight,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader';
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Overview"
        subtitle="Live operational, lead verification, and financial intelligence"
        breadcrumb={['Dashboard']}
        actions={
          <>
            <Link
              to="/projects"
              className="rounded-lg bg-[#082B50] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#145A91]"
            >
              Manage Projects
            </Link>
            <Link
              to="/withdrawals"
              className="rounded-lg bg-[#FFC900] px-3.5 py-2 text-xs font-semibold text-[#082B50] hover:bg-[#eab800]"
            >
              Process Withdrawals
            </Link>
          </>
        }
      />

      {/* Primary KPI Grid (Clickable) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard to="/users" label="Total Users" value={data?.users?.total ?? 0} subtitle={`${data?.users?.active ?? 0} active • ${data?.users?.inactive ?? 0} inactive`} icon={Users} accent="navy" />
        <KpiCard to="/leads" label="Total Leads" value={data?.leads?.total ?? 0} subtitle={`${data?.leads?.pending ?? 0} pending queue`} icon={ClipboardList} accent="blue" />
        <KpiCard to="/leads?status=Approved" label="Approved Leads" value={data?.leads?.approved ?? 0} subtitle={`${data?.leads?.rejected ?? 0} rejected • ${data?.leads?.duplicate ?? 0} duplicate`} icon={CheckCircle2} accent="emerald" />
        <KpiCard to="/wallet" label="Total Rewards Credited" value={`₹${data?.wallets?.totalEarned ?? 0}`} subtitle="Across all user wallets" icon={Award} accent="yellow" />
        <KpiCard to="/wallet" label="Available Wallet Balance" value={`₹${data?.wallets?.availableBalance ?? 0}`} subtitle={`₹${data?.wallets?.reservedWithdrawal ?? 0} reserved`} icon={Wallet} accent="navy" />
        <KpiCard to="/withdrawals?status=Pending" label="Pending Withdrawals" value={`${data?.withdrawals?.pending ?? 0} Pending`} subtitle={`₹${data?.withdrawals?.paidAmount ?? 0} paid (${data?.withdrawals?.paidCount ?? 0} payouts)`} icon={Banknote} accent="amber" />
      </div>

      {/* Single Common Manager Banner */}
      <div className="rounded-xl border border-[#145A91]/20 bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#082B50] text-[#FFC900]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#15263B]">Single Common Manager</h2>
            <p className="text-xs text-[#64748B]">
              {data?.manager
                ? `${data.manager.fullName} (${data.manager.email}) — Verifies all categories & projects`
                : 'No common Manager created yet'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={data?.manager ? data.manager.status : 'Not Created'} />
          <Link to="/manager" className="inline-flex items-center gap-1 text-xs font-semibold text-[#145A91] hover:underline">
            Manage <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SimpleBarChart
          title="Monthly Lead Performance"
          subtitle="Submitted (Navy) vs Approved (Forge Yellow)"
          data={data?.charts?.monthlyLeads || []}
          labelKey="_id"
          valueKey="submitted"
          secondaryKey="approved"
        />
        <SimpleBarChart
          title="Leads by Category"
          subtitle="Distribution across active business categories"
          data={data?.charts?.leadsByCategory || []}
          labelKey="name"
          valueKey="count"
        />
      </div>

      {/* Operational Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#15263B]">Recent Leads</h3>
            <Link to="/leads" className="text-xs font-medium text-[#145A91] hover:underline">View all</Link>
          </div>
          {data?.recentLeads?.length ? (
            <ul className="divide-y divide-slate-100 text-xs">
              {data.recentLeads.map((l) => (
                <li key={l._id}>
                  <Link
                    to={`/leads?search=${encodeURIComponent(l.leadId || '')}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg transition"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold text-[#145A91]">{l.leadId}</p>
                      <p className="font-semibold text-[#15263B] truncate">
                        {l.customer?.fullName} • {l.projectId?.name || 'Project'}
                      </p>
                      <p className="text-[#64748B] truncate">
                        Referred By: {l.userId?.fullName || '—'} • {l.categoryId?.name || 'Category'} •{' '}
                        {new Date(l.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <StatusBadge status={l.status} />
                      <p className="font-semibold text-emerald-700 tabular-nums">
                        ₹{l.rewardSnapshot?.amount ?? 0} {l.rewardCredited ? '• Credited' : ''}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#64748B] py-6 text-center">No leads submitted yet.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#15263B]">Recent Withdrawals</h3>
            <Link to="/withdrawals" className="text-xs font-medium text-[#145A91] hover:underline">View all</Link>
          </div>
          {data?.recentWithdrawals?.length ? (
            <ul className="divide-y divide-slate-100 text-xs">
              {data.recentWithdrawals.map((w) => (
                <li key={w._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#15263B] tabular-nums">₹{w.amount}</p>
                    <p className="text-[#64748B]">{w.userId?.fullName}</p>
                  </div>
                  <StatusBadge status={w.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#64748B] py-4">No withdrawal requests yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
