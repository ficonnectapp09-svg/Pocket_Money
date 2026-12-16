export default function SimpleBarChart({ title, subtitle, data = [], valueKey = 'count', labelKey = 'name', secondaryKey = null }) {
  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(Number(d[valueKey] || 0), secondaryKey ? Number(d[secondaryKey] || 0) : 0))
  );

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#15263B]">{title}</h3>
        {subtitle && <p className="text-xs text-[#64748B]">{subtitle}</p>}
      </div>
      {!data.length ? (
        <p className="py-8 text-center text-xs text-[#64748B]">No analytics data recorded yet.</p>
      ) : (
        <div className="space-y-3">
          {data.map((item, idx) => {
            const primary = Number(item[valueKey] || 0);
            const secondary = secondaryKey ? Number(item[secondaryKey] || 0) : null;
            const pWidth = Math.max(4, Math.round((primary / maxVal) * 100));
            const sWidth = secondary !== null ? Math.max(secondary > 0 ? 4 : 0, Math.round((secondary / maxVal) * 100)) : 0;

            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#15263B] truncate pr-2">{item[labelKey]}</span>
                  <span className="font-semibold text-[#082B50] tabular-nums">
                    {primary}
                    {secondary !== null ? ` / ${secondary}` : ''}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex flex-col gap-0.5">
                  <div className="h-full rounded-full bg-[#082B50]" style={{ width: `${pWidth}%` }} />
                </div>
                {secondary !== null && (
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-[#FFC900]" style={{ width: `${sWidth}%` }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
