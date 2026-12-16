import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { managerService } from '../../services/managerService';
import Button from '../../components/common/Button';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['mgr-notifications'],
    queryFn: managerService.getNotifications,
  });

  const readMutation = useMutation({
    mutationFn: managerService.markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mgr-notifications'] }),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-[#64748B]">Loading notifications...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[#15263B]">Notifications</h1>
      {!items.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-[#64748B]">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n._id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between">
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
