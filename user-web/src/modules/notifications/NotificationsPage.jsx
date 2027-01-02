import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services/userService';
import Button from '../../components/common/Button';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['user-notifications'],
    queryFn: userService.getNotifications,
  });

  const readMutation = useMutation({
    mutationFn: userService.markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user-notifications'] }),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-[#374151]">Loading notifications...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[#15263B]">Notifications</h1>
      {!items.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-[#F3F4F6] p-10 text-center text-sm text-[#374151]">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n._id} className="rounded-xl border border-[#D1D5DB] bg-[#F3F4F6] p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#15263B]">{n.title}</p>
                <p className="text-xs text-[#374151] mt-0.5">{n.message}</p>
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
