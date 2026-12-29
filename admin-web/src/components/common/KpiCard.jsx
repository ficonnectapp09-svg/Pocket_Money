import { Link } from 'react-router-dom';

export default function KpiCard({ label, value, subtitle, icon: Icon, accent = 'blue', to }) {
  const accentStyles = {
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    navy: 'bg-slate-100 text-[#061830]',
    yellow: 'bg-amber-50 text-amber-600',
  };

  const content = (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:shadow-md ${
        to ? 'cursor-pointer hover:border-blue-300' : ''
      }`}
    >
      <div className="flex items-start gap-3.5">
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentStyles[accent] || accentStyles.blue}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-slate-500 truncate">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">{value}</p>
          {subtitle && <p className="mt-1 text-[11px] font-medium text-slate-500 truncate">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none">
        {content}
      </Link>
    );
  }
  return content;
}
