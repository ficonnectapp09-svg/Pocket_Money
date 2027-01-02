import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Coins,
  Eye,
  EyeOff,
  FileText,
  Landmark,
  Send,
  Sparkles,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import BannerCarousel from '../../components/banners/BannerCarousel';
import ProjectCard from '../../components/projects/ProjectCard';
import StatusBadge from '../../components/common/StatusBadge';

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Choose a Project',
    desc: 'Select an eligible active project and review its reward and criteria.',
    icon: Briefcase,
  },
  {
    step: '2',
    title: 'Refer a Candidate',
    desc: 'Submit accurate candidate details after obtaining their consent.',
    icon: UserCheck,
  },
  {
    step: '3',
    title: 'Earn Rewards',
    desc: 'Once Manager verifies and approves the lead, your reward is credited.',
    icon: Wallet,
  },
];

export default function DashboardPage() {
  const { isAuthenticated, user } = useAuth();
  const authed = Boolean(isAuthenticated && user?.role === 'USER');
  const [hideBalance, setHideBalance] = useState(false);

  const { data: dash } = useQuery({
    queryKey: ['user-dashboard'],
    queryFn: userService.getDashboard,
    enabled: authed,
  });

  const { data: projectsRes, isLoading: projLoading } = useQuery({
    queryKey: ['user-projects'],
    queryFn: () => userService.getProjects({ limit: 8 }),
  });

  const { data: bankStatus } = useQuery({
    queryKey: ['user-bank-status'],
    queryFn: userService.getBankStatus,
    enabled: authed,
  });

  const { data: txnsRes } = useQuery({
    queryKey: ['user-wallet-txns'],
    queryFn: () => userService.getWalletTransactions({ limit: 5 }),
    enabled: authed,
  });

  const { data: teamData } = useQuery({
    queryKey: ['user-my-team'],
    queryFn: () => userService.getMyTeam(),
    enabled: authed,
  });

  const projects = (projectsRes?.data || []).filter((p) => p.status === 'Active');
  const wallet = dash?.wallet || {};
  const leads = dash?.leads || {};
  const recentLeads = dash?.recentLeads || [];
  const recentTxns = txnsRes?.data || [];
  const myMembership = teamData?.myMembership;

  // Real pending tasks from actual user-actionable records
  const pendingTasks = [];
  if (authed) {
    recentLeads
      .filter((l) => l.status === 'Additional Info Requested' || l.status === 'Additional Information Required')
      .forEach((l) =>
        pendingTasks.push({
          id: l._id,
          title: `Additional Info Requested (${l.leadId})`,
          sub: l.projectId?.name || 'Review & update lead details',
          to: `/my-leads/${l._id}`,
        })
      );
    if (bankStatus && bankStatus.verificationStatus !== 'VERIFIED') {
      pendingTasks.push({
        id: 'bank',
        title:
          bankStatus.verificationStatus === 'REJECTED'
            ? 'Bank Verification Rejected — Re-submit Details'
            : 'Complete Bank / UPI Verification',
        sub: 'Required before requesting wallet withdrawals',
        to: '/bank-details',
      });
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Dynamic Admin-Controlled Advertisement Banner Carousel */}
      <BannerCarousel />

      {/* 2. Available Projects (Soft-white cards directly on neutral grey background) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] px-4 sm:px-6 py-3.5 shadow-xs">
          <div>
            <h2 className="text-lg sm:text-2xl font-semibold text-[#0F172A]">Available Projects</h2>
            <p className="text-xs sm:text-sm text-[#374151]">
              Refer eligible leads and earn verified rewards
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#08243D] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#003B8F] transition"
          >
            View All <ArrowRight className="h-3.5 w-3.5 text-[#FFCC00]" />
          </Link>
        </div>

        {projLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-[168px] sm:h-[245px] rounded-[22px] bg-[#F8F9FA]/80 border border-[#D1D5DB]" />
            ))}
          </div>
        ) : !projects.length ? (
          <div className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-10 text-center text-sm text-[#374151]">
            No active projects are available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {projects.slice(0, 8).map((p) => (
              <ProjectCard key={p._id} project={p} />
            ))}
          </div>
        )}
      </section>

      {/* 3. User Earnings Overview (Authenticated Only) */}
      {authed && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-5 sm:p-6 flex flex-col justify-between shadow-xs">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E7EB] px-3 py-1 text-xs font-semibold text-[#08243D]">
                  <Sparkles className="h-3.5 w-3.5 text-[#003B8F]" /> Welcome back, {user?.fullName}
                </span>
                <h1 className="mt-3 text-2xl sm:text-[28px] font-bold text-[#0F172A]">
                  Your Referral &amp; Earnings Overview
                </h1>
                <p className="mt-1.5 text-sm text-[#374151]">
                  Track your referrals, monitor Manager approvals, and withdraw verified earnings.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full bg-[#08243D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003B8F] transition"
                >
                  Explore Projects <ArrowRight className="h-4 w-4 text-[#FFCC00]" />
                </Link>
                <Link
                  to="/leads/submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFCC00] px-5 py-2.5 text-sm font-bold text-[#08243D] hover:bg-amber-300 transition"
                >
                  <Send className="h-4 w-4" /> Submit Referral
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#08243D] p-5 sm:p-6 text-white flex flex-col justify-between shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#E5E7EB]">My Wallet Balance</p>
                  <p className="mt-1 text-3xl font-bold text-[#FFCC00] tabular-nums">
                    {hideBalance
                      ? '₹ •••••'
                      : `₹${Number(wallet.availableBalance ?? 0).toLocaleString('en-IN')}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHideBalance((v) => !v)}
                  className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
                  aria-label="Toggle balance"
                >
                  {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  to="/withdrawals"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFCC00] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#08243D] hover:bg-amber-300 transition"
                >
                  <Wallet className="h-4 w-4" /> Withdraw
                </Link>
                <Link
                  to="/wallet"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  <FileText className="h-4 w-4" /> Transactions
                </Link>
              </div>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Total Referrals', value: leads.total ?? 0, icon: Users, iconCls: 'bg-[#E5E7EB] text-[#08243D]' },
              { label: 'Approved', value: leads.approved ?? 0, icon: CheckCircle2, iconCls: 'bg-emerald-50 text-[#166534]' },
              { label: 'Pending', value: leads.pending ?? 0, icon: Clock, iconCls: 'bg-amber-50 text-[#92400E]' },
              { label: 'Total Earnings', value: `₹${Number(wallet.totalEarned ?? 0).toLocaleString('en-IN')}`, icon: Coins, iconCls: 'bg-[#E5E7EB] text-[#003B8F]' },
            ].map(({ label, value, icon: Icon, iconCls }) => (
              <div key={label} className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-4 flex items-center gap-3 shadow-xs">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconCls}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#4B5563]">{label}</p>
                  <p className="text-lg font-bold text-[#0F172A] tabular-nums">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Real Pending Tasks */}
          {pendingTasks.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-[#F8F9FA] p-4 space-y-2.5 shadow-xs">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#92400E]">
                <AlertCircle className="h-4 w-4" /> Pending Actions ({pendingTasks.length})
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {pendingTasks.map((t) => (
                  <Link
                    key={t.id}
                    to={t.to}
                    className="flex items-center justify-between rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 hover:border-[#08243D] transition"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">{t.title}</p>
                      <p className="text-xs text-[#374151]">{t.sub}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#08243D] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. How It Works (Single clean soft-white section, no box-within-box) */}
      <section id="how-it-works" className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-5 sm:p-8 space-y-6 shadow-xs">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0F172A]">How It Works</h2>
          <p className="text-sm text-[#374151] mt-1">
            Three straightforward steps from choosing a project to earning rewards
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {/* Desktop connecting line */}
          <div
            className="hidden md:block absolute top-7 left-[18%] right-[18%] h-[2px] bg-[#D1D5DB]"
            aria-hidden="true"
          />
          {HOW_IT_WORKS.map(({ step, title, desc, icon: Icon }) => (
            <div key={step} className="relative flex flex-col items-center text-center space-y-2.5 px-2">
              <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#08243D] bg-[#FFFFFF] text-[#08243D] shadow-xs">
                <Icon className="h-6 w-6" />
                <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#FFCC00] text-xs font-extrabold text-[#08243D] border border-[#FFFFFF]">
                  {step}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
              <p className="text-sm text-[#374151] leading-relaxed max-w-xs">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Transparent Referral Rewards Banner */}
      <section className="rounded-2xl bg-[#08243D] p-5 sm:p-7 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#FFCC00]">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-white">Transparent Referral Rewards</h2>
            <p className="text-sm text-[#E5E7EB] mt-1 max-w-2xl">
              {myMembership
                ? `You are part of ${myMembership.teamOwnerName}'s team. Approved leads credit to the Team Owner and your agreed share (${
                    myMembership.sharingArrangement?.sharingType === 'FIXED'
                      ? `₹${myMembership.sharingArrangement.value} per approved lead`
                      : `${myMembership.sharingArrangement?.value ?? 50}% of approved reward`
                  }) is tracked in My Teams.`
                : 'Applicable reward amounts are locked at submission time and credited to your ledger automatically upon Manager verification.'}
            </p>
          </div>
        </div>
        <Link
          to={authed ? (myMembership ? '/my-teams' : '/wallet') : '/register'}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFCC00] px-5 py-2.5 text-sm font-bold text-[#08243D] hover:bg-amber-300 transition shrink-0"
        >
          {authed ? (myMembership ? 'View My Team Share' : 'View My Wallet') : 'Start Earning'}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* 6. Recent Leads & Transactions (Authenticated Only) */}
      {authed && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-semibold text-[#0F172A] flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-[#003B8F]" /> Recent Leads
              </h3>
              <Link to="/my-leads" className="text-xs sm:text-sm font-semibold text-[#003B8F] hover:underline">
                View All
              </Link>
            </div>
            {!recentLeads.length ? (
              <p className="text-sm text-[#4B5563] py-6 text-center">No leads submitted yet.</p>
            ) : (
              <div className="divide-y divide-[#D1D5DB]">
                {recentLeads.slice(0, 5).map((l) => (
                  <Link
                    key={l._id}
                    to={`/my-leads/${l._id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-[#FFFFFF] rounded-lg px-2 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">{l.customer?.fullName}</p>
                      <p className="text-xs text-[#374151] truncate">
                        {l.leadId} • {l.projectId?.name} • {new Date(l.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <StatusBadge status={l.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA] p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-semibold text-[#0F172A] flex items-center gap-2">
                <Landmark className="h-4 w-4 text-[#003B8F]" /> Recent Transactions
              </h3>
              <Link to="/wallet" className="text-xs sm:text-sm font-semibold text-[#003B8F] hover:underline">
                View All
              </Link>
            </div>
            {!recentTxns.length ? (
              <p className="text-sm text-[#4B5563] py-6 text-center">No wallet transactions yet.</p>
            ) : (
              <div className="divide-y divide-[#D1D5DB]">
                {recentTxns.slice(0, 5).map((t) => {
                  const isDebit = String(t.type || '').toLowerCase().includes('debit') || String(t.type || '').toLowerCase().includes('shared');
                  return (
                    <div key={t._id} className="py-3 flex items-center justify-between gap-3 px-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] truncate">{t.type}</p>
                        <p className="text-xs text-[#374151] truncate">
                          {t.description || t.referenceId} • {new Date(t.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-bold tabular-nums shrink-0 ${
                          isDebit ? 'text-[#B91C1C]' : 'text-[#166534]'
                        }`}
                      >
                        {isDebit ? '-' : '+'}₹{Number(t.amount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
