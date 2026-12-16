export default function DonutChart({ title, subtitle, segments = [] }) {
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);
  const size = 136;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-[#15263B]">{title}</h2>
        {subtitle && <p className="text-xs text-[#64748B]">{subtitle}</p>}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <svg width={size} height={size} className="shrink-0">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {total > 0 &&
            segments.map((seg, idx) => {
              const val = Number(seg.value || 0);
              const dash = (val / total) * circumference;
              const currentOffset = offset;
              offset += dash;
              return (
                <circle
                  key={idx}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={-currentOffset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  fill="none"
                />
              );
            })}
        </svg>

        <div className="flex-1 w-full space-y-2.5">
          {segments.map((seg, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-[#64748B]">{seg.label}</span>
              </div>
              <span className="font-semibold text-[#15263B] tabular-nums">{seg.display ?? seg.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
