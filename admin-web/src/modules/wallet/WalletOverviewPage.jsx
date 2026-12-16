import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Wallet, Award, Lock, CheckCircle2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/common/DataTable';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';

export default function WalletOverviewPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ userId: '', amount: '', direction: 'CREDIT', reason: '' });
  const [err, setErr] = useState('');

  const { data: overviewRes, isLoading } = useQuery({
    queryKey: ['admin-wallet-overview'],
    queryFn: () => adminService.getWalletOverview(),
  });

  const { data: ledgerRes } = useQuery({
    queryKey: ['admin-ledger-txns'],
    queryFn: () => adminService.getLedgerTransactions(),
  });

  const adjustMutation = useMutation({
    mutationFn: adminService.adjustWallet,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-wallet-overview'] });
      qc.invalidateQueries({ queryKey: ['admin-ledger-txns'] });
      setOpen(false);
      setErr('');
    },
    onError: (e) => setErr(e.response?.data?.message || 'Adjustment failed'),
  });

  if (isLoading) return <Loader label="Loading wallets & ledger..." />;

  const summary = overviewRes?.data?.summary || {};
  const wallets = overviewRes?.data?.wallets || [];
  const txns = ledgerRes?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wallets & Transaction Ledger"
        subtitle="Immutable financial ledger and user wallet balances"
        breadcrumb={['Wallets & Ledger']}
        actions={<Button onClick={() => setOpen(true)}>Manual Adjustment</Button>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Earned" value={`₹${summary.totalEarned ?? 0}`} icon={Award} accent="yellow" />
        <KpiCard label="Available Balance" value={`₹${summary.availableBalance ?? 0}`} icon={Wallet} accent="navy" />
        <KpiCard label="Reserved Withdrawals" value={`₹${summary.reservedWithdrawal ?? 0}`} icon={Lock} accent="amber" />
        <KpiCard label="Total Withdrawn" value={`₹${summary.totalWithdrawn ?? 0}`} icon={CheckCircle2} accent="emerald" />
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#15263B]">User Wallets</h2>
        <DataTable
          rows={wallets}
          emptyTitle="No user wallets created yet"
          columns={[
            { key: 'user', label: 'User', render: (w) => `${w.userId?.fullName || '—'} (${w.userId?.userId || ''})` },
            { key: 'available', label: 'Available', render: (w) => <span className="font-semibold tabular-nums">₹{w.availableBalance}</span> },
            { key: 'reserved', label: 'Reserved', render: (w) => <span className="tabular-nums">₹{w.reservedWithdrawal}</span> },
            { key: 'withdrawn', label: 'Withdrawn', render: (w) => <span className="tabular-nums">₹{w.totalWithdrawn}</span> },
          ]}
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#15263B]">Immutable Transaction Ledger</h2>
        <DataTable
          rows={txns}
          emptyTitle="No ledger transactions yet"
          columns={[
            { key: 'id', label: 'Txn ID', render: (t) => <span className="font-mono text-xs">{t.transactionId}</span> },
            { key: 'user', label: 'User', render: (t) => t.userId?.fullName || '—' },
            { key: 'type', label: 'Type', render: (t) => <span className="font-medium">{t.type}</span> },
            { key: 'amount', label: 'Amount', render: (t) => <span className="font-semibold tabular-nums">₹{t.amount}</span> },
            { key: 'desc', label: 'Description', render: (t) => t.description },
          ]}
        />
      </div>

      <Modal open={open} title="Audited Wallet Adjustment" onClose={() => setOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            adjustMutation.mutate({ ...form, amount: Number(form.amount) });
          }}
          className="space-y-3"
        >
          {err && <p className="text-xs text-rose-600">{err}</p>}
          <input
            required
            placeholder="User MongoDB _id"
            value={form.userId}
            onChange={(e) => setForm({ ...form, userId: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.direction}
            onChange={(e) => setForm({ ...form, direction: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="CREDIT">Credit (+)</option>
            <option value="DEBIT">Debit (-)</option>
          </select>
          <input
            required
            type="number"
            min={1}
            placeholder="Amount (INR)"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            required
            minLength={5}
            placeholder="Mandatory audit reason"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={adjustMutation.isPending}>Apply Adjustment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
