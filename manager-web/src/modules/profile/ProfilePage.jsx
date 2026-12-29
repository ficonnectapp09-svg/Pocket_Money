import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { managerService } from '../../services/managerService';

export default function ProfilePage() {
  const { user } = useAuth();
  const { data: dash } = useQuery({
    queryKey: ['manager-dashboard'],
    queryFn: managerService.getDashboard,
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const pwMutation = useMutation({
    mutationFn: managerService.changePassword,
    onSuccess: () => {
      setPwErr('');
      setPwMsg('Password changed successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    },
    onError: (err) => {
      setPwMsg('');
      setPwErr(err.response?.data?.message || 'Failed to change password');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Manager Profile &amp; Security</h1>
        <p className="text-sm text-stone-500">Single Common Manager account details and password management</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-2xl border border-orange-100 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-stone-900">Account Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-stone-600 pt-1">
            <p><span className="font-semibold text-stone-900">Name:</span> {user?.fullName}</p>
            <p><span className="font-semibold text-stone-900">Email:</span> {user?.email}</p>
            <p><span className="font-semibold text-stone-900">Mobile:</span> {user?.mobile || '—'}</p>
            <p><span className="font-semibold text-stone-900">Role:</span> Single Common Manager</p>
            <p><span className="font-semibold text-stone-900">Status:</span> {user?.status || 'ACTIVE'}</p>
            <p><span className="font-semibold text-stone-900">Approval Rate:</span> {dash?.approvalRate ?? 0}%</p>
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-stone-900">Security &amp; Change Password</h2>
        {pwMsg && <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-800">{pwMsg}</div>}
        {pwErr && <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2 text-sm text-rose-700">{pwErr}</div>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPwErr('');
            setPwMsg('');
            if (pwForm.newPassword.length < 8) return setPwErr('New password must be at least 8 characters');
            if (pwForm.newPassword !== pwForm.confirmPassword) return setPwErr('Passwords do not match');
            pwMutation.mutate(pwForm);
          }}
          className="space-y-3"
        >
          <input
            required
            type="password"
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            placeholder="New Password (min 8 characters)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Confirm New Password"
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={pwMutation.isPending}
            className="rounded-xl bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9A3412] disabled:opacity-50 cursor-pointer transition"
          >
            {pwMutation.isPending ? 'Updating...' : 'Change Password'}
          </button>
        </form>
        </div>
      </div>
    </div>
  );
}
