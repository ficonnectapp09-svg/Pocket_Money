import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services/userService';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

export default function BankDetailsPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    accountType: 'SAVINGS',
    upiId: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { data: statusData, isLoading } = useQuery({
    queryKey: ['user-bank-status'],
    queryFn: userService.getBankStatus,
  });

  const mutation = useMutation({
    mutationFn: userService.updateBankDetails,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user-bank-status'] });
      qc.invalidateQueries({ queryKey: ['user-profile'] });
      setForm({
        accountHolderName: '',
        bankName: '',
        accountNumber: '',
        confirmAccountNumber: '',
        ifscCode: '',
        accountType: 'SAVINGS',
        upiId: '',
      });
      setMessage(
        'Your bank details have been submitted successfully and are currently under review. You will be able to use these details for withdrawals after Manager verification.'
      );
      setError('');
    },
    onError: (err) => {
      setError(err.response?.data?.message || 'Submission failed');
      setMessage('');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (form.accountNumber !== form.confirmAccountNumber) {
      setError('Account number and confirm account number do not match');
      return;
    }
    mutation.mutate(form);
  };

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading bank details...</div>;

  const vStatus = statusData?.verificationStatus || 'Not Added';
  const bank = statusData?.bankDetails || {};
  const pendingReq = statusData?.pendingRequest;

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#15263B]">Bank & UPI Details</h1>
          <p className="text-sm text-[#64748B]">Manager verification is required before using bank details for withdrawals</p>
        </div>
        <StatusBadge status={vStatus} />
      </div>

      {vStatus === 'Pending Review' && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 font-medium">
          Your request is under review. You can request a withdrawal after Manager verification.
        </div>
      )}

      {vStatus === 'Change Requested' && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 font-medium">
          Your bank change request is under review. Your existing verified bank details remain active until approval.
        </div>
      )}

      {vStatus === 'Rejected' && bank.rejectionReason && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 font-medium">
          Rejected: {bank.rejectionReason}
        </div>
      )}

      {bank.accountNumberMasked && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm space-y-1">
          <p className="text-xs font-bold uppercase text-[#145A91]">Saved Bank Account</p>
          <p className="font-semibold text-[#15263B]">{bank.accountHolderName} — {bank.bankName} ({bank.accountType})</p>
          <p className="text-[#64748B]">Account: {bank.accountNumberMasked} • IFSC: {bank.ifscCode}</p>
          {bank.upiId && <p className="text-[#64748B]">UPI ID: {bank.upiId}</p>}
        </div>
      )}

      {!pendingReq && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-[#082B50]">
            {vStatus === 'Verified' ? 'Change Bank Details' : 'Add Bank Details'}
          </h2>
          {message && <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700">{message}</div>}
          {error && <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Account Holder Name *</label>
              <input required value={form.accountHolderName} onChange={(e) => setForm({ ...form, accountHolderName: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Bank Name *</label>
              <input required value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Account Number *</label>
              <input required value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Confirm Account Number *</label>
              <input required value={form.confirmAccountNumber} onChange={(e) => setForm({ ...form, confirmAccountNumber: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">IFSC Code *</label>
              <input required value={form.ifscCode} onChange={(e) => setForm({ ...form, ifscCode: e.target.value.toUpperCase() })} placeholder="HDFC0001234" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Account Type</label>
              <select value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="SAVINGS">SAVINGS</option>
                <option value="CURRENT">CURRENT</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">UPI ID (Optional)</label>
            <input value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} placeholder="name@upi" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Submitting...' : vStatus === 'Verified' ? 'Submit Change Request' : 'Submit for Verification'}
          </Button>
        </form>
      )}
    </div>
  );
}
