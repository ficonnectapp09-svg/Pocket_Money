import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Coins,
  Copy,
  Search,
  Send,
  Share2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { userService } from '../../services/userService';
import BackButton from '../../components/common/BackButton';

export default function MyTeamsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [copied, setCopied] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [distModal, setDistModal] = useState(null);
  const [distAmount, setDistAmount] = useState('');
  const [distNote, setDistNote] = useState('');
  const [ruleForm, setRuleForm] = useState({ projectId: '', memberId: '', sharingType: 'PERCENTAGE', value: '50' });
  const [feedback, setFeedback] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-my-team', search, statusFilter],
    queryFn: () => userService.getMyTeam({ search, status: statusFilter }),
  });

  const { data: projectsRes } = useQuery({
    queryKey: ['user-projects'],
    queryFn: () => userService.getProjects({ limit: 100 }),
  });
  const projects = projectsRes?.data || [];

  const { data: memberDetail } = useQuery({
    queryKey: ['user-team-member', selectedMemberId],
    queryFn: () => userService.getTeamMember(selectedMemberId),
    enabled: Boolean(selectedMemberId),
  });

  const ruleMutation = useMutation({
    mutationFn: userService.saveTeamRewardConfig,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user-my-team'] });
      setFeedback('Reward sharing arrangement saved.');
    },
    onError: (err) => setFeedback(err.response?.data?.message || 'Unable to save sharing rule'),
  });

  const distributeMutation = useMutation({
    mutationFn: userService.distributeTeamReward,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user-my-team'] });
      qc.invalidateQueries({ queryKey: ['user-wallet'] });
      qc.invalidateQueries({ queryKey: ['user-dashboard'] });
      setDistModal(null);
      setDistAmount('');
      setDistNote('');
      setFeedback('Reward shared successfully with team member!');
    },
    onError: (err) => setFeedback(err.response?.data?.message || 'Distribution failed'),
  });

  if (isLoading) {
    return <div className="py-12 text-center text-sm font-semibold text-[#111827]">Loading My Teams...</div>;
  }
  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Unable to load team details.{' '}
        <button type="button" onClick={refetch} className="underline font-bold cursor-pointer">
          Retry
        </button>
      </div>
    );
  }

  const ov = data?.overview || {};
  const members = data?.members || [];
  const earnings = data?.earnings || [];
  const myMembership = data?.myMembership;

  const handleCopy = () => {
    if (!data?.referralLink) return;
    navigator.clipboard?.writeText(data.referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleWhatsAppShare = () => {
    const msg = `Join my Pocket Money team via Forge India Connect and earn referral rewards: ${data?.referralLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <BackButton label="Back to Dashboard" fallback="/" />
          <h1 className="mt-1 text-2xl sm:text-[28px] font-extrabold text-[#071B45]">My Teams</h1>
          <p className="text-xs sm:text-sm text-[#111827]">
            Build your referral team, track team leads, and share rewards transparently.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#003B8F]/30 bg-[#E0EFFF] px-4 py-2.5 text-xs font-bold text-[#071B45] flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Member's Own Team Membership Panel (when registered via referral link) */}
      {myMembership && (
        <section className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-5 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <span className="rounded-full bg-[#E0EFFF] px-3 py-1 text-[11px] font-extrabold text-[#003B8F]">
                My Team Membership
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-[#111827]">
                Team Owner: {myMembership.teamOwnerName} ({myMembership.teamOwnerId})
              </h2>
              <p className="text-xs text-[#4B5563]">
                Joined on {new Date(myMembership.joinedAt).toLocaleDateString('en-IN')} • Agreed Share:{' '}
                <strong>
                  {myMembership.sharingArrangement?.sharingType === 'FIXED'
                    ? `₹${myMembership.sharingArrangement.value} / approved lead`
                    : `${myMembership.sharingArrangement?.value ?? 50}% of approved reward`}
                </strong>
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 p-3">
              <p className="text-[11px] font-semibold text-[#4B5563]">My Team Leads</p>
              <p className="text-lg font-extrabold text-[#111827]">
                {myMembership.ownSubmittedLeads} ({myMembership.ownApprovedLeads} Approved)
              </p>
            </div>
            <div className="rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 p-3">
              <p className="text-[11px] font-semibold text-[#4B5563]">My Earned Share</p>
              <p className="text-lg font-extrabold text-[#071B45]">₹{myMembership.earnedRewardShare}</p>
            </div>
            <div className="rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 p-3">
              <p className="text-[11px] font-semibold text-[#4B5563]">Received Share</p>
              <p className="text-lg font-extrabold text-emerald-700">₹{myMembership.receivedRewardShare}</p>
            </div>
            <div className="rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 p-3">
              <p className="text-[11px] font-semibold text-[#4B5563]">Pending Share</p>
              <p className="text-lg font-extrabold text-amber-700">₹{myMembership.pendingRewardShare}</p>
            </div>
          </div>
        </section>
      )}

      {/* Invite Members Card */}
      <section className="rounded-2xl bg-[#071B45] p-5 sm:p-6 text-white space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block rounded-full bg-[#FFCC00] px-3 py-0.5 text-[10px] font-extrabold text-[#071B45] uppercase">
              Invite Team Members
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold">Your Unique Referral Code: {data?.referralCode}</h2>
            <p className="text-xs text-slate-300 break-all">{data?.referralLink}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCC00] px-4 py-2 text-xs font-extrabold text-[#071B45] hover:bg-amber-300 cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <Share2 className="h-4 w-4" /> WhatsApp Share
            </button>
          </div>
        </div>
      </section>

      {/* Team Overview KPIs */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Team Members', value: `${ov.activeMembers ?? 0} / ${ov.totalMembers ?? 0}`, icon: Users },
          { label: 'Team Leads (Approved)', value: `${ov.approvedLeads ?? 0} / ${ov.totalTeamLeads ?? 0}`, icon: ClipboardList },
          { label: 'Total Team Earnings', value: `₹${Number(ov.totalTeamEarnings ?? 0).toLocaleString('en-IN')}`, icon: Coins },
          { label: 'Pending Distribution', value: `₹${Number(ov.pendingRewardDistribution ?? 0).toLocaleString('en-IN')}`, icon: Wallet },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-4 flex items-center gap-3 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0EFFF] text-[#071B45] shrink-0">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#4B5563]">{label}</p>
              <p className="text-base sm:text-lg font-extrabold text-[#111827]">{value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Reward Sharing Configuration */}
      <section className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-5 space-y-3 shadow-sm">
        <h2 className="text-base font-extrabold text-[#111827]">Configure Future Reward Sharing</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ruleMutation.mutate({
              projectId: ruleForm.projectId || null,
              memberId: ruleForm.memberId || null,
              sharingType: ruleForm.sharingType,
              value: Number(ruleForm.value),
            });
          }}
          className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-bold text-[#111827] mb-1">Project Scope</label>
            <select
              value={ruleForm.projectId}
              onChange={(e) => setRuleForm({ ...ruleForm, projectId: e.target.value })}
              className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3 py-2 text-xs"
            >
              <option value="">All Projects (Default)</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#111827] mb-1">Member Scope</label>
            <select
              value={ruleForm.memberId}
              onChange={(e) => setRuleForm({ ...ruleForm, memberId: e.target.value })}
              className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3 py-2 text-xs"
            >
              <option value="">All Team Members</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>{m.fullName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#111827] mb-1">Sharing Type</label>
            <select
              value={ruleForm.sharingType}
              onChange={(e) => setRuleForm({ ...ruleForm, sharingType: e.target.value })}
              className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3 py-2 text-xs"
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Fixed Amount (₹)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#111827] mb-1">Value</label>
            <input
              type="number"
              min={0}
              max={ruleForm.sharingType === 'PERCENTAGE' ? 100 : undefined}
              required
              value={ruleForm.value}
              onChange={(e) => setRuleForm({ ...ruleForm, value: e.target.value })}
              className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={ruleMutation.isPending}
            className="rounded-xl bg-[#071B45] px-4 py-2 text-xs font-extrabold text-[#FFCC00] hover:bg-[#003B8F] cursor-pointer"
          >
            {ruleMutation.isPending ? 'Saving...' : 'Save Rule'}
          </button>
        </form>
      </section>

      {/* Team Members Table */}
      <section className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-5 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-base font-extrabold text-[#111827]">Team Members ({members.length})</h2>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#4B5563] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search member..."
                className="rounded-full border border-[#BDBDBD] bg-white pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-full border border-[#BDBDBD] bg-white px-3 py-1.5 text-xs"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead className="bg-[#A6A6A6]/35 text-left font-bold text-[#111827] uppercase">
              <tr>
                <th className="px-3 py-2.5">Member</th>
                <th className="px-3 py-2.5">Joined</th>
                <th className="px-3 py-2.5">Leads (App / Pend)</th>
                <th className="px-3 py-2.5">Generated</th>
                <th className="px-3 py-2.5">Shared</th>
                <th className="px-3 py-2.5">Payable</th>
                <th className="px-3 py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#BDBDBD]/60">
              {!members.length ? (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-[#4B5563]">
                    No team members yet. Share your referral link to invite members.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m._id}>
                    <td className="px-3 py-2.5 font-bold text-[#111827]">
                      {m.fullName}
                      <span className="block text-[10px] font-normal text-[#4B5563]">{m.userId}</span>
                    </td>
                    <td className="px-3 py-2.5">{new Date(m.teamJoinedAt || m.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-3 py-2.5">{m.totalLeads} ({m.approvedLeads} / {m.pendingLeads})</td>
                    <td className="px-3 py-2.5 font-semibold">₹{m.generatedRewards}</td>
                    <td className="px-3 py-2.5 text-emerald-700 font-semibold">₹{m.sharedRewards}</td>
                    <td className="px-3 py-2.5 text-amber-700 font-bold">₹{m.outstandingRewards}</td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedMemberId(m._id)}
                        className="font-bold text-[#003B8F] hover:underline cursor-pointer"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Team Earnings & Share Reward Distribution */}
      <section className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-5 space-y-3 shadow-sm">
        <h2 className="text-base font-extrabold text-[#111827]">Team Earnings &amp; Reward Distribution</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead className="bg-[#A6A6A6]/35 text-left font-bold text-[#111827] uppercase">
              <tr>
                <th className="px-3 py-2.5">Lead</th>
                <th className="px-3 py-2.5">Member</th>
                <th className="px-3 py-2.5">Project</th>
                <th className="px-3 py-2.5">Total</th>
                <th className="px-3 py-2.5">Agreed Share</th>
                <th className="px-3 py-2.5">Remaining</th>
                <th className="px-3 py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#BDBDBD]/60">
              {!earnings.length ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-[#4B5563]">
                    No approved team earnings yet.
                  </td>
                </tr>
              ) : (
                earnings.map((e) => {
                  const remaining = Math.max(0, e.memberShareAmount - e.distributedAmount);
                  return (
                    <tr key={e._id}>
                      <td className="px-3 py-2.5 font-bold">{e.leadCode}</td>
                      <td className="px-3 py-2.5">{e.memberId?.fullName}</td>
                      <td className="px-3 py-2.5">{e.projectId?.name}</td>
                      <td className="px-3 py-2.5 font-semibold">₹{e.totalReward}</td>
                      <td className="px-3 py-2.5 font-semibold">₹{e.memberShareAmount}</td>
                      <td className="px-3 py-2.5 font-bold text-amber-700">₹{remaining}</td>
                      <td className="px-3 py-2.5">
                        {remaining > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setDistModal(e);
                              setDistAmount(String(remaining));
                              setDistNote('');
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[#FFCC00] px-3 py-1 text-[11px] font-extrabold text-[#071B45] hover:bg-amber-300 cursor-pointer"
                          >
                            <Send className="h-3 w-3" /> Share Reward
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Distributed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Member Details Modal */}
      {selectedMemberId && memberDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#F5F5F5] border border-[#BDBDBD] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#BDBDBD] pb-3">
              <h3 className="text-base font-extrabold text-[#111827]">{memberDetail.member.fullName}</h3>
              <button type="button" onClick={() => setSelectedMemberId(null)} className="cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white p-3 border border-[#BDBDBD]">
                <p className="text-[#4B5563]">Total / Approved Leads</p>
                <p className="text-base font-extrabold">{memberDetail.leadStats.total} / {memberDetail.leadStats.approved}</p>
              </div>
              <div className="rounded-xl bg-white p-3 border border-[#BDBDBD]">
                <p className="text-[#4B5563]">Pending Agreed Share</p>
                <p className="text-base font-extrabold text-amber-700">₹{memberDetail.pendingAgreedRewards}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share Reward Modal */}
      {distModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#F5F5F5] border border-[#BDBDBD] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#BDBDBD] pb-3">
              <h3 className="text-base font-extrabold text-[#111827]">Share Team Reward</h3>
              <button type="button" onClick={() => setDistModal(null)} className="cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="text-xs space-y-1 text-[#111827]">
              <p><strong>Member:</strong> {distModal.memberId?.fullName}</p>
              <p><strong>Lead:</strong> {distModal.leadCode} ({distModal.projectId?.name})</p>
              <p><strong>Remaining Payable:</strong> ₹{Math.max(0, distModal.memberShareAmount - distModal.distributedAmount)}</p>
              <p><strong>Your Available Balance:</strong> ₹{ov.availableBalance ?? 0}</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                distributeMutation.mutate({
                  teamEarningId: distModal._id,
                  amount: Number(distAmount),
                  idempotencyKey: `dist_${distModal._id}_${Date.now()}`,
                  note: distNote,
                });
              }}
              className="space-y-3"
            >
              <input
                type="number"
                required
                min={1}
                max={Math.max(0, distModal.memberShareAmount - distModal.distributedAmount)}
                value={distAmount}
                onChange={(e) => setDistAmount(e.target.value)}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3 py-2 text-sm"
                placeholder="Amount to share (₹)"
              />
              <input
                type="text"
                value={distNote}
                onChange={(e) => setDistNote(e.target.value)}
                className="w-full rounded-xl border border-[#BDBDBD] bg-white px-3 py-2 text-sm"
                placeholder="Optional note"
              />
              <button
                type="submit"
                disabled={distributeMutation.isPending}
                className="w-full rounded-full bg-[#FFCC00] py-2.5 text-xs font-extrabold text-[#071B45] hover:bg-amber-300 cursor-pointer"
              >
                {distributeMutation.isPending ? 'Processing...' : 'Confirm & Credit Member Wallet'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
