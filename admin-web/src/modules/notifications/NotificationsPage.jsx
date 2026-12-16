import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: adminService.getNotifications,
  });

  const readMutation = useMutation({
    mutationFn: adminService.markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-notifications'] }),
  });

  if (isLoading) return <Loader label="Loading notifications..." />;

  return (
    <div className="space-y-5">
      <PageHeader title="Notifications" subtitle="Platform alerts and operational updates" breadcrumb={['Notifications']} />
      {!items.length ? (
        <EmptyState title="No notifications yet" description="System and administrative alerts will appear here." />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n._id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#15263B]">{n.title}</p>
                <p className="text-xs text-[#64748B] mt-0.5">{n.message}</p>
              </div>
              {!n.isRead && (
                <Button size="sm" variant="secondary" onClick={() => readMutation.mutate(n._id)}>
                  Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
