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
      <div>
        <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#111827]">Withdrawals</h1>
        <p className="text-sm text-[#64748B]">Request payouts to your verified bank account or UPI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5 cols: Request Form / Bank Status */}
        <div className="lg:col-span-5">
          {!canWithdraw ? (
            <div className="rounded-2xl border border-amber-200 bg-[#FFFBEB] p-6 space-y-3">
              <p className="text-sm font-semibold text-amber-800">
                {vStatus === 'Pending Review'
                  ? 'Your bank details are under review. You can request a withdrawal after verification.'
                  : 'Add your bank details to request a withdrawal.'}
              </p>
              <Link
                to="/bank-details"
                className="inline-flex items-center rounded-full bg-[#064E3B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#032F29]"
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
              className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-6 space-y-4"
            >
              <div className="flex justify-between items-center rounded-xl bg-[#EFF6FF] px-4 py-3 text-sm">
                <span className="font-medium text-[#062B50]">Available Balance</span>
                <span className="font-extrabold text-[#145A91] tabular-nums">₹{wallet?.availableBalance ?? 0}</span>
              </div>
              {error && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl">{error}</p>}
              <div>
                <label className="block text-xs font-bold text-[#111827] mb-1.5">Amount (INR)</label>
                <input
                  required
                  type="number"
                  min={1}
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111827] mb-1.5">Payout Method</label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value)}
                  className="w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none"
                >
                  <option value="BANK_TRANSFER">Bank Transfer (NEFT/IMPS)</option>
                  <option value="UPI">UPI</option>
                </select>
              </div>
              <Button type="submit" variant="gold" disabled={mutation.isPending} className="w-full">
                {mutation.isPending ? 'Submitting...' : 'Request Withdrawal'}
              </Button>
            </form>
          )}
        </div>

        {/* Right 7 cols: Withdrawal History */}
        <div className="lg:col-span-7 min-w-0 rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#BDBDBD] font-bold text-sm text-[#111827]">
            Withdrawal History
          </div>
          {isLoading ? (
            <p className="p-6 text-sm text-[#64748B]">Loading withdrawals...</p>
          ) : !withdrawals.length ? (
            <p className="p-8 text-center text-sm text-[#64748B]">No withdrawal requests yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#A6A6A6]/25 text-[11px] uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">Withdrawal ID</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">UTR / Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {withdrawals.map((w) => (
                    <tr key={w._id} className="hover:bg-[#A6A6A6]/25">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#145A91]">{w.withdrawalId}</td>
                      <td className="px-4 py-3 text-[#111827]">{w.payoutMethod}</td>
                      <td className="px-4 py-3 text-right font-bold text-[#111827] tabular-nums">₹{w.amount}</td>
                      <td className="px-4 py-3"><StatusBadge status={w.status} /></td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">
                        {w.paymentRecordId?.utrOrReference || w.rejectionReason || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
