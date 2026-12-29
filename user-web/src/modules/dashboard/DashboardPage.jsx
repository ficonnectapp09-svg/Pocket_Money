import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  ClipboardList,
  Briefcase,
  Send,
  Banknote,
  Landmark,
  LifeBuoy,
  User,
  Eye,
  EyeOff,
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
  { label: 'Profile', to: '/profile', icon: User },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [hideBalance, setHideBalance] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-dashboard'],
    queryFn: userService.getDashboard,
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading dashboard...</div>;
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
      {/* Emerald Hero Banner matching Reference */}
      <div className="rounded-3xl bg-[#064E3B] p-6 sm:p-8 text-white shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Hi {user?.fullName?.split(' ')[0] || 'Partner'}!
          </h1>
          <p className="text-sm text-emerald-100 max-w-lg">
            Refer projects and earn rewards for every successful lead.
            {data.referralCode ? ` • Referral ID: ${data.referralCode}` : ''}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/leads/submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
            >
              Submit a Referral <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              Explore Projects
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#065F46] border border-emerald-400/25 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-200">Wallet Balance</span>
            <button
              type="button"
              onClick={() => setHideBalance((v) => !v)}
              className="rounded-lg p-1 text-emerald-200 hover:bg-white/10 cursor-pointer"
              aria-label="Toggle balance visibility"
            >
              {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
            {hideBalance ? '₹ •••••' : `₹${Number(wallet.availableBalance ?? 0).toLocaleString('en-IN')}`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              to="/withdrawals"
              className="flex-1 text-center rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#064E3B] hover:bg-emerald-50"
            >
              Withdraw
            </Link>
            <Link
              to="/wallet"
              className="flex-1 text-center rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              Transactions
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Referrals</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{leads.total ?? 0}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Approved</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">{leads.approved ?? 0}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Pending</p>
            <p className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">{leads.pending ?? 0}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
            <Coins className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Earnings</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              ₹{Number(wallet.totalEarned ?? 0).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Available Projects Grid */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-900">Available Projects</h2>
          <Link to="/projects" className="text-xs font-semibold text-[#059669] hover:underline">View All</Link>
        </div>
        {data.activeProjects?.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.activeProjects.map((p) => (
              <div key={p._id} className="rounded-2xl border border-emerald-100 bg-[#F7FEFA] p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-slate-500">{p.projectCode}</span>
                    {p.effectiveReward && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-[#064E3B] tabular-nums">
                        ₹{p.effectiveReward.amount}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900">{p.name}</h3>
                  {p.eligibilityConditions && (
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{p.eligibilityConditions}</p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between pt-3 border-t border-emerald-100">
                  <StatusBadge status={p.status} />
                  <Link
                    to={`/leads/submit/${p._id}`}
                    className="rounded-xl bg-[#059669] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#064E3B]"
                  >
                    Refer Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-4">No active projects available right now.</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {QUICK_ACTIONS.map(({ label, to, icon: Icon }) => (
          <Link
            key={label}
            to={to}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-emerald-100 bg-white p-3.5 text-center hover:border-[#059669] transition-colors"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
              <Icon className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold text-slate-800">{label}</span>
          </Link>
        ))}
      </div>

      {/* Earnings Breakdown + Recent Referrals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DonutChart
          title="Earnings Breakdown"
          subtitle="Available, Pending, and Withdrawn rewards (INR)"
          segments={[
            { label: 'Available', value: wallet.availableBalance ?? 0, display: `₹${wallet.availableBalance ?? 0}`, color: '#064E3B' },
            { label: 'Pending', value: wallet.pendingRewards ?? 0, display: `₹${wallet.pendingRewards ?? 0}`, color: '#D97706' },
            { label: 'Withdrawn', value: wallet.totalWithdrawn ?? 0, display: `₹${wallet.totalWithdrawn ?? 0}`, color: '#059669' },
          ]}
        />

        <div className="rounded-2xl border border-emerald-100 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">Recent Referrals</h2>
            <Link to="/my-leads" className="text-xs font-semibold text-[#059669] hover:underline">View All</Link>
          </div>
          {data.recentLeads?.length ? (
            <ul className="space-y-3 text-sm">
              {data.recentLeads.map((l) => (
                <li key={l._id} className="flex items-center justify-between border-l-2 border-[#059669] pl-3">
                  <div>
                    <p className="font-semibold text-slate-900">{l.customer?.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {l.projectId?.name} • {new Date(l.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <StatusBadge status={l.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 py-6">No referrals submitted yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
