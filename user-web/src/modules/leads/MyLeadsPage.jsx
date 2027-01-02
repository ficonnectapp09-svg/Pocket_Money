import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, Plus, Search, User } from 'lucide-react';
import { userService } from '../../services/userService';
import StatusBadge from '../../components/common/StatusBadge';

const STATUS_OPTIONS = ['ALL', 'Pending', 'Under Verification', 'Approved', 'Rejected', 'Duplicate', 'Additional Information Required'];

export default function MyLeadsPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'ALL');

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-leads'],
    queryFn: () => userService.getMyLeads(),
  });

  const leads = res?.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const sOk = statusFilter === 'ALL' || l.status === statusFilter;
      const qOk =
        !q ||
        l.leadId?.toLowerCase().includes(q) ||
        l.customer?.fullName?.toLowerCase().includes(q) ||
        l.projectId?.name?.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [leads, statusFilter, search]);

  if (isLoading) return <div className="py-12 text-center text-sm text-[#374151]">Loading your leads...</div>;
  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        Failed to load leads. <button onClick={refetch} className="underline ml-1">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#0F172A]">My Leads</h1>
          <p className="text-sm text-[#374151]">Track verification status and reward credits for your referrals</p>
        </div>

        <Link
          to="/leads/submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#062B50] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#031D36] transition"
        >
          <Plus className="h-4 w-4" /> Submit a Referral
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-[#374151] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Lead ID, customer, project..."
            className="w-full rounded-full border border-[#D1D5DB] bg-[#F8F9FA] pl-10 pr-4 py-2 text-sm text-[#0F172A] focus:border-[#047857] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === s
                  ? 'bg-[#FFC900] text-[#062B50] font-bold'
                  : 'bg-[#F8F9FA] border border-[#D1D5DB] text-[#374151] hover:border-[#062B50]'
              }`}
            >
              {s === 'Additional Information Required' ? 'Info Needed' : s}
            </button>
          ))}
        </div>
      </div>

      {!filtered.length ? (
        <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-[#F8F9FA] p-12 text-center text-sm text-[#374151]">
          No referrals found matching your filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#D1D5DB] bg-[#F8F9FA]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#D1D5DB] bg-[#FFFFFF] text-[11px] uppercase tracking-wider text-[#374151]">
              <tr>
                <th className="px-4 py-3">Lead ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Submitted On</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Reward</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((l) => (
                <tr key={l._id} className="hover:bg-[#FFFFFF] transition">
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#145A91]">{l.leadId}</td>
                  <td className="px-4 py-3.5 font-semibold text-[#0F172A]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-[#374151]" />
                      {l.customer?.fullName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#374151]">{l.projectId?.name}</td>
                  <td className="px-4 py-3.5 text-xs text-[#374151] tabular-nums">
                    {new Date(l.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={l.status} /></td>
                  <td className="px-4 py-3.5 text-right font-bold text-[#0F172A] tabular-nums">
                    {l.rewardSnapshot ? `₹${l.rewardSnapshot.amount}` : '—'}
                    {l.rewardCredited ? <span className="ml-1 text-[11px] text-[#047857]">(Credited)</span> : ''}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      to={`/my-leads/${l._id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D1D5DB] text-[#374151] hover:border-[#047857] hover:text-[#047857]"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
