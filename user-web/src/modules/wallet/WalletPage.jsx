import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Send, Wallet } from 'lucide-react';
import { userService } from '../../services/userService';

export default function WalletPage() {
  const { data: wallet, isLoading } = useQuery({
    queryKey: ['user-wallet'],
    queryFn: userService.getWallet,
  });

  const { data: txnRes } = useQuery({
    queryKey: ['user-wallet-txns'],
    queryFn: () => userService.getWalletTransactions(),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-[#64748B]">Loading wallet...</div>;

  const txns = txnRes?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#111827]">My Wallet</h1>
          <p className="text-sm text-[#64748B]">Earnings overview and immutable transaction ledger</p>
        </div>
        <Link
          to="/withdrawals"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFC400] px-5 py-2.5 text-xs font-bold text-[#032F29] hover:bg-[#eab308] transition"
        >
          <Send className="h-3.5 w-3.5" /> Withdraw Funds
        </Link>
      </div>

      {/* Deep Navy Balance Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-[#062B50] to-[#031D36] p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Wallet className="h-4 w-4 text-[#FFC900]" /> Available Withdrawal Balance
          </div>
          <p className="mt-2 text-4xl font-extrabold text-[#FFC900] tabular-nums">
            ₹{Number(wallet?.availableBalance ?? 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-xl bg-[#F5F5F5]/10 px-4 py-3">
            <p className="text-[11px] text-slate-300">Total Earned</p>
            <p className="mt-1 text-lg font-bold tabular-nums">₹{wallet?.totalEarned ?? 0}</p>
          </div>
          <div className="rounded-xl bg-[#F5F5F5]/10 px-4 py-3">
            <p className="text-[11px] text-slate-300">Pending</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-[#FFC900]">₹{wallet?.pendingRewards ?? 0}</p>
          </div>
          <div className="rounded-xl bg-[#F5F5F5]/10 px-4 py-3">
            <p className="text-[11px] text-slate-300">Reserved</p>
            <p className="mt-1 text-lg font-bold tabular-nums">₹{wallet?.reservedWithdrawal ?? 0}</p>
          </div>
          <div className="rounded-xl bg-[#F5F5F5]/10 px-4 py-3">
            <p className="text-[11px] text-slate-300">Withdrawn</p>
            <p className="mt-1 text-lg font-bold tabular-nums">₹{wallet?.totalWithdrawn ?? 0}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#BDBDBD] font-bold text-sm text-[#111827]">
          Transaction Ledger
        </div>
        {!txns.length ? (
          <p className="p-8 text-center text-sm text-[#64748B]">No wallet transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#A6A6A6]/25 text-[11px] uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {txns.map((t) => (
                  <tr key={t._id} className="hover:bg-[#A6A6A6]/25">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#145A91]">{t.transactionId}</td>
                    <td className="px-4 py-3 font-semibold text-[#111827]">{t.type}</td>
                    <td className="px-4 py-3 text-[#64748B]">{t.description}</td>
                    <td className="px-4 py-3 text-right font-bold text-[#047857] tabular-nums">₹{t.amount}</td>
                    <td className="px-4 py-3 text-right text-xs text-[#64748B] tabular-nums">
                      {new Date(t.createdAt).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
