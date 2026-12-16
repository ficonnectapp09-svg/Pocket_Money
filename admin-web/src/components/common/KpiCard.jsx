import { Link } from 'react-router-dom';

export default function KpiCard({ label, value, subtitle, icon: Icon, accent = 'navy', to }) {
  const accentStyles = {
    navy: 'bg-[#082B50]/8 text-[#082B50]',
    blue: 'bg-[#145A91]/10 text-[#145A91]',
    yellow: 'bg-[#FFC900]/20 text-[#082B50]',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
  };

  const content = (
    <div
      className={`rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:shadow-md ${
        to ? 'cursor-pointer hover:border-[#145A91]/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B] truncate">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#15263B] tabular-nums">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accentStyles[accent] || accentStyles.navy}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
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
