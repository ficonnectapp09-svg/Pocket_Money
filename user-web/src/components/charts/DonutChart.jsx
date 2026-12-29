export default function DonutChart({ title, subtitle, segments = [], centerValue, centerLabel }) {
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);
  const size = 128;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h2 className="text-base font-bold text-[#101828]">{title}</h2>}
          {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size}>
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
          {(centerValue !== undefined || centerLabel) && (
            <div className="absolute text-center">
              {centerValue !== undefined && (
                <p className="text-lg font-extrabold text-[#101828] leading-none tabular-nums">{centerValue}</p>
              )}
              {centerLabel && <p className="text-[10px] font-medium text-[#64748B] mt-1">{centerLabel}</p>}
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5">
          {segments.map((seg, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-[#64748B] font-medium">{seg.label}</span>
              </div>
              <span className="font-bold text-[#101828] tabular-nums">{seg.display ?? seg.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
