import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

export default function PartnersPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    organizationName: '',
    contactPerson: '',
    email: '',
    phone: '',
    businessCategory: '',
    commercialTerms: '',
  });
  const [formError, setFormError] = useState('');

  const { data: partners = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-partners'],
    queryFn: () => adminService.getPartners(),
  });

  const createMutation = useMutation({
    mutationFn: adminService.createPartner,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-partners'] });
      setOpen(false);
      setFormError('');
    },
    onError: (err) => setFormError(err.response?.data?.message || 'Failed to create partner'),
  });

  if (isLoading) return <Loader label="Loading partners..." />;
  if (isError) return <ErrorState message="Failed to load partners" onRetry={refetch} />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Partners</h1>
          <p className="text-sm text-slate-500">Manage partner organizations and commercial terms</p>
        </div>
        <Button onClick={() => setOpen(true)}>+ Add Partner</Button>
      </div>

      {!partners.length ? (
        <EmptyState title="No partners yet" />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Partner ID</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {partners.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.partnerId}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{p.organizationName}</td>
                  <td className="px-4 py-3 text-slate-600">{p.contactPerson}</td>
                  <td className="px-4 py-3 text-slate-600">{p.phone}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} title="Add Partner" onClose={() => setOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate(form);
          }}
          className="space-y-3"
        >
          {formError && <p className="text-sm text-rose-600">{formError}</p>}
          <input
            required
            placeholder="Organization Name"
            value={form.organizationName}
            onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Contact Person"
            value={form.contactPerson}
            onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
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
            placeholder="10-digit Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            placeholder="Commercial Terms (private to Admin)"
            value={form.commercialTerms}
            onChange={(e) => setForm({ ...form, commercialTerms: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            rows={2}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending}>Save</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
