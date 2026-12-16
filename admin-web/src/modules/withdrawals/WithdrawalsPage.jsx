import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

export default function WithdrawalsPage() {
  const qc = useQueryClient();
  const [searchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setStatusFilter(searchParams.get('status') || '');
  }, [searchParams]);
  const [payForm, setPayForm] = useState({
    paymentMethod: 'BANK_TRANSFER',
    utrOrReference: '',
    paymentDate: new Date().toISOString().slice(0, 10),
    proofUrl: '',
    notes: '',
    transferConfirmed: false,
  });
  const [error, setError] = useState('');

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-withdrawals', statusFilter],
    queryFn: () => adminService.getWithdrawals({ status: statusFilter || undefined }),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-withdrawals'] });
    setSelected(null);
    setError('');
  };

  const approveMutation = useMutation({ mutationFn: adminService.approveWithdrawal, onSuccess: invalidate });
  const processingMutation = useMutation({ mutationFn: adminService.markWithdrawalProcessing, onSuccess: invalidate });
  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => adminService.rejectWithdrawal(id, reason),
    onSuccess: invalidate,
  });
  const paidMutation = useMutation({
    mutationFn: ({ id, payload }) => adminService.markWithdrawalPaid(id, payload),
    onSuccess: invalidate,
    onError: (err) => setError(err.response?.data?.message || 'Failed to mark Paid'),
  });

  if (isLoading) return <Loader label="Loading withdrawal requests..." />;
  if (isError) return <ErrorState message="Failed to load withdrawals" onRetry={refetch} />;

  const withdrawals = res?.data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Withdrawals & Manual Payouts</h1>
        <p className="text-sm text-slate-500">Mark Paid only after confirming the actual Bank/UPI transfer with UTR</p>
      </div>

      {!withdrawals.length ? (
        <EmptyState title="No withdrawal requests yet" />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payout Details</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {withdrawals.map((w) => (
                <tr key={w._id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{w.withdrawalId}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{w.userId?.fullName}</p>
                    <p className="text-xs text-slate-500">{w.userId?.mobile}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">₹{w.amount}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {w.payoutMethod === 'UPI'
                      ? `UPI: ${w.payoutDetailsSnapshot?.upiId}`
                      : `${w.payoutDetailsSnapshot?.bankName} • ${w.payoutDetailsSnapshot?.accountNumber} (${w.payoutDetailsSnapshot?.ifscCode})`}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={w.status} /></td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {w.status === 'Pending' && (
                      <>
                        <Button onClick={() => approveMutation.mutate(w._id)}>Approve</Button>
                        <Button
                          variant="danger"
                          onClick={() => {
                            const reason = window.prompt('Enter rejection reason:');
                            if (reason) rejectMutation.mutate({ id: w._id, reason });
                          }}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {w.status === 'Approved' && (
                      <Button variant="secondary" onClick={() => processingMutation.mutate(w._id)}>
                        Mark Processing
                      </Button>
                    )}
                    {['Approved', 'Processing'].includes(w.status) && (
                      <Button
                        onClick={() => {
                          setSelected(w);
                          setPayForm({ ...payForm, paymentMethod: w.payoutMethod, utrOrReference: '', transferConfirmed: false });
                        }}
                      >
                        Record Payment & Mark Paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(selected)} title="Confirm Manual Payout" onClose={() => setSelected(null)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            paidMutation.mutate({ id: selected._id, payload: payForm });
          }}
          className="space-y-3"
        >
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <p className="text-sm text-slate-700">
            Withdrawal: <span className="font-semibold">{selected?.withdrawalId}</span> — ₹{selected?.amount}
          </p>
          <input
            required
            placeholder="UTR / Bank / UPI Reference Number"
            value={payForm.utrOrReference}
            onChange={(e) => setPayForm({ ...payForm, utrOrReference: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="date"
            value={payForm.paymentDate}
            onChange={(e) => setPayForm({ ...payForm, paymentDate: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            placeholder="Payment Proof URL (Optional)"
            value={payForm.proofUrl}
            onChange={(e) => setPayForm({ ...payForm, proofUrl: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              required
              checked={payForm.transferConfirmed}
              onChange={(e) => setPayForm({ ...payForm, transferConfirmed: e.target.checked })}
            />
            I confirm the actual Bank/UPI transfer has been completed.
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
            <Button type="submit" disabled={paidMutation.isPending}>Confirm & Mark Paid</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
