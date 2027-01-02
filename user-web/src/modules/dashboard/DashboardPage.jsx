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
  LogIn,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import BannerCarousel from '../../components/banners/BannerCarousel';
import StatusBadge from '../../components/common/StatusBadge';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose a Project',
    desc: 'Browse active referral projects, eligibility rules, and verified reward payouts.',
  },
  {
    step: '02',
    title: 'Refer Customer',
    desc: 'Sign in and submit accurate customer details with consent in under a minute.',
  },
  {
    step: '03',
    title: 'Earn & Withdraw',
    desc: 'Once approved by Manager, rewards credit to your wallet for bank/UPI withdrawal.',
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

  const projects = projectsRes?.data || [];
  const wallet = dash?.wallet || {};
  const leads = dash?.leads || {};
  const recentLeads = dash?.recentLeads || [];
  const recentTxns = txnsRes?.data || [];

  // Build real pending tasks from actual user records
  const pendingTasks = [];
  if (authed) {
    recentLeads
      .filter((l) => l.status === 'Additional Info Requested')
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
    <div className="space-y-6">
      {/* 1. Dynamic Advertisement Banner Carousel */}
      <BannerCarousel />

      {/* 2. Authenticated Wallet & KPIs OR Public Referral Benefits & Sign-In CTA */}
      {authed ? (
        <section className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#0756B5]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FFCC00]" /> Welcome back, {user?.fullName}
                </span>
                <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#101828]">
                  Refer Projects &amp; Earn Real Rewards
                </h1>
                <p className="mt-1.5 text-sm text-[#64748B]">
                  Track your referrals, monitor Manager approvals, and withdraw verified earnings.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full bg-[#08243D] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#003B70] transition"
                >
                  Explore Projects <ArrowRight className="h-4 w-4 text-[#FFCC00]" />
                </Link>
                <Link
                  to="/leads/submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFCC00] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#08243D] hover:bg-amber-300 transition"
                >
                  <Send className="h-4 w-4" /> Submit Referral
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#08243D] via-[#003B70] to-[#08243D] p-5 sm:p-6 text-white flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-300">My Wallet Balance</p>
                  <p className="mt-1 text-3xl font-extrabold text-[#FFCC00] tabular-nums">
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
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFCC00] px-4 py-2 text-xs font-extrabold text-[#08243D] hover:bg-amber-300 transition"
                >
                  <Wallet className="h-3.5 w-3.5" /> Withdraw
                </Link>
                <Link
                  to="/wallet"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
                >
                  <FileText className="h-3.5 w-3.5" /> Transactions
                </Link>
              </div>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Total Referrals', value: leads.total ?? 0, icon: Users, bg: 'bg-[#EFF6FF]', color: 'text-[#0756B5]' },
              { label: 'Approved', value: leads.approved ?? 0, icon: CheckCircle2, bg: 'bg-emerald-50', color: 'text-emerald-600' },
              { label: 'Pending', value: leads.pending ?? 0, icon: Clock, bg: 'bg-amber-50', color: 'text-amber-600' },
              { label: 'Total Earnings', value: `₹${Number(wallet.totalEarned ?? 0).toLocaleString('en-IN')}`, icon: Coins, bg: 'bg-purple-50', color: 'text-purple-600' },
            ].map(({ label, value, icon: Icon, bg, color }) => (
              <div key={label} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg} ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">{label}</p>
                  <p className="text-lg font-extrabold text-[#101828] tabular-nums">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Real Pending Tasks */}
          {pendingTasks.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2.5">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                <AlertCircle className="h-4 w-4" /> Pending Actions ({pendingTasks.length})
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {pendingTasks.map((t) => (
                  <Link
                    key={t.id}
                    to={t.to}
                    className="flex items-center justify-between rounded-xl border border-amber-200 bg-white px-4 py-3 hover:border-[#08243D] transition"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#101828]">{t.title}</p>
                      <p className="text-[11px] text-[#64748B]">{t.sub}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#0756B5] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-8 shadow-2xs">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#0756B5]">
              <ShieldCheck className="h-3.5 w-3.5" /> Forge India Connect • Pocket Money
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#101828] leading-tight">
              Refer Verified Projects &amp; Earn Real Rewards
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] max-w-2xl">
              Explore active projects, review transparent payout conditions, and earn rewards directly into your wallet after Manager verification.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-full bg-[#08243D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#003B70] transition"
              >
                Explore Projects <ArrowRight className="h-4 w-4 text-[#FFCC00]" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFCC00] px-5 py-2.5 text-sm font-extrabold text-[#08243D] hover:bg-amber-300 transition"
              >
                <UserPlus className="h-4 w-4" /> Register Free
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#08243D] to-[#003B70] p-6 text-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Partner Earnings</span>
              <Wallet className="h-5 w-5 text-[#FFCC00]" />
            </div>
            <p className="text-lg font-extrabold text-white">Sign In to View Earnings &amp; Wallet</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Your personal referral tracking, wallet balance, and withdrawal requests are protected behind partner authentication.
            </p>
            <Link
              to="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFCC00] px-4 py-2.5 text-xs font-extrabold text-[#08243D] hover:bg-amber-300 transition"
            >
              <LogIn className="h-4 w-4" /> Sign In to Continue
            </Link>
          </div>
        </section>
      )}

      {/* 3. Available Projects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#101828]">Available Projects</h2>
            <p className="text-xs sm:text-sm text-[#64748B]">Refer eligible leads and earn verified rewards</p>
          </div>
          <Link to="/projects" className="text-xs sm:text-sm font-bold text-[#0756B5] hover:underline">
            View All →
          </Link>
        </div>

        {projLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {projects.slice(0, 8).map((p) => (
              <div
                key={p._id}
                className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white flex flex-col justify-between hover:border-[#0756B5]/50 transition"
              >
                <div className="p-3.5 sm:p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    {p.imageUrl || p.bannerUrl ? (
                      <img
                        src={p.imageUrl || p.bannerUrl}
                        alt={p.name}
                        className="h-11 w-11 rounded-xl object-cover border border-[#E2E8F0]"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#08243D]">
                        <Briefcase className="h-5 w-5" />
                      </div>
                    )}
                    <StatusBadge status={p.status} />
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#101828] line-clamp-1">{p.name}</h3>
                  <p className="text-[11px] sm:text-xs text-[#64748B] line-clamp-2">
                    {p.description || 'Refer eligible customers for this project.'}
                  </p>
                </div>

                <div className="bg-[#08243D] px-3.5 py-2.5 text-white flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-[#FFCC00] tabular-nums">
                    {p.effectiveReward ? `₹${p.effectiveReward.amount}` : 'On Review'}
                  </span>
                  <Link
                    to={
                      authed
                        ? `/leads/submit/${p._id}`
                        : `/login?redirect=${encodeURIComponent(`/leads/submit/${p._id}`)}`
                    }
                    className="rounded-full bg-[#FFCC00] px-3 py-1 text-[11px] font-extrabold text-[#08243D] hover:bg-amber-300 transition"
                  >
                    Refer
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. How It Works */}
      <section id="how-it-works" className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#101828]">How It Works</h2>
          <p className="text-xs sm:text-sm text-[#64748B]">Simple 3-step referral workflow</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="rounded-xl border border-[#E2E8F0] bg-[#F3F6FA] p-4 space-y-1.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#08243D] text-xs font-extrabold text-[#FFCC00]">
                {item.step}
              </span>
              <h3 className="text-sm font-extrabold text-[#101828]">{item.title}</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Referral Reward Information */}
      <section className="rounded-2xl bg-[#08243D] p-5 sm:p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#FFCC00]">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold">Transparent Referral Rewards</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Reward amounts are locked at submission time and credited to your ledger automatically upon Manager approval.
            </p>
          </div>
        </div>
        <Link
          to={authed ? '/wallet' : '/register'}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFCC00] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#08243D] hover:bg-amber-300 transition shrink-0"
        >
          {authed ? 'View My Wallet' : 'Start Earning'} <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* 6. Authenticated Recent Leads & Transactions OR Guest CTA */}
      {authed ? (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#101828] flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-[#0756B5]" /> Recent Leads
              </h3>
              <Link to="/my-leads" className="text-xs font-bold text-[#0756B5] hover:underline">
                View All
              </Link>
            </div>
            {!recentLeads.length ? (
              <p className="text-xs text-[#64748B] py-4 text-center">No leads submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentLeads.slice(0, 5).map((l) => (
                  <Link
                    key={l._id}
                    to={`/my-leads/${l._id}`}
                    className="py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 rounded-lg px-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#101828]">{l.customer?.fullName}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {l.leadId} • {l.projectId?.name}
                      </p>
                    </div>
                    <StatusBadge status={l.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#101828] flex items-center gap-2">
                <Landmark className="h-4 w-4 text-[#0756B5]" /> Recent Transactions
              </h3>
              <Link to="/wallet" className="text-xs font-bold text-[#0756B5] hover:underline">
                View All
              </Link>
            </div>
            {!recentTxns.length ? (
              <p className="text-xs text-[#64748B] py-4 text-center">No wallet transactions yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentTxns.slice(0, 5).map((t) => (
                  <div key={t._id} className="py-2.5 flex items-center justify-between gap-2 px-2">
                    <div>
                      <p className="text-xs font-bold text-[#101828]">{t.type}</p>
                      <p className="text-[11px] text-[#64748B]">{t.description || t.referenceId}</p>
                    </div>
                    <span className="text-xs font-extrabold text-[#08243D] tabular-nums">
                      ₹{Number(t.amount || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}
