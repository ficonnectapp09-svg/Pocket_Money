import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Eye,
  Image as ImageIcon,
  Monitor,
  PauseCircle,
  Plus,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { adminService } from '../../services/adminService';

const EMPTY_FORM = {
  title: '',
  description: '',
  desktopImageUrl: '',
  mobileImageUrl: '',
  actionLabel: '',
  actionType: 'NONE',
  projectId: '',
  targetUrl: '',
  priority: 0,
  targetAudience: 'ALL',
  startDate: '',
  endDate: '',
  status: 'Active',
};

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function toLocalDatetimeInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function BannersPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [previewBanner, setPreviewBanner] = useState(null);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errorMsg, setErrorMsg] = useState('');
  const [uploadingField, setUploadingField] = useState('');

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ['admin-banners', statusFilter],
    queryFn: () => adminService.getBanners({ status: statusFilter }),
  });

  const { data: projectsRes } = useQuery({
    queryKey: ['admin-projects-filter'],
    queryFn: () => adminService.getProjects({ limit: 100 }),
  });
  const projects = projectsRes?.data || [];

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingId ? adminService.updateBanner(editingId, payload) : adminService.createBanner(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      setModalOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setErrorMsg('');
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to save banner');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.updateBannerStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-banners'] }),
  });

  const reorderMutation = useMutation({
    mutationFn: (orders) => adminService.reorderBanners(orders),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-banners'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminService.deleteBanner(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-banners'] }),
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, priority: banners.length });
    setErrorMsg('');
    setPreviewMode('desktop');
    setModalOpen(true);
  };

  const handleOpenEdit = (banner) => {
    setEditingId(banner._id);
    setForm({
      title: banner.title || '',
      description: banner.description || '',
      desktopImageUrl: banner.desktopImageUrl || '',
      mobileImageUrl: banner.mobileImageUrl || '',
      actionLabel: banner.actionLabel || '',
      actionType: banner.actionType || 'NONE',
      projectId: banner.projectId?._id || banner.projectId || '',
      targetUrl: banner.targetUrl || '',
      priority: banner.priority ?? 0,
      targetAudience: banner.targetAudience || 'ALL',
      startDate: toLocalDatetimeInput(banner.startDate),
      endDate: toLocalDatetimeInput(banner.endDate),
      status: banner.status || 'Active',
    });
    setErrorMsg('');
    setPreviewMode('desktop');
    setModalOpen(true);
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Only JPEG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Banner image size must be 5 MB or less.');
      return;
    }
    setErrorMsg('');
    setUploadingField(field);
    try {
      const uploaded = await adminService.uploadBannerImage(file);
      setForm((prev) => ({ ...prev, [field]: uploaded.url || uploaded.path }));
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploadingField('');
    }
  };

  const handleMove = (index, direction) => {
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= banners.length) return;
    const updated = [...banners];
    const [moved] = updated.splice(index, 1);
    updated.splice(swapIdx, 0, moved);
    reorderMutation.mutate(updated.map((b, idx) => ({ id: b._id, priority: idx })));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!form.title.trim()) return setErrorMsg('Banner title is required.');
    if (!form.desktopImageUrl.trim()) return setErrorMsg('Desktop banner image is required.');
    if (form.actionType === 'PROJECT' && !form.projectId) {
      return setErrorMsg('Please select an associated project.');
    }
    if (
      (form.actionType === 'INTERNAL_ROUTE' || form.actionType === 'EXTERNAL_URL') &&
      !form.targetUrl.trim()
    ) {
      return setErrorMsg('Please enter a valid target URL or path.');
    }

    const payload = {
      ...form,
      priority: Number(form.priority) || 0,
      projectId: form.actionType === 'PROJECT' ? form.projectId : null,
      startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
      endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
    };
    saveMutation.mutate(payload);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Advertisement Banners</h1>
          <p className="text-sm text-[#64748B]">
            Manage dynamic Home carousel banners synced across User Website and Mobile App
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#061830] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0B2952] transition cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#FFCC00]" /> Add Banner
        </button>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'Active', 'Inactive', 'Archived'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
              statusFilter === s
                ? 'bg-[#061830] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {s === 'ALL' ? 'All Banners' : s}
          </button>
        ))}
      </div>

      {/* Banners List */}
      {isLoading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading banners...</div>
      ) : !banners.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No advertisement banners found</p>
          <p className="mt-1 text-xs text-slate-500">Create your first banner to display on the User Home page.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {banners.map((b, idx) => (
            <div
              key={b._id}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4 shadow-2xs"
            >
              <img
                src={b.desktopImageUrl}
                alt={b.title}
                className="h-28 w-full lg:w-64 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    Priority #{b.priority ?? idx}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      b.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : b.status === 'Inactive'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {b.status}
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                    Audience: {b.targetAudience}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 truncate">{b.title}</h3>
                {b.description && <p className="text-xs text-slate-600 line-clamp-2">{b.description}</p>}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-1">
                  <span>Action: {b.actionType}</span>
                  {b.projectId?.name && <span>Project: {b.projectId.name}</span>}
                  {b.startDate && <span>From: {new Date(b.startDate).toLocaleString('en-IN')}</span>}
                  {b.endDate && <span>Until: {new Date(b.endDate).toLocaleString('en-IN')}</span>}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0 || reorderMutation.isPending}
                  title="Move Up"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === banners.length - 1 || reorderMutation.isPending}
                  title="Move Down"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewBanner(b);
                    setPreviewMode('desktop');
                  }}
                  title="Preview Banner"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(b)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                {b.status === 'Active' ? (
                  <button
                    type="button"
                    onClick={() => statusMutation.mutate({ id: b._id, status: 'Inactive' })}
                    className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 hover:bg-amber-100 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <PauseCircle className="h-3.5 w-3.5" /> Deactivate
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => statusMutation.mutate({ id: b._id, status: 'Active' })}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Activate
                  </button>
                )}
                {b.status !== 'Archived' && (
                  <button
                    type="button"
                    onClick={() => statusMutation.mutate({ id: b._id, status: 'Archived' })}
                    title="Archive"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Archive className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete banner "${b.title}" permanently?`)) {
                      deleteMutation.mutate(b._id);
                    }
                  }}
                  title="Delete"
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingId ? 'Edit Advertisement Banner' : 'Create Advertisement Banner'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">Banner Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    placeholder="e.g., Earn ₹500 on Every Loan Referral"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">Description</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    placeholder="Short promotional subtitle..."
                  />
                </div>

                {/* Desktop Image */}
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Desktop Banner Image * (Rec: 1440×480)
                  </label>
                  <input
                    type="text"
                    required
                    value={form.desktopImageUrl}
                    onChange={(e) => setForm({ ...form, desktopImageUrl: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                    placeholder="https://... or upload below"
                  />
                  <label className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === 'desktopImageUrl' ? 'Uploading...' : 'Upload Desktop Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleImageUpload('desktopImageUrl', e.target.files?.[0])}
                    />
                  </label>
                </div>

                {/* Mobile Image */}
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Mobile Banner Image (Rec: 1080×540)
                  </label>
                  <input
                    type="text"
                    value={form.mobileImageUrl}
                    onChange={(e) => setForm({ ...form, mobileImageUrl: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                    placeholder="Optional (falls back to desktop image)"
                  />
                  <label className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === 'mobileImageUrl' ? 'Uploading...' : 'Upload Mobile Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleImageUpload('mobileImageUrl', e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Action Type</label>
                  <select
                    value={form.actionType}
                    onChange={(e) => setForm({ ...form, actionType: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
                  >
                    <option value="NONE">None (Display Only)</option>
                    <option value="PROJECT">Open Project</option>
                    <option value="INTERNAL_ROUTE">Internal Page</option>
                    <option value="EXTERNAL_URL">External URL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Action Button Label</label>
                  <input
                    type="text"
                    value={form.actionLabel}
                    onChange={(e) => setForm({ ...form, actionLabel: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    placeholder="e.g., Refer Now"
                  />
                </div>

                {form.actionType === 'PROJECT' && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700">Associated Project *</label>
                    <select
                      value={form.projectId}
                      onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
                    >
                      <option value="">Select a project...</option>
                      {projects.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} ({p.projectCode}) - {p.status}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {(form.actionType === 'INTERNAL_ROUTE' || form.actionType === 'EXTERNAL_URL') && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700">
                      {form.actionType === 'INTERNAL_ROUTE' ? 'Internal Path (e.g., /projects)' : 'External URL (https://...)'}
                    </label>
                    <input
                      type="text"
                      value={form.targetUrl}
                      onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                      placeholder={form.actionType === 'INTERNAL_ROUTE' ? '/projects' : 'https://example.com'}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700">Target Audience</label>
                  <select
                    value={form.targetAudience}
                    onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
                  >
                    <option value="ALL">All Users</option>
                    <option value="GUEST">Guest Users Only</option>
                    <option value="AUTHENTICATED">Authenticated Users Only</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">Priority</label>
                    <input
                      type="number"
                      min={0}
                      value={form.priority}
                      onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Start Date & Time</label>
                  <input
                    type="datetime-local"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">End Date & Time</label>
                  <input
                    type="datetime-local"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Live Preview */}
              {form.desktopImageUrl && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Live Preview</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewMode('desktop')}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          previewMode === 'desktop' ? 'bg-[#061830] text-white' : 'bg-white text-slate-600'
                        }`}
                      >
                        <Monitor className="h-3.5 w-3.5" /> Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode('mobile')}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          previewMode === 'mobile' ? 'bg-[#061830] text-white' : 'bg-white text-slate-600'
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" /> Mobile
                      </button>
                    </div>
                  </div>
                  <div
                    className={`relative overflow-hidden rounded-xl bg-[#08243D] mx-auto ${
                      previewMode === 'mobile' ? 'max-w-[340px] aspect-[2/1]' : 'w-full aspect-[3/1]'
                    }`}
                  >
                    <img
                      src={
                        previewMode === 'mobile' && form.mobileImageUrl
                          ? form.mobileImageUrl
                          : form.desktopImageUrl
                      }
                      alt={form.title || 'Preview'}
                      className="h-full w-full object-cover opacity-85"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#08243D]/85 via-[#08243D]/45 to-transparent p-4 flex flex-col justify-end">
                      <p className="text-sm sm:text-base font-extrabold text-white">{form.title}</p>
                      {form.description && (
                        <p className="text-xs text-slate-200 line-clamp-2 mt-0.5">{form.description}</p>
                      )}
                      {form.actionLabel && (
                        <span className="mt-2 self-start rounded-full bg-[#FFCC00] px-3 py-1 text-xs font-extrabold text-[#08243D]">
                          {form.actionLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="rounded-xl bg-[#061830] px-5 py-2 text-sm font-bold text-white hover:bg-[#0B2952] disabled:opacity-50 cursor-pointer"
                >
                  {saveMutation.isPending ? 'Saving...' : editingId ? 'Update Banner' : 'Publish Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Preview Modal */}
      {previewBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">{previewBanner.title}</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    previewMode === 'desktop' ? 'bg-[#061830] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    previewMode === 'mobile' ? 'bg-[#061830] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewBanner(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div
              className={`relative overflow-hidden rounded-xl bg-[#08243D] mx-auto ${
                previewMode === 'mobile' ? 'max-w-[340px] aspect-[2/1]' : 'w-full aspect-[3/1]'
              }`}
            >
              <img
                src={
                  previewMode === 'mobile' && previewBanner.mobileImageUrl
                    ? previewBanner.mobileImageUrl
                    : previewBanner.desktopImageUrl
                }
                alt={previewBanner.title}
                className="h-full w-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#08243D]/85 via-[#08243D]/45 to-transparent p-5 flex flex-col justify-end">
                <p className="text-base font-extrabold text-white">{previewBanner.title}</p>
                {previewBanner.description && (
                  <p className="text-xs text-slate-200 mt-1">{previewBanner.description}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
