import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import StatusBadge from '../../components/common/StatusBadge';

export default function LeadQueuePage() {
  const [searchParams] = useSearchParams();
  const statusParam = searchParams.get('status') || '';
  const [filters, setFilters] = useState({ status: statusParam, projectId: '', search: '' });

  useEffect(() => {
    setFilters((prev) => ({ ...prev, status: statusParam }));
  }, [statusParam]);

  const { data: projects = [] } = useQuery({ queryKey: ['mgr-projects'], queryFn: managerService.getProjects });

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['manager-leads', filters],
    queryFn: () =>
      managerService.getLeadQueue({
        status: filters.status || undefined,
        projectId: filters.projectId || undefined,
        search: filters.search || undefined,
      }),
  });

  const leads = res?.data || [];

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl font-bold text-[#15263B]">Common Lead Queue</h1>
        <p className="text-sm text-[#64748B]">Every lead across all active projects</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 bg-white p-4 rounded-xl border border-slate-200">
        <input
          placeholder="Search customer, mobile, user..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={filters.projectId}
          onChange={(e) => setFilters({ ...filters, projectId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Projects</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {[
            'Pending',
            'Pending Assignment',
            'Under Verification',
            'Additional Information Required',
            'Approved',
            'Rejected',
            'Duplicate',
          ].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button
          type="button"
          onClick={() => setFilters({ status: '', projectId: '', search: '' })}
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Reset Filters
        </button>
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-sm text-[#64748B]">Loading queue...</div>
      ) : isError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          Error loading lead queue. <button onClick={refetch} className="underline ml-2">Retry</button>
        </div>
      ) : !leads.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-[#64748B]">
          No leads match the selected filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F7FA] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Lead ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Referred By</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-mono text-xs text-[#64748B]">{lead.leadId}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#15263B]">{lead.customer?.fullName}</p>
                      <p className="text-xs text-[#64748B]">{lead.customer?.mobile} • {lead.customer?.city}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[#15263B]">{lead.projectId?.name || '—'}</p>
                      <p className="text-xs text-emerald-700 font-medium">₹{lead.rewardSnapshot?.amount ?? 0}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[#64748B]">
                      <span>{lead.userId?.fullName}</span>
                      {lead.teamOwnerId?.fullName && (
                        <span className="block text-[11px] font-semibold text-blue-700">
                          Team: {lead.teamOwnerId.fullName}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={lead.status} /></td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/leads/${lead._id}`}
                        className="inline-flex rounded-lg bg-[#FFC900] px-3 py-1.5 text-xs font-semibold text-[#082B50] hover:bg-[#eab800]"
                      >
                        Verify
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-slate-100">
            {leads.map((lead) => (
              <div key={lead._id} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#64748B]">{lead.leadId}</span>
                  <StatusBadge status={lead.status} />
                </div>
                <p className="font-semibold text-[#15263B]">{lead.customer?.fullName}</p>
                <p className="text-xs text-[#64748B]">{lead.projectId?.name} • {lead.customer?.mobile}</p>
                <Link
                  to={`/leads/${lead._id}`}
                  className="inline-flex rounded-lg bg-[#FFC900] px-3 py-1.5 text-xs font-semibold text-[#082B50]"
                >
                  Open Verification
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
