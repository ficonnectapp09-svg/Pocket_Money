import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services/userService';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

export default function WithdrawalsPage() {
  const qc = useQueryClient();
  const [amount, setAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('BANK_TRANSFER');
  const [error, setError] = useState('');

  const { data: wallet } = useQuery({ queryKey: ['user-wallet'], queryFn: userService.getWallet });
  const { data: bankStatusData } = useQuery({ queryKey: ['user-bank-status'], queryFn: userService.getBankStatus });
  const { data: res, isLoading } = useQuery({
    queryKey: ['user-withdrawals'],
    queryFn: () => userService.getWithdrawals(),
  });

  const vStatus = bankStatusData?.verificationStatus || 'Not Added';
  const canWithdraw = ['Verified', 'Change Requested'].includes(vStatus);

  const mutation = useMutation({
    mutationFn: userService.requestWithdrawal,
    onSuccess: () => {
      setAmount('');
      setError('');
      qc.invalidateQueries({ queryKey: ['user-withdrawals'] });
      qc.invalidateQueries({ queryKey: ['user-wallet'] });
    },
    onError: (err) => setError(err.response?.data?.message || 'Withdrawal request failed'),
  });

  const withdrawals = res?.data || [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Withdrawals</h1>

      {!canWithdraw ? (
        <div className="max-w-lg rounded-xl border border-amber-200 bg-amber-50 p-6 space-y-3">
          <p className="text-sm font-medium text-amber-800">
            {vStatus === 'Pending Review'
              ? 'Your bank details are under review. You can request a withdrawal after verification.'
              : 'Add your bank details to request a withdrawal.'}
          </p>
          <Link
            to="/bank-details"
            className="inline-block rounded-lg bg-[#082B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#145A91]"
          >
            {vStatus === 'Pending Review' ? 'View Bank Status' : 'Add Bank Details'}
          </Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate({ amount: Number(amount), payoutMethod });
          }}
          className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Available Balance</span>
            <span className="font-bold text-emerald-600">₹{wallet?.availableBalance ?? 0}</span>
          </div>
          {error && <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded">{error}</p>}
          <input
            required
            type="number"
            min={1}
            placeholder="Amount (INR)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={payoutMethod}
            onChange={(e) => setPayoutMethod(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="BANK_TRANSFER">Bank Transfer (NEFT/IMPS)</option>
            <option value="UPI">UPI</option>
          </select>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Submitting...' : 'Request Withdrawal'}
          </Button>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm text-slate-900">
          Withdrawal History
        </div>
        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading withdrawals...</p>
        ) : !withdrawals.length ? (
          <p className="p-6 text-sm text-slate-500">No withdrawal requests yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">UTR / Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {withdrawals.map((w) => (
                <tr key={w._id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{w.withdrawalId}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">₹{w.amount}</td>
                  <td className="px-4 py-3 text-slate-600">{w.payoutMethod}</td>
                  <td className="px-4 py-3"><StatusBadge status={w.status} /></td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {w.paymentRecordId?.utrOrReference || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
