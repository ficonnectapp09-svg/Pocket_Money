import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { managerService } from '../../services/managerService';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

export default function LeadDetailPage() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [checklist, setChecklist] = useState({
    genuineCustomer: false,
    validContact: false,
    customerInterest: false,
    projectEligible: false,
    consentConfirmed: false,
  });
  const [remarks, setRemarks] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [actionError, setActionError] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['manager-lead-detail', id],
    queryFn: () => managerService.getLeadDetail(id),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['manager-lead-detail', id] });
    qc.invalidateQueries({ queryKey: ['manager-leads'] });
    qc.invalidateQueries({ queryKey: ['manager-dashboard'] });
    setActionError('');
  };

  const startMutation = useMutation({
    mutationFn: () => managerService.startVerification(id, { internalNotes }),
    onSuccess: invalidate,
    onError: (err) => setActionError(err.response?.data?.message || 'Action failed'),
  });

  const approveMutation = useMutation({
    mutationFn: () => managerService.approveLead(id, { ...checklist, remarks, internalNotes }),
    onSuccess: invalidate,
    onError: (err) => setActionError(err.response?.data?.message || 'Approval failed'),
  });

  const rejectMutation = useMutation({
    mutationFn: () => managerService.rejectLead(id, { reason: remarks, internalNotes }),
    onSuccess: invalidate,
    onError: (err) => setActionError(err.response?.data?.message || 'Rejection failed'),
  });

  const duplicateMutation = useMutation({
    mutationFn: () => managerService.markDuplicate(id, { duplicateReason: remarks, notes: internalNotes }),
    onSuccess: invalidate,
    onError: (err) => setActionError(err.response?.data?.message || 'Duplicate marking failed'),
  });

  const requestInfoMutation = useMutation({
    mutationFn: () => managerService.requestInfo(id, { message: remarks, internalNotes }),
    onSuccess: invalidate,
    onError: (err) => setActionError(err.response?.data?.message || 'Request failed'),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading lead details...</div>;
  if (isError) return <div className="p-6 text-rose-700">Failed to load lead. <button onClick={refetch} className="underline">Retry</button></div>;

  const { lead } = data;
  const allChecked = Object.values(checklist).every(Boolean);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs text-slate-500">{lead.leadId}</p>
              <h1 className="text-xl font-bold text-slate-900">{lead.customer?.fullName}</h1>
            </div>
            <StatusBadge status={lead.status} />
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm pt-3 border-t border-slate-100">
            <div><span className="text-slate-500">Mobile:</span> {lead.customer?.mobile}</div>
            <div><span className="text-slate-500">Email:</span> {lead.customer?.email || '—'}</div>
            <div><span className="text-slate-500">Location:</span> {lead.customer?.city}, {lead.customer?.state} ({lead.customer?.pincode})</div>
            <div><span className="text-slate-500">Project:</span> {lead.projectId?.name}</div>
            <div><span className="text-slate-500">Category:</span> {lead.categoryId?.name}</div>
            <div><span className="text-slate-500">Consent:</span> {lead.consent?.obtained ? 'Confirmed' : 'Missing'}</div>
            <div><span className="text-slate-500">Reward Snapshot:</span> {lead.rewardSnapshot ? `₹${lead.rewardSnapshot.amount}` : '—'}</div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#F5F7FA] p-4 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#082B50]">Referral Information</h2>
            {lead.userId ? (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">Referred By:</span> <span className="font-semibold text-[#15263B]">{lead.userId.fullName}</span></div>
                <div><span className="text-slate-500">User ID:</span> <span className="font-mono text-xs">{lead.userId.userId || '—'}</span></div>
                <div><span className="text-slate-500">Mobile:</span> {lead.userId.mobile || '—'}</div>
                <div><span className="text-slate-500">Email:</span> {lead.userId.email || '—'}</div>
                <div><span className="text-slate-500">Referral Code:</span> <span className="font-mono text-xs">{lead.userId.ownReferralCode || '—'}</span></div>
                <div><span className="text-slate-500">Submitted At:</span> {new Date(lead.createdAt).toLocaleString('en-IN')}</div>
              </div>
            ) : (
              <p className="text-xs text-amber-700 font-medium">Legacy / Unattributed Referral (no submitting user reference recorded).</p>
            )}
          </div>

          {lead.customer?.description && (
            <div className="pt-3 border-t border-slate-100 text-sm">
              <p className="font-medium text-slate-700">Description</p>
              <p className="text-slate-600 mt-1">{lead.customer.description}</p>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Status Timeline</h2>
          <ul className="space-y-3 text-sm">
            {(lead.statusHistory || []).map((item, idx) => (
              <li key={idx} className="flex items-start justify-between border-l-2 border-teal-500 pl-3">
                <div>
                  <p className="font-medium text-slate-900">{item.status}</p>
                  <p className="text-xs text-slate-500">{item.remarks}</p>
                </div>
                <span className="text-xs text-slate-400">{new Date(item.timestamp).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 h-fit">
        <h2 className="text-base font-semibold text-slate-900">Verification Panel</h2>
        {actionError && <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded">{actionError}</p>}

        <Button variant="secondary" className="w-full" onClick={() => startMutation.mutate()}>
          Start Verification
        </Button>

        <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
          <p className="font-semibold text-slate-700">Approval Checklist</p>
          {[
            ['genuineCustomer', 'Genuine customer verified'],
            ['validContact', 'Valid contact information'],
            ['customerInterest', 'Customer interest confirmed'],
            ['projectEligible', 'Meets project eligibility'],
            ['consentConfirmed', 'Customer consent verified'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={checklist[key]}
                onChange={(e) => setChecklist({ ...checklist, [key]: e.target.checked })}
              />
              {label}
            </label>
          ))}
        </div>

        <textarea
          placeholder="Public remarks / rejection reason / info request..."
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          placeholder="Internal Manager notes (never shown to users)..."
          value={internalNotes}
          onChange={(e) => setInternalNotes(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <div className="space-y-2">
          <Button
            className="w-full"
            disabled={!allChecked || !remarks.trim()}
            onClick={() => approveMutation.mutate()}
          >
            Approve Lead
          </Button>
          <Button
            variant="warning"
            className="w-full"
            disabled={!remarks.trim()}
            onClick={() => requestInfoMutation.mutate()}
          >
            Request Additional Info
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            disabled={!remarks.trim()}
            onClick={() => duplicateMutation.mutate()}
          >
            Mark Duplicate
          </Button>
          <Button
            variant="danger"
            className="w-full"
            disabled={!remarks.trim()}
            onClick={() => rejectMutation.mutate()}
          >
            Reject Lead
          </Button>
        </div>
      </div>
    </div>
  );
}
