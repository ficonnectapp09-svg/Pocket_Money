const BADGE_STYLES = {
  Submitted: 'bg-slate-100 text-slate-700 border-slate-200',
  Pending: 'bg-[#FFFBEB] text-amber-700 border-amber-200',
  'Pending Assignment': 'bg-orange-50 text-orange-700 border-orange-200',
  'Under Verification': 'bg-blue-50 text-[#145A91] border-blue-200',
  'Additional Information Required': 'bg-[#F5F3FF] text-purple-700 border-purple-200',
  Approved: 'bg-[#ECFDF5] text-emerald-700 border-emerald-200',
  Active: 'bg-[#ECFDF5] text-emerald-700 border-emerald-200',
  Paid: 'bg-[#ECFDF5] text-emerald-700 border-emerald-200',
  Verified: 'bg-[#ECFDF5] text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Duplicate: 'bg-slate-100 text-slate-700 border-slate-300',
  Cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
};

export default function StatusBadge({ status }) {
  const cls = BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
