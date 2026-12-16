import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
  ClipboardList,
  Briefcase,
  Send,
  Banknote,
  Landmark,
  LifeBuoy,
  FolderOpen,
} from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import DonutChart from '../../components/charts/DonutChart';

const QUICK_ACTIONS = [
  { label: 'Projects', to: '/projects', icon: Briefcase },
  { label: 'Submit Lead', to: '/leads/submit', icon: Send },
  { label: 'My Leads', to: '/my-leads', icon: ClipboardList },
  { label: 'Wallet', to: '/wallet', icon: Wallet },
  { label: 'Withdraw', to: '/withdrawals', icon: Banknote },
  { label: 'Bank / UPI', to: '/bank-details', icon: Landmark },
  { label: 'Support', to: '/support', icon: LifeBuoy },
  { label: 'Categories', to: '/categories', icon: FolderOpen },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState('ALL');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-dashboard'],
    queryFn: userService.getDashboard,
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-[#64748B]">Loading dashboard...</div>;
  if (isError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Failed to load dashboard. <button onClick={refetch} className="underline ml-2">Retry</button>
      </div>
    );
  }

  const wallet = data.wallet || {};
  const leads = data.leads || {};

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#15263B]">
            Welcome Back, {user?.fullName || 'Partner'}
          </h1>
          <p className="text-sm text-[#64748B]">
            Refer genuine customers, track verification, and withdraw rewards
            {data.referralCode ? ` • Referral ID: ${data.referralCode}` : ''}
          </p>
        </div>
        <Link
          to="/leads/submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFC900] px-4 py-2 text-sm font-semibold text-[#082B50] hover:bg-[#eab800]"
        >
          Refer a Customer <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Deep Navy Available Balance Hero Card */}
      <div className="rounded-2xl bg-[#082B50] p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FFC900]">
            <Wallet className="h-4 w-4" />
            Available Wallet Balance
          </div>
          <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums">
            ₹{wallet.availableBalance ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-300 tabular-nums">
            Total Earned: ₹{wallet.totalEarned ?? 0} • Pending: ₹{wallet.pendingRewards ?? 0} • Withdrawn: ₹{wallet.totalWithdrawn ?? 0}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/withdrawals"
            className="rounded-lg bg-[#FFC900] px-5 py-2.5 text-sm font-semibold text-[#082B50] hover:bg-[#eab800]"
          >
            Withdraw
          </Link>
          <Link
            to="/wallet"
            className="rounded-lg border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/20"
          >
            View Wallet
          </Link>
        </div>
      </div>

      {/* Soft Mint Quick Actions Grid */}
      <div className="rounded-2xl bg-[#EAF5F2] p-5">
        <h2 className="text-sm font-semibold text-[#15263B] mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {QUICK_ACTIONS.map(({ label, to, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white p-3.5 text-center hover:border-[#145A91] transition-colors"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F7FA] text-[#082B50]">
                <Icon className="h-4 w-4" />
              </div>
              <span className="text-xs font-semibold text-[#15263B]">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* 4 Lead Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B] uppercase">
            Total Leads <ClipboardList className="h-4 w-4 text-[#082B50]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#15263B] tabular-nums">{leads.total ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B] uppercase">
            Approved <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">{leads.approved ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B] uppercase">
            Pending <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-700 tabular-nums">{leads.pending ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B] uppercase">
            Rejected <XCircle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-700 tabular-nums">{leads.rejected ?? 0}</p>
        </div>
      </div>

      {/* Earnings Breakdown + Recent Activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex justify-end">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-[#15263B]"
            >
              <option value="ALL">All Time</option>
              <option value="30D">Last 30 Days</option>
            </select>
          </div>
          <DonutChart
            title="Earnings Breakdown"
            subtitle="Available, Pending, and Withdrawn rewards (INR)"
            segments={[
              { label: 'Available', value: wallet.availableBalance ?? 0, display: `₹${wallet.availableBalance ?? 0}`, color: '#082B50' },
              { label: 'Pending', value: wallet.pendingRewards ?? 0, display: `₹${wallet.pendingRewards ?? 0}`, color: '#FFC900' },
              { label: 'Withdrawn', value: wallet.totalWithdrawn ?? 0, display: `₹${wallet.totalWithdrawn ?? 0}`, color: '#059669' },
            ]}
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#15263B]">Recent Activity Timeline</h2>
            <Link to="/my-leads" className="text-xs font-medium text-[#145A91] hover:underline">View all</Link>
          </div>
          {data.recentLeads?.length ? (
            <ul className="space-y-3 text-sm">
              {data.recentLeads.map((l) => (
                <li key={l._id} className="flex items-center justify-between border-l-2 border-[#FFC900] pl-3">
                  <div>
                    <p className="font-semibold text-[#15263B]">{l.customer?.fullName}</p>
                    <p className="text-xs text-[#64748B]">{l.projectId?.name} • {new Date(l.createdAt).toLocaleDateString()}</p>
                  </div>
                  <StatusBadge status={l.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#64748B] py-6">No recent activity yet.</p>
          )}
        </div>
      </div>

      {/* Active Projects */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[#15263B]">Active Projects</h2>
          <Link to="/projects" className="text-xs font-medium text-[#145A91] hover:underline">Explore all</Link>
        </div>
        {data.activeProjects?.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.activeProjects.map((p) => (
              <div key={p._id} className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#145A91]">{p.categoryId?.name || 'Project'}</span>
                    {p.effectiveReward && (
                      <span className="rounded-full bg-[#EAF5F2] px-2.5 py-0.5 font-semibold text-emerald-700 tabular-nums">
                        ₹{p.effectiveReward.amount}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-semibold text-[#15263B]">{p.name}</h3>
                  {p.eligibilityConditions && (
                    <p className="mt-1 text-xs text-[#64748B] line-clamp-2">{p.eligibilityConditions}</p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                  <StatusBadge status={p.status} />
                  <Link
                    to={`/leads/submit/${p._id}`}
                    className="rounded-lg bg-[#FFC900] px-3 py-1.5 text-xs font-semibold text-[#082B50] hover:bg-[#eab800]"
                  >
                    Refer Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#64748B] py-4">No active projects available right now.</p>
        )}
      </div>
    </div>
  );
}
