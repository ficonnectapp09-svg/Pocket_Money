import { useEffect, useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { adminService } from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

export default function SettingsPage() {
  const { data: settings, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: adminService.getSettings,
  });

  const [form, setForm] = useState({
    minWithdrawalAmount: 100,
    maxWithdrawalAmount: 50000,
    dailyWithdrawalLimit: 50000,
  });
  const [msg, setMsg] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  useEffect(() => {
    if (settings) {
      setForm({
        minWithdrawalAmount: settings.minWithdrawalAmount,
        maxWithdrawalAmount: settings.maxWithdrawalAmount,
        dailyWithdrawalLimit: settings.dailyWithdrawalLimit,
      });
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: adminService.updateSettings,
    onSuccess: () => setMsg('Platform withdrawal settings updated.'),
  });

  const pwMutation = useMutation({
    mutationFn: adminService.changePassword,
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

  if (isLoading) return <Loader label="Loading settings..." />;

  return (
    <div className="space-y-6">
      <PageHeader title="Platform Settings" subtitle="Configure withdrawal limits and payout policies" breadcrumb={['Settings']} />
      {msg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-800">{msg}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate({
            minWithdrawalAmount: Number(form.minWithdrawalAmount),
            maxWithdrawalAmount: Number(form.maxWithdrawalAmount),
            dailyWithdrawalLimit: Number(form.dailyWithdrawalLimit),
          });
        }}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-[#15263B]">Minimum Withdrawal (INR)</label>
          <input
            type="number"
            min={1}
            value={form.minWithdrawalAmount}
            onChange={(e) => setForm({ ...form, minWithdrawalAmount: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#15263B]">Maximum Withdrawal per Request (INR)</label>
          <input
            type="number"
            min={1}
            value={form.maxWithdrawalAmount}
            onChange={(e) => setForm({ ...form, maxWithdrawalAmount: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#15263B]">Daily Withdrawal Limit (INR)</label>
          <input
            type="number"
            min={1}
            value={form.dailyWithdrawalLimit}
            onChange={(e) => setForm({ ...form, dailyWithdrawalLimit: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <Button type="submit" disabled={mutation.isPending}>Save Platform Settings</Button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#15263B]">Security &amp; Change Password</h2>
            <p className="text-xs text-[#64748B]">Update your Super Admin account password</p>
          </div>
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#145A91] hover:underline"
          >
            {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPw ? 'Hide' : 'Show'}
          </button>
        </div>
        {pwMsg && <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-800">{pwMsg}</div>}
        {pwErr && <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2 text-sm text-rose-700">{pwErr}</div>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPwErr('');
            setPwMsg('');
            if (pwForm.newPassword.length < 8) {
              return setPwErr('New password must be at least 8 characters');
            }
            if (pwForm.newPassword !== pwForm.confirmPassword) {
              return setPwErr('New password and confirm password must match');
            }
            pwMutation.mutate(pwForm);
          }}
          className="space-y-3"
        >
          <input
            required
            type={showPw ? 'text' : 'password'}
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type={showPw ? 'text' : 'password'}
            placeholder="New Password (min 8 characters)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type={showPw ? 'text' : 'password'}
            placeholder="Confirm New Password"
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <Button type="submit" disabled={pwMutation.isPending}>
            {pwMutation.isPending ? 'Updating...' : 'Change Password'}
          </Button>
        </form>
      </div>
      </div>
    </div>
  );
}
