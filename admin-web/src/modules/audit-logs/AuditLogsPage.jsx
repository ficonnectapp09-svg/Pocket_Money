import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Loader from '../../components/common/Loader';

export default function AuditLogsPage() {
  const { data: res, isLoading } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: () => adminService.getAuditLogs(),
  });

  if (isLoading) return <Loader label="Loading audit trail..." />;

  const logs = res?.data || [];

  return (
    <div className="space-y-5">
      <PageHeader title="Audit Logs" subtitle="Immutable trail of all privileged platform actions" breadcrumb={['Audit Logs']} />
      <DataTable
        rows={logs}
        emptyTitle="No audit logs recorded yet"
        columns={[
          { key: 'action', label: 'Action', render: (l) => <span className="font-semibold text-[#082B50]">{l.action}</span> },
          { key: 'actorRole', label: 'Role', render: (l) => l.actorRole },
          { key: 'collection', label: 'Collection', render: (l) => l.targetCollection },
          { key: 'reason', label: 'Reason', render: (l) => l.reason || '—' },
          { key: 'createdAt', label: 'Timestamp', render: (l) => new Date(l.createdAt).toLocaleString() },
        ]}
      />
    </div>
  );
}
