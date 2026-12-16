import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

export default function SubcategoriesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ categoryId: '', name: '', description: '' });
  const [formError, setFormError] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminService.getCategories,
  });

  const { data: subcategories = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-subcategories'],
    queryFn: () => adminService.getSubcategories(),
  });

  const createMutation = useMutation({
    mutationFn: adminService.createSubcategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-subcategories'] });
      setOpen(false);
      setForm({ categoryId: '', name: '', description: '' });
      setFormError('');
    },
    onError: (err) => setFormError(err.response?.data?.message || 'Failed to create subcategory'),
  });

  if (isLoading) return <Loader label="Loading subcategories..." />;
  if (isError) return <ErrorState message="Failed to load subcategories" onRetry={refetch} />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Subcategories</h1>
          <p className="text-sm text-slate-500">Link subcategories to parent business categories</p>
        </div>
        <Button onClick={() => setOpen(true)}>+ Add Subcategory</Button>
      </div>

      {!subcategories.length ? (
        <EmptyState title="No subcategories yet" />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Parent Category</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subcategories.map((sub) => (
                <tr key={sub._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{sub.name}</td>
                  <td className="px-4 py-3 text-slate-600">{sub.categoryId?.name || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={sub.isActive} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} title="Create Subcategory" onClose={() => setOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate(form);
          }}
          className="space-y-4"
        >
          {formError && <p className="text-sm text-rose-600">{formError}</p>}
          <div>
            <label className="block text-xs font-medium text-slate-700">Parent Category</label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Subcategory Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending}>Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
