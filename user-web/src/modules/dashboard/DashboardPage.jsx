import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Banknote,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Coins,
  Copy,
  Eye,
  EyeOff,
  FileText,
  LayoutGrid,
  Send,
  TrendingUp,
  Trophy,
  User,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import DonutChart from '../../components/charts/DonutChart';

const QUICK_ACTIONS = [
  { label: 'Submit Lead', to: '/leads/submit', icon: Send, highlight: true },
  { label: 'My Leads', to: '/my-leads', icon: ClipboardList },
  { label: 'Wallet', to: '/wallet', icon: Wallet },
  { label: 'Withdraw', to: '/withdrawals', icon: Banknote },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [hideBalance, setHideBalance] = useState(false);
  const [copied, setCopied] = useState(false);
  const [period, setPeriod] = useState('ALL');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-dashboard'],
    queryFn: userService.getDashboard,
  });

  const wallet = data?.wallet || {};
  const leads = data?.leads || {};
  const recentLeads = data?.recentLeads || [];

  const filteredLeads = useMemo(() => {
    if (period === 'ALL') return recentLeads;
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return recentLeads.filter((l) => new Date(l.createdAt).getTime() >= cutoff);
  }, [recentLeads, period]);

  const totalLeadsCount = leads.total ?? 0;
  const approvedCount = leads.approved ?? 0;
  const pendingCount = leads.pending ?? 0;
  const approvalRate = totalLeadsCount > 0 ? Math.round((approvedCount / totalLeadsCount) * 100) : 0;

  const handleCopyCode = () => {
    if (!data?.referralCode) return;
    navigator.clipboard?.writeText(data.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-56 rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Unable to load dashboard data.
        <button onClick={refetch} className="ml-2 font-semibold underline cursor-pointer">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. TWO-COLUMN LIGHT HERO + DEEP NAVY WALLET CARD */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-gradient-to-br from-white via-[#F8FAFC] to-[#EFF6FF] p-5 sm:p-6 lg:p-8 shadow-2xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Referral Introduction + Illustration */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-3.5 max-w-xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                  Hi {user?.fullName || 'Partner'}!
                </span>
                {data?.referralCode && (
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#062B50] hover:bg-blue-100 transition cursor-pointer"
                  >
                    <span>ID: {data.referralCode}</span>
                    {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  </button>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0F172A] leading-[1.12]">
                Refer Projects &amp; <br className="hidden sm:inline" />
                <span className="text-[#F59E0B]">Earn Rewards</span>
              </h1>

              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                Share eligible customer leads, get them verified, and earn attractive rewards for every successful referral.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/leads/submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#062B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#031D36] transition shadow-2xs min-h-[44px]"
                >
                  <Send className="h-4 w-4" /> Submit a Referral
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#062B50] hover:border-[#062B50] transition min-h-[44px]"
                >
                  <LayoutGrid className="h-4 w-4" /> Explore Projects
                </Link>
              </div>
            </div>

            {/* Compact Navy & Gold Fintech Illustration */}
            <div className="hidden md:flex shrink-0 items-center justify-center">
              <svg width="160" height="160" viewBox="0 0 180 180" fill="none" aria-hidden="true">
                <circle cx="90" cy="90" r="76" fill="#EFF6FF" />
                <rect x="56" y="34" width="68" height="112" rx="14" fill="#FFFFFF" stroke="#062B50" strokeWidth="4" />
                <rect x="74" y="42" width="32" height="5" rx="2.5" fill="#CBD5E1" />
                <rect x="72" y="64" width="36" height="36" rx="10" fill="#062B50" />
                <path d="M84 74H95C98 74 100 76 100 79C100 82 98 84 95 84H88V91H84V74Z" fill="#FFC900" />
                <circle cx="38" cy="108" r="16" fill="#FFC900" />
                <text x="38" y="113" textAnchor="middle" fontSize="14" fontWeight="800" fill="#062B50">₹</text>
                <circle cx="144" cy="56" r="14" fill="#FFC900" />
                <text x="144" y="61" textAnchor="middle" fontSize="12" fontWeight="800" fill="#062B50">₹</text>
                <path d="M126 132L140 116L152 122L164 102" stroke="#145A91" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Right: Deep Navy Wallet Card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#062B50] to-[#031D36] p-6 text-white shadow-lg">
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#145A91]/35 pointer-events-none" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <span>My Wallet Balance</span>
                  <button
                    type="button"
                    onClick={() => setHideBalance((v) => !v)}
                    className="rounded-md p-1 text-slate-300 hover:bg-white/10 cursor-pointer"
                    aria-label="Toggle wallet balance visibility"
                  >
                    {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#FFC900]">
                  <Wallet className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FFC900] tabular-nums">
                {hideBalance ? '₹ •••••' : `₹${Number(wallet.availableBalance ?? 0).toLocaleString('en-IN')}`}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Available for withdrawal • Pending: ₹{Number(wallet.pendingRewards ?? 0).toLocaleString('en-IN')}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/withdrawals"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFC900] px-4 py-2.5 text-xs font-extrabold text-[#062B50] hover:bg-[#eab800] transition min-h-[42px]"
                >
                  <Send className="h-3.5 w-3.5" /> Withdraw Now
                </Link>
                <Link
                  to="/wallet"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition min-h-[42px]"
                >
                  <FileText className="h-3.5 w-3.5" /> Transaction History
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR HORIZONTAL KPI CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/my-leads"
          className="group rounded-2xl border border-blue-100 bg-white p-4 flex items-center justify-between hover:border-[#145A91] transition shadow-2xs"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#145A91]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Total Referrals</p>
              <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">{totalLeadsCount}</p>
            </div>
          </div>
          <TrendingUp className="h-5 w-5 text-[#2563EB] opacity-70 group-hover:opacity-100" />
        </Link>

        <Link
          to="/my-leads?status=Approved"
          className="group rounded-2xl border border-emerald-100 bg-white p-4 flex items-center justify-between hover:border-emerald-400 transition shadow-2xs"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ECFDF5] text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Approved</p>
              <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">{approvedCount}</p>
            </div>
          </div>
          <TrendingUp className="h-5 w-5 text-emerald-600 opacity-70 group-hover:opacity-100" />
        </Link>

        <Link
          to="/my-leads?status=Pending"
          className="group rounded-2xl border border-amber-100 bg-white p-4 flex items-center justify-between hover:border-amber-400 transition shadow-2xs"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFFBEB] text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Pending</p>
              <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">{pendingCount}</p>
            </div>
          </div>
          <TrendingUp className="h-5 w-5 text-amber-500 opacity-70 group-hover:opacity-100" />
        </Link>

        <Link
          to="/wallet"
          className="group rounded-2xl border border-purple-100 bg-white p-4 flex items-center justify-between hover:border-purple-400 transition shadow-2xs"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F3FF] text-purple-600">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Total Earnings</p>
              <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
                ₹{Number(wallet.totalEarned ?? 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
          <TrendingUp className="h-5 w-5 text-purple-600 opacity-70 group-hover:opacity-100" />
        </Link>
      </section>

      {/* 3. AVAILABLE PROJECTS (65%) + QUICK ACTIONS & BANNER (35%) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left ~65%: Available Projects */}
        <div className="lg:col-span-8 min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#F59E0B]" />
              <h2 className="text-lg font-bold text-[#0F172A]">Available Projects</h2>
            </div>
            <Link to="/projects" className="text-xs font-bold text-[#145A91] hover:underline">
              View All →
            </Link>
          </div>

          {data?.activeProjects?.length ? (
            <div className={`grid gap-4 ${data.activeProjects.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
              {data.activeProjects.map((p) => (
                <div
                  key={p._id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between hover:border-[#145A91]/50 hover:shadow-sm transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#145A91]">
                        {p.projectCode}
                      </span>
                      <StatusBadge status={p.status} />
                    </div>

                    <div className="flex items-start gap-3.5">
                      {p.imageUrl || p.bannerUrl ? (
                        <img
                          src={p.imageUrl || p.bannerUrl}
                          alt={p.name}
                          className="h-16 w-20 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#062B50]">
                          <Briefcase className="h-7 w-7" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold text-[#0F172A] truncate">{p.name}</h3>
                        <p className="text-xs text-[#64748B] mt-1 line-clamp-2">
                          {p.description || p.eligibilityConditions || 'Refer eligible customers for this project.'}
                        </p>
                      </div>
                    </div>

                    {p.effectiveReward && (
                      <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[#FEF9C3] border border-amber-200/80 px-3 py-2">
                        <Coins className="h-4 w-4 text-amber-600 shrink-0" />
                        <span className="text-xs font-bold text-[#062B50] tabular-nums">
                          Reward: ₹{p.effectiveReward.amount} / Lead
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <Link
                      to={`/projects/${p._id}`}
                      className="text-xs font-semibold text-[#64748B] hover:text-[#062B50]"
                    >
                      View Details
                    </Link>
                    <Link
                      to={`/leads/submit/${p._id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#062B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#031D36] transition"
                    >
                      Refer Now <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] py-10 text-center text-sm text-[#64748B]">
              No active projects available right now.
            </div>
          )}
        </div>

        {/* Right ~35%: Quick Actions + Refer More, Earn More! Banner */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-base font-bold text-[#0F172A]">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
              {QUICK_ACTIONS.map(({ label, to, icon: Icon, highlight }) => (
                <Link
                  key={label}
                  to={to}
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-3.5 text-center transition ${
                    highlight
                      ? 'border-amber-200 bg-[#FEF9C3]/70 hover:bg-[#FEF9C3]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#145A91] hover:bg-[#EFF6FF]'
                  }`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#062B50] shadow-2xs">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-bold text-[#0F172A]">{label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#062B50] to-[#0B3B6E] p-5 text-white flex items-center justify-between gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFC900] text-[#062B50]">
              <Trophy className="h-6 w-6" />
            </div>
            <div className="space-y-1 flex-1">
              <h3 className="text-base font-extrabold text-white">
                Refer More, <span className="text-[#FFC900]">Earn More!</span>
              </h3>
              <p className="text-xs text-slate-200 leading-relaxed">
                Turn your network into income. Verified leads credit rewards directly to your wallet.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. RECENT REFERRALS TABLE (65%) + REFERRAL PERFORMANCE (35%) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-lg font-bold text-[#0F172A]">Recent Referrals</h2>
            </div>
            <Link to="/my-leads" className="text-xs font-bold text-[#145A91] hover:underline">
              View All →
            </Link>
          </div>

          {recentLeads.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-3 py-2.5">Lead ID</th>
                    <th className="px-3 py-2.5">Customer Name</th>
                    <th className="px-3 py-2.5">Project</th>
                    <th className="px-3 py-2.5">Submitted On</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Reward</th>
                    <th className="px-3 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentLeads.slice(0, 6).map((l) => (
                    <tr key={l._id} className="hover:bg-[#F8FAFC] transition">
                      <td className="px-3 py-3 font-mono font-semibold text-[#145A91]">{l.leadId}</td>
                      <td className="px-3 py-3 font-semibold text-[#0F172A]">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-[#64748B]" />
                          {l.customer?.fullName || '—'}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#64748B]">{l.projectId?.name || 'Project'}</td>
                      <td className="px-3 py-3 text-[#64748B] tabular-nums">
                        {new Date(l.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={l.status} />
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-[#0F172A] tabular-nums">
                        ₹{l.rewardSnapshot?.amount ?? 0}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Link
                          to={`/my-leads/${l._id}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:border-[#062B50] hover:text-[#062B50]"
                          aria-label="View lead details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] py-10 text-center text-sm text-[#64748B]">
              No referrals submitted yet.
            </div>
          )}
        </div>

        {/* Right: Referral Performance */}
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#0F172A]">Referral Performance</h2>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A]"
              >
                <option value="ALL">All Time</option>
                <option value="30D">This Month</option>
              </select>
            </div>

            {totalLeadsCount === 0 && filteredLeads.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#64748B]">
                Submit referrals to see your approval rate analytics.
              </div>
            ) : (
              <DonutChart
                centerValue={`${approvalRate}%`}
                centerLabel="Approval Rate"
                segments={[
                  { label: 'Total Leads', value: totalLeadsCount, color: '#062B50' },
                  { label: 'Approved Leads', value: approvedCount, color: '#16A34A' },
                  { label: 'Pending Leads', value: pendingCount, color: '#FFC900' },
                ]}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
