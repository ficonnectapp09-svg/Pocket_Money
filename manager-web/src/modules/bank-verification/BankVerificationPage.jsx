import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { managerService } from '../../services/managerService';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

export default function BankVerificationPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('PENDING');
  const [rejectId, setRejectId] = useState(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['manager-bank-verifications'],
    queryFn: managerService.getBankVerifications,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['manager-bank-verifications'] });
    setRejectId(null);
    setReason('');
    setError('');
  };

  const approveMutation = useMutation({
    mutationFn: managerService.approveBankVerification,
    onSuccess: invalidate,
    onError: (e) => setError(e?.response?.data?.message || 'Approval failed'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reasonText }) => managerService.rejectBankVerification(id, reasonText),
    onSuccess: invalidate,
    onError: (e) => setError(e?.response?.data?.message || 'Rejection failed'),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading bank verification requests...</div>;
  if (isError) return <div className="p-6 text-rose-700">Failed to load requests. <button onClick={refetch} className="underline">Retry</button></div>;

  const list = tab === 'PENDING' ? data?.pending || [] : data?.history || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#15263B]">Bank Details Verification</h1>
          <p className="text-sm text-[#64748B]">Verify new and changed user bank details before enabling withdrawals</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('PENDING')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
              tab === 'PENDING' ? 'bg-[#082B50] text-[#FFC900]' : 'bg-white border border-slate-200 text-[#15263B]'
            }`}
          >
            Pending Requests ({data?.pending?.length || 0})
          </button>
          <button
            onClick={() => setTab('HISTORY')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
              tab === 'HISTORY' ? 'bg-[#082B50] text-[#FFC900]' : 'bg-white border border-slate-200 text-[#15263B]'
            }`}
          >
            Verification History ({data?.history?.length || 0})
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {!list.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No bank verification requests in this tab.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((req) => (
            <div key={req._id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#145A91]">{req.requestId}</span>
                  <span className="mx-2 text-slate-300">•</span>
                  <span className="text-xs font-semibold text-[#082B50]">
                    {req.requestType === 'BANK_CHANGE' ? 'Bank Change Request' : 'New Bank Request'}
                  </span>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-semibold text-[#15263B]">
                    {req.userId?.fullName} ({req.userId?.userId})
                  </p>
                  <p className="text-xs text-[#64748B]">Mobile: {req.userId?.mobile}</p>
                  <p className="text-xs text-[#64748B]">Submitted: {new Date(req.createdAt).toLocaleString('en-IN')}</p>
                </div>

                <div className="rounded-lg bg-[#F5F7FA] p-3 text-xs space-y-1">
                  <p className="font-bold text-[#082B50]">Proposed Bank Details</p>
                  <p>Holder: {req.proposedBankDetails?.accountHolderName}</p>
                  <p>
                    Bank: {req.proposedBankDetails?.bankName} ({req.proposedBankDetails?.accountType})
                  </p>
                  <p>Account: {req.proposedBankDetails?.accountNumberMasked} • IFSC: {req.proposedBankDetails?.ifscCode}</p>
                  {req.proposedBankDetails?.upiId && <p>UPI: {req.proposedBankDetails.upiId}</p>}
                </div>
              </div>

              {req.previousBankDetails?.accountNumberMasked && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                  <span className="font-semibold">Previous Verified Account:</span>{' '}
                  {req.previousBankDetails.bankName} ({req.previousBankDetails.accountNumberMasked}, IFSC {req.previousBankDetails.ifscCode})
                </div>
              )}

              {req.rejectionReason && (
                <p className="text-xs text-rose-700 font-medium">Rejection Reason: {req.rejectionReason}</p>
              )}

              {req.status === 'Pending Review' && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <Button
                    disabled={approveMutation.isPending}
                    onClick={() => approveMutation.mutate(req._id)}
                  >
                    Approve & Activate
                  </Button>
                  {rejectId === req._id ? (
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      <input
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Mandatory rejection reason..."
                        className="flex-1 min-w-[200px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <Button
                        variant="danger"
                        disabled={rejectMutation.isPending || !reason.trim()}
                        onClick={() => rejectMutation.mutate({ id: req._id, reasonText: reason.trim() })}
                      >
                        Confirm Reject
                      </Button>
                      <button onClick={() => setRejectId(null)} className="text-xs text-slate-500 underline">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <Button variant="danger" onClick={() => setRejectId(req._id)}>
                      Reject
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
