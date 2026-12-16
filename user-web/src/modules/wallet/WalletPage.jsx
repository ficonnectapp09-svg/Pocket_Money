import { useQuery } from '@tanstack/react-query';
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

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading wallet...</div>;

  const txns = txnRes?.data || [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">My Wallet</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Available</p>
          <p className="mt-1 text-xl font-bold text-emerald-600">₹{wallet?.availableBalance ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Earned</p>
          <p className="mt-1 text-xl font-bold text-slate-900">₹{wallet?.totalEarned ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Pending Rewards</p>
          <p className="mt-1 text-xl font-bold text-amber-600">₹{wallet?.pendingRewards ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Reserved</p>
          <p className="mt-1 text-xl font-bold text-slate-700">₹{wallet?.reservedWithdrawal ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Withdrawn</p>
          <p className="mt-1 text-xl font-bold text-slate-900">₹{wallet?.totalWithdrawn ?? 0}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm text-slate-900">
          Transaction Ledger
        </div>
        {!txns.length ? (
          <p className="p-6 text-sm text-slate-500">No wallet transactions yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txns.map((t) => (
                <tr key={t._id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{t.transactionId}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{t.type}</td>
                  <td className="px-4 py-3 text-slate-600">{t.description}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">₹{t.amount}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(t.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
