import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

export default function SupportPage() {
  const qc = useQueryClient();
  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['admin-support'],
    queryFn: adminService.getSupportTickets,
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, adminReply }) =>
      adminService.updateSupportTicket(id, { status: 'RESOLVED', adminReply }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-support'] }),
  });

  if (isLoading) return <Loader label="Loading support tickets..." />;

  return (
    <div className="space-y-5">
      <PageHeader title="Support Management" subtitle="Resolve user inquiries and payout questions" breadcrumb={['Support']} />
      <DataTable
        rows={tickets}
        emptyTitle="No support tickets"
        columns={[
          { key: 'ticketId', label: 'Ticket ID', render: (t) => <span className="font-mono text-xs">{t.ticketId}</span> },
          { key: 'user', label: 'User', render: (t) => t.userId?.fullName || '—' },
          { key: 'subject', label: 'Subject', render: (t) => t.subject },
          { key: 'status', label: 'Status', render: (t) => <StatusBadge status={t.status} /> },
          {
            key: 'action',
            label: 'Action',
            align: 'right',
            render: (t) =>
              t.status !== 'RESOLVED' ? (
                <Button
                  size="sm"
                  onClick={() => {
                    const reply = window.prompt('Enter resolution reply:') || 'Resolved by Super Admin';
                    resolveMutation.mutate({ id: t._id, adminReply: reply });
                  }}
                >
                  Resolve
                </Button>
              ) : (
                <span className="text-xs text-[#64748B]">Resolved</span>
              ),
          },
        ]}
      />
    </div>
  );
}
