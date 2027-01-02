import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Users, Wallet, CheckCircle2, Clock } from 'lucide-react';
import { adminService } from '../../services/adminService';
import Loader from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';

export default function TeamsPage() {
  const [search, setSearch] = useState('');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [expandedNodes, setExpandedNodes] = useState({});
  const [branchMap, setBranchMap] = useState({});
  const [memberDetail, setMemberDetail] = useState(null);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-teams'],
    queryFn: adminService.getTeams,
  });

  const summary = data?.summary || {};
  const teams = useMemo(() => data?.teams || [], [data]);
  const earnings = useMemo(() => data?.earnings || [], [data]);
  const inconsistentReferrals = useMemo(() => data?.inconsistentReferrals || [], [data]);

  const toggleAdminBranch = async (nodeId) => {
    if (expandedNodes[nodeId]) {
      setExpandedNodes((p) => ({ ...p, [nodeId]: false }));
      return;
    }
    if (!branchMap[nodeId]) {
      const kids = await adminService.getTeamBranch(nodeId);
      setBranchMap((p) => ({ ...p, [nodeId]: kids }));
    }
    setExpandedNodes((p) => ({ ...p, [nodeId]: true }));
  };

  const openMemberDetail = async (memberId) => {
    const detail = await adminService.getTeamMember(memberId);
    setMemberDetail(detail);
  };

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.owner?.fullName?.toLowerCase().includes(q) ||
        t.owner?.userId?.toLowerCase().includes(q) ||
        t.owner?.ownReferralCode?.toLowerCase().includes(q)
    );
  }, [teams, search]);

  if (isLoading) return <Loader label="Loading teams..." />;
  if (isError) return <ErrorState message="Failed to load teams" onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Teams &amp; Referral Network</h1>
          <p className="text-sm text-slate-500">
            Monitor Team Owners, direct members, team-generated leads, and reward distributions
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search team owner or code..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Teams / Owners', value: summary.totalTeams ?? 0, icon: Users },
          { label: 'Total Team Members', value: summary.totalTeamMembers ?? 0, icon: Users },
          { label: 'Approved Team Leads', value: `${summary.approvedTeamLeads ?? 0} / ${summary.teamGeneratedLeads ?? 0}`, icon: CheckCircle2 },
          { label: 'Pending Member Liabilities', value: `₹${Number(summary.pendingMemberLiabilities ?? 0).toLocaleString('en-IN')}`, icon: Clock },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 shrink-0">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">{label}</p>
              <p className="text-lg font-extrabold text-slate-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Teams Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold text-slate-600 uppercase">
            <tr>
              <th className="px-4 py-3">Team Owner</th>
              <th className="px-4 py-3">Referral Code</th>
              <th className="px-4 py-3">Members</th>
              <th className="px-4 py-3">Leads (Approved)</th>
              <th className="px-4 py-3">Total Reward</th>
              <th className="px-4 py-3">Distributed</th>
              <th className="px-4 py-3">Pending Liability</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!filteredTeams.length ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  No teams found.
                </td>
              </tr>
            ) : (
              filteredTeams.map((t) => (
                <tr key={t.owner._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {t.owner.fullName}
                    <span className="block text-xs font-normal text-slate-500">{t.owner.userId}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-blue-700">{t.owner.ownReferralCode}</td>
                  <td className="px-4 py-3 font-bold">{t.memberCount}</td>
                  <td className="px-4 py-3">{t.totalLeads} ({t.approvedLeads})</td>
                  <td className="px-4 py-3 font-semibold">₹{Number(t.totalReward).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-emerald-700 font-semibold">₹{Number(t.distributed).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-amber-700 font-semibold">₹{Number(t.pendingLiability).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedTeam(t)}
                      className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                    >
                      View Members
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Selected Team Members Drawer/Card */}
      {selectedTeam && (
        <div className="rounded-2xl border border-blue-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              Members under {selectedTeam.owner.fullName} ({selectedTeam.memberCount})
            </h2>
            <button
              type="button"
              onClick={() => setSelectedTeam(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {selectedTeam.members.map((m) => (
              <div key={m._id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1.5">
                <p className="font-bold text-slate-900">{m.fullName}</p>
                <p className="text-slate-500">{m.userId} • {m.status}</p>
                <p className="text-slate-500">Joined: {new Date(m.teamJoinedAt || m.createdAt).toLocaleDateString('en-IN')}</p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openMemberDetail(m._id)}
                    className="font-bold text-blue-700 hover:underline cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAdminBranch(m._id)}
                    className="font-bold text-slate-700 hover:underline cursor-pointer"
                  >
                    {expandedNodes[m._id] ? 'Hide Downstream' : 'Expand Downstream'}
                  </button>
                </div>
                {expandedNodes[m._id] && (
                  <div className="mt-2 border-t border-slate-100 pt-2 space-y-1">
                    {(branchMap[m._id] || []).length === 0 ? (
                      <p className="text-[11px] text-slate-400">No downstream members.</p>
                    ) : (
                      (branchMap[m._id] || []).map((kid) => (
                        <div key={kid._id} className="flex justify-between text-[11px] text-slate-700">
                          <span>↳ {kid.fullName} ({kid.userId})</span>
                          <button
                            type="button"
                            onClick={() => openMemberDetail(kid._id)}
                            className="text-blue-700 font-semibold cursor-pointer"
                          >
                            View
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {memberDetail && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">
              Member Audit: {memberDetail.member?.fullName} ({memberDetail.member?.userId})
            </h3>
            <button type="button" onClick={() => setMemberDetail(null)} className="font-bold text-slate-500 cursor-pointer">
              Close
            </button>
          </div>
          <p>
            Mobile: {memberDetail.member?.mobile || '—'} • Direct Referrer: {memberDetail.member?.directReferrerName || '—'} • Downstream Count: {memberDetail.member?.downstreamNetworkCount ?? 0}
          </p>
          <p>
            Leads: {memberDetail.leadStats?.total ?? 0} (Approved: {memberDetail.leadStats?.approved ?? 0}, Pending: {memberDetail.leadStats?.pending ?? 0})
          </p>
        </div>
      )}

      {inconsistentReferrals.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-xs">
          <p className="font-extrabold text-amber-900">
            Historical / Unlinked Referral Codes ({inconsistentReferrals.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {inconsistentReferrals.map((u) => (
              <span key={u._id} className="rounded-lg bg-white border border-amber-200 px-2.5 py-1">
                {u.fullName} ({u.userId}) — ref: <strong>{u.referralCode}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Team Earnings & Distribution History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <Wallet className="h-4 w-4 text-blue-700" /> Recent Team Reward Distributions
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead className="bg-slate-50 text-left font-bold text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2">Lead</th>
                <th className="px-3 py-2">Project</th>
                <th className="px-3 py-2">Team Owner</th>
                <th className="px-3 py-2">Member</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Member Share</th>
                <th className="px-3 py-2">Distributed</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {earnings.slice(0, 20).map((e) => (
                <tr key={e._id}>
                  <td className="px-3 py-2 font-bold">{e.leadCode}</td>
                  <td className="px-3 py-2">{e.projectId?.name}</td>
                  <td className="px-3 py-2">{e.teamOwnerId?.fullName}</td>
                  <td className="px-3 py-2">{e.memberId?.fullName}</td>
                  <td className="px-3 py-2">₹{e.totalReward}</td>
                  <td className="px-3 py-2 font-semibold">₹{e.memberShareAmount}</td>
                  <td className="px-3 py-2 text-emerald-700 font-semibold">₹{e.distributedAmount}</td>
                  <td className="px-3 py-2 font-semibold">{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
