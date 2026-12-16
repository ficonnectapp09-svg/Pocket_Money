export default function DataTable({ columns = [], rows = [], emptyTitle = 'No records found', emptyDescription = '' }) {
  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#15263B]">{emptyTitle}</p>
        {emptyDescription && <p className="mt-1 text-xs text-[#64748B]">{emptyDescription}</p>}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F5F7FA] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 ${col.align === 'right' ? 'text-right' : ''}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => (
              <tr key={row._id || idx} className="hover:bg-slate-50/70 transition-colors">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-[#15263B] ${col.align === 'right' ? 'text-right' : ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-slate-100">
        {rows.map((row, idx) => (
          <div key={row._id || idx} className="p-4 space-y-2">
            {columns.map((col) => (
              <div key={col.key} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-xs font-medium text-[#64748B]">{col.label}</span>
                <div className="text-right text-[#15263B]">
                  {col.render ? col.render(row) : row[col.key]}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
