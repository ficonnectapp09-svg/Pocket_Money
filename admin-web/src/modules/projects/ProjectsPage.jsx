import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { adminService } from '../../services/adminService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

const EMPTY_CRITERIA = {
  minAge: '',
  maxAge: '',
  education: '',
  experience: '',
  locationsText: '',
  skillsText: '',
  documentsText: '',
  customCriteria: [],
};

const EMPTY_FORM = {
  projectCode: '',
  name: '',
  partnerId: '',
  imageUrl: '',
  rewardAmount: '',
  description: '',
  eligibilityConditions: '',
  referralInstructions: '',
  eligibilityCriteria: EMPTY_CRITERIA,
  status: 'Active',
};

export default function ProjectsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);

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
    const ec = p.eligibilityCriteria || {};
    setEditing(p);
    setForm({
      projectCode: p.projectCode || '',
      name: p.name || '',
      partnerId: p.partnerId?._id || p.partnerId || '',
      imageUrl: p.imageUrl || '',
      rewardAmount:
        p.effectiveReward?.amount !== undefined && p.effectiveReward?.amount !== null
          ? String(p.effectiveReward.amount)
          : '',
      description: p.description || '',
      eligibilityConditions: p.eligibilityConditions || '',
      referralInstructions: p.referralInstructions || '',
      eligibilityCriteria: {
        minAge: ec.minAge != null ? String(ec.minAge) : '',
        maxAge: ec.maxAge != null ? String(ec.maxAge) : '',
        education: ec.education || '',
        experience: ec.experience || '',
        locationsText: Array.isArray(ec.locations) ? ec.locations.join(', ') : '',
        skillsText: Array.isArray(ec.skills) ? ec.skills.join(', ') : '',
        documentsText: Array.isArray(ec.documents) ? ec.documents.join(', ') : '',
        customCriteria: Array.isArray(ec.customCriteria) ? ec.customCriteria : [],
      },
      status: p.status || 'Draft',
    });
    setFormError('');
    setOpen(true);
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return setFormError('Logo must be JPEG, PNG, or WEBP');
    }
    if (file.size > 5 * 1024 * 1024) {
      return setFormError('Logo size must be 5 MB or less');
    }
    setFormError('');
    setUploadingLogo(true);
    try {
      const res = await adminService.uploadProjectLogo(file);
      setForm((prev) => ({ ...prev, imageUrl: res.url || res.path }));
    } catch (err) {
      setFormError(err.response?.data?.message || 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
    }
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
            const ec = form.eligibilityCriteria || EMPTY_CRITERIA;
            const splitCsv = (s) =>
              String(s || '')
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean);
            const payload = {
              projectCode: form.projectCode,
              name: form.name,
              partnerId: form.partnerId || null,
              imageUrl: form.imageUrl || '',
              description: form.description,
              eligibilityConditions: form.eligibilityConditions,
              referralInstructions: form.referralInstructions || '',
              eligibilityCriteria: {
                minAge: ec.minAge !== '' ? Number(ec.minAge) : null,
                maxAge: ec.maxAge !== '' ? Number(ec.maxAge) : null,
                education: ec.education || '',
                experience: ec.experience || '',
                locations: splitCsv(ec.locationsText),
                skills: splitCsv(ec.skillsText),
                documents: splitCsv(ec.documentsText),
                customCriteria: (ec.customCriteria || [])
                  .filter((c) => c.label && c.label.trim())
                  .map((c, idx) => ({
                    ...c,
                    label: c.label.trim(),
                    key: c.key || `crit_${idx + 1}`,
                    sortOrder: idx,
                  })),
              },
              rewardAmount: form.rewardAmount !== '' ? Number(form.rewardAmount) : null,
              status: form.status,
            };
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
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Project Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {['Active', 'Draft', 'Paused', 'Completed', 'Archived'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            rows={2}
          />
          <textarea
            placeholder="Eligibility Conditions Summary"
            value={form.eligibilityConditions}
            onChange={(e) => setForm({ ...form, eligibilityConditions: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            rows={2}
          />
          <textarea
            placeholder="Referral Instructions (optional)"
            value={form.referralInstructions}
            onChange={(e) => setForm({ ...form, referralInstructions: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            rows={2}
          />

          {/* Project Logo Upload */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <p className="text-xs font-bold text-slate-700">Project Logo</p>
            <div className="flex items-center gap-3">
              {form.imageUrl && (
                <img
                  src={form.imageUrl}
                  alt="Project Logo"
                  className="h-12 w-12 rounded-xl object-cover border border-slate-200 bg-white"
                />
              )}
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploadingLogo ? 'Uploading...' : form.imageUrl ? 'Replace Logo' : 'Upload Logo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                />
              </label>
              {form.imageUrl && (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                  className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* Structured Candidate Eligibility */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
            <p className="text-xs font-bold text-slate-700">Candidate Eligibility Criteria</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={14}
                max={100}
                placeholder="Min Age (e.g. 18)"
                value={form.eligibilityCriteria.minAge}
                onChange={(e) =>
                  setForm({
                    ...form,
                    eligibilityCriteria: { ...form.eligibilityCriteria, minAge: e.target.value },
                  })
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                min={14}
                max={100}
                placeholder="Max Age (e.g. 45)"
                value={form.eligibilityCriteria.maxAge}
                onChange={(e) =>
                  setForm({
                    ...form,
                    eligibilityCriteria: { ...form.eligibilityCriteria, maxAge: e.target.value },
                  })
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                placeholder="Education (e.g. Any Graduate)"
                value={form.eligibilityCriteria.education}
                onChange={(e) =>
                  setForm({
                    ...form,
                    eligibilityCriteria: { ...form.eligibilityCriteria, education: e.target.value },
                  })
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                placeholder="Experience (e.g. 0-2 years)"
                value={form.eligibilityCriteria.experience}
                onChange={(e) =>
                  setForm({
                    ...form,
                    eligibilityCriteria: { ...form.eligibilityCriteria, experience: e.target.value },
                  })
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <input
              placeholder="Eligible Locations (comma-separated)"
              value={form.eligibilityCriteria.locationsText}
              onChange={(e) =>
                setForm({
                  ...form,
                  eligibilityCriteria: { ...form.eligibilityCriteria, locationsText: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              placeholder="Required Documents (comma-separated, e.g. PAN, Aadhaar)"
              value={form.eligibilityCriteria.documentsText}
              onChange={(e) =>
                setForm({
                  ...form,
                  eligibilityCriteria: { ...form.eligibilityCriteria, documentsText: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />

            {/* Custom Criteria Builder */}
            <div className="pt-1 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-600">Custom Criteria</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      eligibilityCriteria: {
                        ...prev.eligibilityCriteria,
                        customCriteria: [
                          ...(prev.eligibilityCriteria.customCriteria || []),
                          {
                            key: `crit_${Date.now()}`,
                            label: '',
                            type: 'text',
                            required: true,
                            options: [],
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:underline cursor-pointer"
                >
                  <Plus className="h-3 w-3" /> Add Criterion
                </button>
              </div>
              {(form.eligibilityCriteria.customCriteria || []).map((c, idx) => (
                <div key={c.key || idx} className="flex items-center gap-1.5">
                  <input
                    placeholder="Criterion label"
                    value={c.label}
                    onChange={(e) => {
                      const next = [...form.eligibilityCriteria.customCriteria];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setForm({
                        ...form,
                        eligibilityCriteria: { ...form.eligibilityCriteria, customCriteria: next },
                      });
                    }}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                  <select
                    value={c.type}
                    onChange={(e) => {
                      const next = [...form.eligibilityCriteria.customCriteria];
                      next[idx] = { ...next[idx], type: e.target.value };
                      setForm({
                        ...form,
                        eligibilityCriteria: { ...form.eligibilityCriteria, customCriteria: next },
                      });
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="boolean">Yes/No</option>
                    <option value="date">Date</option>
                    <option value="document">Document</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const next = form.eligibilityCriteria.customCriteria.filter((_, i) => i !== idx);
                      setForm({
                        ...form,
                        eligibilityCriteria: { ...form.eligibilityCriteria, customCriteria: next },
                      });
                    }}
                    className="text-rose-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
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
