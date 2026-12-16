import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services/userService';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

export default function LeadDetailPage() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [remarks, setRemarks] = useState('');

  const { data: lead, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-lead-detail', id],
    queryFn: () => userService.getLeadById(id),
  });

  const infoMutation = useMutation({
    mutationFn: () => userService.provideLeadInfo(id, { remarks }),
    onSuccess: () => {
      setRemarks('');
      qc.invalidateQueries({ queryKey: ['my-lead-detail', id] });
      qc.invalidateQueries({ queryKey: ['my-leads'] });
    },
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading lead...</div>;
  if (isError) return <div className="p-6 text-rose-700">Failed to load lead. <button onClick={refetch} className="underline">Retry</button></div>;

  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-xs text-slate-500">{lead.leadId}</p>
            <h1 className="text-xl font-bold text-slate-900">{lead.customer?.fullName}</h1>
          </div>
          <StatusBadge status={lead.status} />
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm pt-3 border-t border-slate-100">
          <div><span className="text-slate-500">Project:</span> {lead.projectId?.name}</div>
          <div><span className="text-slate-500">Reward Snapshot:</span> {lead.rewardSnapshot ? `₹${lead.rewardSnapshot.amount}` : '—'}</div>
          <div><span className="text-slate-500">Reward Credited:</span> {lead.rewardCredited ? 'Yes' : 'No'}</div>
          <div><span className="text-slate-500">Location:</span> {lead.customer?.city}, {lead.customer?.state}</div>
        </div>

        {lead.publicRemarks && (
          <div className="rounded-lg bg-slate-50 p-3 text-sm">
            <span className="font-medium text-slate-800">Remarks:</span> {lead.publicRemarks}
          </div>
        )}

        {lead.status === 'Additional Information Required' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              infoMutation.mutate();
            }}
            className="pt-4 border-t border-slate-100 space-y-3"
          >
            <p className="text-sm font-semibold text-purple-800">Additional Information Requested</p>
            <textarea
              required
              placeholder="Provide the requested customer details..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <Button type="submit" disabled={infoMutation.isPending}>Submit Information</Button>
          </form>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Status History</h2>
        <ul className="space-y-2 text-sm">
          {(lead.statusHistory || []).map((h, i) => (
            <li key={i} className="flex justify-between border-l-2 border-emerald-500 pl-3">
              <div>
                <p className="font-medium text-slate-900">{h.status}</p>
                <p className="text-xs text-slate-500">{h.remarks}</p>
              </div>
              <span className="text-xs text-slate-400">{new Date(h.timestamp).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
