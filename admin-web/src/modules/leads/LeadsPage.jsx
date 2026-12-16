import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';

export default function LeadsPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [projectId, setProjectId] = useState(searchParams.get('projectId') || '');

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setStatus(searchParams.get('status') || '');
    setProjectId(searchParams.get('projectId') || '');
  }, [searchParams]);

  const { data: projectRes } = useQuery({
    queryKey: ['admin-projects-filter'],
    queryFn: () => adminService.getProjects({ limit: 100 }),
  });
  const projects = projectRes?.data || [];

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-leads', search, status, projectId],
    queryFn: () =>
      adminService.getLeads({
        search: search || undefined,
        status: status || undefined,
        projectId: projectId || undefined,
      }),
  });

  if (isLoading) return <Loader label="Loading all platform leads..." />;
  if (isError) return <ErrorState message="Failed to load leads" onRetry={refetch} />;

  const leads = res?.data || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="All Leads"
        subtitle="Platform-wide lead monitoring across all projects"
        breadcrumb={['Leads']}
        actions={
          <div className="flex flex-wrap gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lead ID, customer..."
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            />
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              <option value="">All Projects</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              <option value="">All Statuses</option>
              {['Pending', 'Under Verification', 'Approved', 'Rejected', 'Duplicate', 'Additional Information Required'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {(search || status || projectId) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatus('');
                  setProjectId('');
                }}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Reset
              </button>
            )}
          </div>
        }
      />

      <DataTable
        rows={leads}
        emptyTitle="No leads found"
        columns={[
          { key: 'leadId', label: 'Lead ID', render: (r) => <span className="font-mono text-xs">{r.leadId}</span> },
          {
            key: 'customer',
            label: 'Customer',
            render: (r) => (
              <div>
                <p className="font-medium">{r.customer?.fullName}</p>
                <p className="text-xs text-[#64748B]">{r.customer?.mobile}</p>
              </div>
            ),
          },
          { key: 'project', label: 'Project', render: (r) => r.projectId?.name || '—' },
          { key: 'user', label: 'Referred By', render: (r) => r.userId?.fullName || '—' },
          {
            key: 'reward',
            label: 'Reward',
            render: (r) => <span className="font-semibold tabular-nums">₹{r.rewardSnapshot?.amount ?? 0}</span>,
          },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
}
