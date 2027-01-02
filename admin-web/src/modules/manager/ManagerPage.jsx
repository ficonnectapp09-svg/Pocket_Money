import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';

export default function ManagerPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [modalForm, setModalForm] = useState({ fullName: '', email: '', mobile: '', password: '' });
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const { data: manager, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-single-manager'],
    queryFn: adminService.getManager,
  });

  const createMutation = useMutation({
    mutationFn: adminService.createManager,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-single-manager'] });
      setErrMsg('');
      setMsg('Single common Manager created.');
      setModalOpen(false);
    },
    onError: (err) => setErrMsg(err.response?.data?.message || 'Error creating Manager'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => adminService.updateManager(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-single-manager'] });
      setErrMsg('');
      setMsg('Common Manager details updated successfully.');
      setModalOpen(false);
    },
    onError: (err) => setErrMsg(err.response?.data?.message || 'Error updating Manager'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.updateManagerStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-single-manager'] }),
  });

  const resetPwdMutation = useMutation({
    mutationFn: ({ id, password }) => adminService.resetManagerPassword(id, password),
    onSuccess: () => {
      setNewPassword('');
      setErrMsg('');
      setMsg('Manager password reset successfully.');
    },
    onError: (err) => setErrMsg(err.response?.data?.message || 'Error resetting password'),
  });

  const openManagerModal = () => {
    setErrMsg('');
    if (manager) {
      setModalForm({
        fullName: manager.fullName || '',
        email: manager.email || '',
        mobile: manager.mobile || '',
        password: '',
      });
    } else {
      setModalForm({ fullName: '', email: '', mobile: '', password: '' });
    }
    setModalOpen(true);
  };

  const handleModalSubmit = (e) => {
    e.preventDefault();
    setErrMsg('');
    const cleanMobile = String(modalForm.mobile || '').replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setErrMsg('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (!manager) {
      if (!modalForm.password || modalForm.password.length < 8) {
        setErrMsg('Password must be at least 8 characters.');
        return;
      }
      createMutation.mutate({
        fullName: modalForm.fullName.trim(),
        email: modalForm.email.trim().toLowerCase(),
        mobile: cleanMobile,
        password: modalForm.password,
      });
      return;
    }

    const payload = {
      fullName: modalForm.fullName.trim(),
      email: modalForm.email.trim().toLowerCase(),
      mobile: cleanMobile,
    };
    if (modalForm.password && modalForm.password.trim().length > 0) {
      if (modalForm.password.trim().length < 8) {
        setErrMsg('New password must be at least 8 characters.');
        return;
      }
      payload.password = modalForm.password.trim();
    }
    updateMutation.mutate({ id: manager._id, payload });
  };

  if (isLoading) return <Loader label="Loading Manager profile..." />;
  if (isError) return <ErrorState message="Failed to load Manager account" onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Single Common Manager</h1>
          <p className="text-sm text-slate-500">
            Platform rule: Exactly ONE Manager verifies leads across all active projects.
          </p>
        </div>
        <Button onClick={openManagerModal}>
          <UserPlus className="h-4 w-4" />
          {manager ? 'Add / Update Manager' : 'Add Manager'}
        </Button>
      </div>

      {msg && <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-sm text-blue-800">{msg}</div>}
      {errMsg && !modalOpen && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">{errMsg}</div>
      )}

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

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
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
                <Button variant="secondary" onClick={openManagerModal}>
                  Edit Manager Details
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {manager ? 'Update Common Manager' : 'Add Common Manager'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700">
                {errMsg}
              </div>
            )}

            <form onSubmit={handleModalSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  required
                  placeholder="Enter manager full name"
                  value={modalForm.fullName}
                  onChange={(e) => setModalForm({ ...modalForm, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mail ID</label>
                <input
                  required
                  type="email"
                  placeholder="manager@pocketmoney.in"
                  value={modalForm.email}
                  onChange={(e) => setModalForm({ ...modalForm, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
                <input
                  required
                  type="tel"
                  maxLength={10}
                  placeholder="10-digit Indian mobile number"
                  value={modalForm.mobile}
                  onChange={(e) =>
                    setModalForm({ ...modalForm, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {manager ? 'New Password (optional)' : 'Password'}
                </label>
                <input
                  required={!manager}
                  type="password"
                  placeholder={manager ? 'Leave blank to keep current password' : 'Minimum 8 characters'}
                  value={modalForm.password}
                  onChange={(e) => setModalForm({ ...modalForm, password: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? 'Saving...'
                    : manager
                    ? 'Save Manager'
                    : 'Add Manager'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
