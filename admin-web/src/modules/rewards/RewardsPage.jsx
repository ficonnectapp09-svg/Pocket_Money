import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

export default function RewardsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    level: 'PROJECT',
    categoryId: '',
    projectId: '',
    rewardType: 'FIXED',
    amount: '',
    minEligibilityNote: '',
  });
  const [formError, setFormError] = useState('');

  const { data: rewards = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-rewards'],
    queryFn: adminService.getRewards,
  });

  const { data: categories = [] } = useQuery({ queryKey: ['admin-categories'], queryFn: adminService.getCategories });
  const { data: projectsRes } = useQuery({ queryKey: ['admin-projects'], queryFn: () => adminService.getProjects() });
  const projects = projectsRes?.data || [];

  const createMutation = useMutation({
    mutationFn: adminService.createReward,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-rewards'] });
      setOpen(false);
      setFormError('');
    },
    onError: (err) => setFormError(err.response?.data?.message || 'Failed to save reward'),
  });

  if (isLoading) return <Loader label="Loading dynamic rewards..." />;
  if (isError) return <ErrorState message="Failed to load reward configurations" onRetry={refetch} />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Dynamic Rewards</h1>
          <p className="text-sm text-slate-500">Precedence: Project &gt; Category</p>
        </div>
        <Button onClick={() => setOpen(true)}>+ Configure Reward</Button>
      </div>

      {!rewards.length ? (
        <EmptyState title="No reward configurations yet" />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Version</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rewards.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{r.level}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {r.projectId?.name || r.categoryId?.name || '—'}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">₹{r.amount}</td>
                  <td className="px-4 py-3 text-slate-500">v{r.version}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.isActive} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} title="Configure Dynamic Reward" onClose={() => setOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({
              level: form.level,
              categoryId: form.level === 'CATEGORY' ? form.categoryId : null,
              projectId: form.level === 'PROJECT' ? form.projectId : null,
              rewardType: form.rewardType,
              amount: Number(form.amount),
              minEligibilityNote: form.minEligibilityNote,
            });
          }}
          className="space-y-3"
        >
          {formError && <p className="text-sm text-rose-600">{formError}</p>}
          <select
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="PROJECT">Project Level</option>
            <option value="CATEGORY">Category Default Level</option>
          </select>

          {form.level === 'CATEGORY' && (
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select Category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          )}

          {form.level === 'PROJECT' && (
            <select
              required
              value={form.projectId}
              onChange={(e) => setForm({ ...form, projectId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select Project</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          )}

          <input
            required
            type="number"
            min={0}
            placeholder="Reward Amount (INR)"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Eligibility Note"
            value={form.minEligibilityNote}
            onChange={(e) => setForm({ ...form, minEligibilityNote: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending}>Save Reward</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
