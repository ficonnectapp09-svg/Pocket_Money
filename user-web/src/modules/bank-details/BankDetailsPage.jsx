import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Landmark, ShieldCheck } from 'lucide-react';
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

  if (isLoading) return <div className="py-12 text-center text-sm text-[#64748B]">Loading bank details...</div>;

  const vStatus = statusData?.verificationStatus || 'Not Added';
  const bank = statusData?.bankDetails || {};
  const pendingReq = statusData?.pendingRequest;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#111827]">Bank &amp; UPI Details</h1>
          <p className="text-sm text-[#64748B]">Manager verification is required before using bank details for withdrawals</p>
        </div>
        <StatusBadge status={vStatus} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5 cols: Status & Saved Bank */}
        <div className="lg:col-span-5 space-y-4">
          {vStatus === 'Pending Review' && (
            <div className="rounded-2xl border border-amber-200 bg-[#FFFBEB] px-4 py-3.5 text-sm text-amber-800 font-medium">
              Your request is under review. You can request a withdrawal after Manager verification.
            </div>
          )}

          {vStatus === 'Change Requested' && (
            <div className="rounded-2xl border border-amber-200 bg-[#FFFBEB] px-4 py-3.5 text-sm text-amber-800 font-medium">
              Your bank change request is under review. Your existing verified bank details remain active until approval.
            </div>
          )}

          {vStatus === 'Rejected' && bank.rejectionReason && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700 font-medium">
              Rejected: {bank.rejectionReason}
            </div>
          )}

          <div className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#145A91]">
              <Landmark className="h-4 w-4" /> Saved Bank Account
            </div>
            {bank.accountNumberMasked ? (
              <div className="space-y-1.5 text-sm">
                <p className="font-bold text-[#111827]">
                  {bank.accountHolderName} — {bank.bankName} ({bank.accountType})
                </p>
                <p className="text-[#64748B]">Account: {bank.accountNumberMasked} • IFSC: {bank.ifscCode}</p>
                {bank.upiId && <p className="text-[#64748B]">UPI ID: {bank.upiId}</p>}
              </div>
            ) : (
              <p className="text-sm text-[#64748B]">No bank account added yet.</p>
            )}
          </div>

          <div className="rounded-2xl border border-blue-100 bg-[#EFF6FF] p-5 text-xs text-[#062B50] space-y-1.5">
            <p className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="h-4 w-4 text-[#145A91]" /> Verification Policy
            </p>
            <p className="text-[#145A91]">
              Ensure account holder name matches your registered profile. All payout changes require single Manager review.
            </p>
          </div>
        </div>

        {/* Right 7 cols: Form */}
        <div className="lg:col-span-7 min-w-0">
          {!pendingReq ? (
            <form onSubmit={handleSubmit} className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#111827]">
                {vStatus === 'Verified' ? 'Change Bank Details' : 'Add Bank Details'}
              </h2>
              {message && <div className="rounded-xl bg-[#ECFDF5] border border-emerald-200 p-3 text-sm text-[#047857]">{message}</div>}
              {error && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</div>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Account Holder Name *</label>
                  <input required value={form.accountHolderName} onChange={(e) => setForm({ ...form, accountHolderName: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Bank Name *</label>
                  <input required value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Account Number *</label>
                  <input required value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Confirm Account Number *</label>
                  <input required value={form.confirmAccountNumber} onChange={(e) => setForm({ ...form, confirmAccountNumber: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">IFSC Code *</label>
                  <input required value={form.ifscCode} onChange={(e) => setForm({ ...form, ifscCode: e.target.value.toUpperCase() })} placeholder="HDFC0001234" className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm uppercase focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Account Type</label>
                  <select value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none">
                    <option value="SAVINGS">SAVINGS</option>
                    <option value="CURRENT">CURRENT</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111827]">UPI ID (Optional)</label>
                <input value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} placeholder="name@upi" className="mt-1.5 w-full rounded-xl border border-[#BDBDBD] bg-[#A6A6A6]/25 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:bg-[#F5F5F5] focus:outline-none" />
              </div>

              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? 'Submitting...' : vStatus === 'Verified' ? 'Submit Change Request' : 'Submit for Verification'}
              </Button>
            </form>
          ) : (
            <div className="rounded-2xl border border-[#BDBDBD] bg-[#F5F5F5] p-6 text-sm text-[#64748B]">
              A verification request is already pending review. You can submit another update once the current request is processed.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
