import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';

export default function ManagerPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '' });
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');

  const { data: manager, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-single-manager'],
    queryFn: adminService.getManager,
  });

  const createMutation = useMutation({
    mutationFn: adminService.createManager,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-single-manager'] });
      setMsg('Single common Manager created.');
    },
    onError: (err) => setMsg(err.response?.data?.message || 'Error creating Manager'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.updateManagerStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-single-manager'] }),
  });

  const resetPwdMutation = useMutation({
    mutationFn: ({ id, password }) => adminService.resetManagerPassword(id, password),
    onSuccess: () => {
      setNewPassword('');
      setMsg('Manager password reset successfully.');
    },
  });

  if (isLoading) return <Loader label="Loading Manager profile..." />;
  if (isError) return <ErrorState message="Failed to load Manager account" onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Single Common Manager</h1>
        <p className="text-sm text-slate-500">
          Platform rule: Exactly ONE Manager verifies leads across all active projects.
        </p>
      </div>

      {msg && <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-sm text-blue-800">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">

      {!manager ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate(form);
          }}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Create Common Manager Account</h2>
          <input
            required
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="10-digit Indian Mobile"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Initial Password (min 8 chars)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Creating...' : 'Create Single Manager'}
          </Button>
        </form>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{manager.fullName}</h2>
              <p className="text-sm text-slate-500">{manager.email} • {manager.mobile}</p>
            </div>
            <StatusBadge status={manager.status} />
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
            <Button
              variant={manager.status === 'ACTIVE' ? 'danger' : 'primary'}
              onClick={() =>
                statusMutation.mutate({
                  id: manager._id,
                  status: manager.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                })
              }
            >
              {manager.status === 'ACTIVE' ? 'Deactivate Manager' : 'Activate Manager'}
            </Button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              resetPwdMutation.mutate({ id: manager._id, password: newPassword });
            }}
            className="pt-4 border-t border-slate-100 flex gap-2"
          >
            <input
              required
              minLength={8}
              type="password"
              placeholder="New password (min 8 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <Button type="submit" variant="secondary">Reset Password</Button>
          </form>
        </div>
      )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Single-Manager Governance</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Pocket Money enforces a single common Manager account platform-wide. All user-submitted leads and bank verification requests route to this centralized queue.
          </p>
          <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
            <li>• Lead Verification: Approve, Reject, Mark Duplicate, Request Info</li>
            <li>• Bank Verification: Approve or Reject user bank/UPI updates</li>
            <li>• Real-time Sync: Status changes reflect immediately across web &amp; mobile</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
