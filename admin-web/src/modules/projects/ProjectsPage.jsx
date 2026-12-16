import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { adminService } from '../../services/adminService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

const EMPTY_FORM = {
  projectCode: '',
  name: '',
  categoryId: '',
  partnerId: '',
  rewardAmount: '',
  description: '',
  eligibilityConditions: '',
  status: 'Draft',
};

export default function ProjectsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const { data: categories = [] } = useQuery({ queryKey: ['admin-categories'], queryFn: adminService.getCategories });
  const { data: partners = [] } = useQuery({ queryKey: ['admin-partners'], queryFn: () => adminService.getPartners() });

  const { data: projectRes, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => adminService.getProjects(),
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? adminService.updateProject(editing._id, payload) : adminService.createProject(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-projects'] });
      qc.invalidateQueries({ queryKey: ['admin-rewards'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      setOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      setFormError('');
    },
    onError: (err) => setFormError(err.response?.data?.message || 'Failed to save project'),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      projectCode: p.projectCode || '',
      name: p.name || '',
      categoryId: p.categoryId?._id || p.categoryId || '',
      partnerId: p.partnerId?._id || p.partnerId || '',
      rewardAmount:
        p.effectiveReward?.amount !== undefined && p.effectiveReward?.amount !== null
          ? String(p.effectiveReward.amount)
          : '',
      description: p.description || '',
      eligibilityConditions: p.eligibilityConditions || '',
      status: p.status || 'Draft',
    });
    setFormError('');
    setOpen(true);
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.updateProjectStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-projects'] }),
  });

  if (isLoading) return <Loader label="Loading projects..." />;
  if (isError) return <ErrorState message="Failed to load projects" onRetry={refetch} />;

  const projects = projectRes?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500">Only Active projects accept new user leads</p>
        </div>
        <Button onClick={openCreate}>+ Create Project</Button>
      </div>

      {!projects.length ? (
        <EmptyState title="No projects yet" description="Create a project and configure its reward." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Effective Reward</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.projectCode}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                  <td className="px-4 py-3 text-slate-600">{p.categoryId?.name || '—'}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {p.effectiveReward ? `₹${p.effectiveReward.amount}` : 'Not configured'}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <select
                        value={p.status}
                        onChange={(e) => statusMutation.mutate({ id: p._id, status: e.target.value })}
                        className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      >
                        {['Draft', 'Active', 'Paused', 'Completed', 'Archived'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} title={editing ? 'Edit Project' : 'Create Project'} onClose={() => setOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const payload = {
              projectCode: form.projectCode,
              name: form.name,
              categoryId: form.categoryId,
              partnerId: form.partnerId || null,
              description: form.description,
              eligibilityConditions: form.eligibilityConditions,
              rewardAmount: form.rewardAmount !== '' ? Number(form.rewardAmount) : null,
            };
            if (!editing) payload.status = form.status;
            saveMutation.mutate(payload);
          }}
          className="space-y-3"
        >
          {formError && <p className="text-sm text-rose-600">{formError}</p>}
          <input
            required
            disabled={Boolean(editing)}
            placeholder="Project Code (e.g. BANK-SAV-01)"
            value={form.projectCode}
            onChange={(e) => setForm({ ...form, projectCode: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-500"
          />
          <input
            required
            placeholder="Project Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            required
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Select Category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select
            value={form.partnerId}
            onChange={(e) => setForm({ ...form, partnerId: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Optional Partner</option>
            {partners.map((pt) => <option key={pt._id} value={pt._id}>{pt.organizationName}</option>)}
          </select>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Amount per Candidate / Referral Reward (₹)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 500"
              value={form.rewardAmount}
              onChange={(e) => setForm({ ...form, rewardAmount: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            rows={2}
          />
          <textarea
            placeholder="Eligibility Conditions"
            value={form.eligibilityConditions}
            onChange={(e) => setForm({ ...form, eligibilityConditions: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            rows={2}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {editing ? 'Save Changes' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
