import { useEffect, useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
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

  if (isLoading) return <Loader label="Loading settings..." />;

  return (
    <div className="space-y-5 max-w-xl">
      <PageHeader title="Platform Settings" subtitle="Configure withdrawal limits and payout policies" breadcrumb={['Settings']} />
      {msg && <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-800">{msg}</div>}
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
    </div>
  );
}
