const STATUS_STYLES = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'Pending Assignment': 'bg-orange-50 text-orange-700 border-orange-200',
  'Under Verification': 'bg-sky-50 text-[#145A91] border-sky-200',
  'Under Review': 'bg-sky-50 text-[#145A91] border-sky-200',
  Processing: 'bg-indigo-50 text-[#082B50] border-indigo-200',
  'Additional Information Required': 'bg-purple-50 text-purple-700 border-purple-200',
  OPEN: 'bg-amber-50 text-amber-800 border-amber-200',
  IN_PROGRESS: 'bg-sky-50 text-[#145A91] border-sky-200',
  Draft: 'bg-slate-100 text-slate-700 border-slate-200',
  Paused: 'bg-orange-50 text-orange-700 border-orange-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200',
  Archived: 'bg-slate-100 text-slate-500 border-slate-200',
  SUSPENDED: 'bg-rose-50 text-rose-700 border-rose-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200',
  Duplicate: 'bg-slate-200 text-slate-700 border-slate-300',
};

export default function StatusBadge({ status }) {
  const label = typeof status === 'boolean' ? (status ? 'Active' : 'Inactive') : status || '—';
  const cls =
    STATUS_STYLES[label] ||
    (status === true
      ? STATUS_STYLES.Active
      : status === false
      ? STATUS_STYLES.INACTIVE
      : 'bg-slate-100 text-slate-700 border-slate-200');

  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}
