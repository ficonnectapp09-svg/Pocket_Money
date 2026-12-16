import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, breadcrumb = [], actions }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-4">
      <div>
        {breadcrumb.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-[#64748B] mb-1">
            <span>Forge India Connect</span>
            {breadcrumb.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3" />
                <span className="font-medium text-[#15263B]">{item}</span>
              </span>
            ))}
          </div>
        )}
        <h1 className="text-xl font-bold tracking-tight text-[#15263B]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-[#64748B]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
