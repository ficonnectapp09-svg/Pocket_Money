const BADGE_STYLES = {
  Submitted: 'bg-[#E5E7EB] text-[#1F2937] border-[#D1D5DB]',
  Pending: 'bg-amber-50 text-[#92400E] border-amber-300',
  'Pending Assignment': 'bg-orange-50 text-[#92400E] border-orange-300',
  'Under Verification': 'bg-blue-50 text-[#003B8F] border-blue-300',
  'Additional Information Required': 'bg-purple-50 text-purple-800 border-purple-300',
  Approved: 'bg-emerald-50 text-[#166534] border-emerald-300',
  Active: 'bg-emerald-50 text-[#166534] border-emerald-300',
  Paid: 'bg-emerald-50 text-[#166534] border-emerald-300',
  Verified: 'bg-emerald-50 text-[#166534] border-emerald-300',
  Rejected: 'bg-red-50 text-[#B91C1C] border-red-300',
  Duplicate: 'bg-[#E5E7EB] text-[#1F2937] border-[#D1D5DB]',
  Cancelled: 'bg-[#E5E7EB] text-[#374151] border-[#D1D5DB]',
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
