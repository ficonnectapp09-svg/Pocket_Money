/**
 * Dynamically renders Super Admin-configured project lead form fields.
 * Supports: text, number, email, phone, dropdown, multi-select, date, textarea, file, checkbox, consent.
 */
export default function DynamicFormRenderer({ fields = [], values = {}, onChange }) {
  if (!fields.length) return null;

  const updateField = (key, value) => {
    onChange({ ...values, [key]: value });
  };

  return (
    <div className="space-y-4 pt-4 border-t border-slate-100">
      <h3 className="text-sm font-semibold text-slate-900">Project-Specific Details</h3>
      {fields
        .slice()
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
        .map((field) => {
          const val = values[field.key] ?? (field.type === 'multi-select' ? [] : field.type === 'checkbox' || field.type === 'consent' ? false : '');

          if (field.type === 'textarea') {
            return (
              <div key={field.key}>
                <label className="block text-xs font-medium text-slate-700">
                  {field.label} {field.required && <span className="text-rose-500">*</span>}
                </label>
                <textarea
                  required={field.required}
                  placeholder={field.placeholder}
                  value={val}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            );
          }

          if (field.type === 'dropdown') {
            return (
              <div key={field.key}>
                <label className="block text-xs font-medium text-slate-700">
                  {field.label} {field.required && <span className="text-rose-500">*</span>}
                </label>
                <select
                  required={field.required}
                  value={val}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Select {field.label}</option>
                  {(field.options || []).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            );
          }

          if (field.type === 'multi-select') {
            return (
              <div key={field.key}>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {field.label} {field.required && <span className="text-rose-500">*</span>}
                </label>
                <div className="flex flex-wrap gap-3">
                  {(field.options || []).map((opt) => {
                    const checked = Array.isArray(val) && val.includes(opt);
                    return (
                      <label key={opt} className="inline-flex items-center gap-1.5 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...(val || []), opt]
                              : (val || []).filter((item) => item !== opt);
                            updateField(field.key, next);
                          }}
                        />
                        {opt}
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          }

          if (field.type === 'checkbox' || field.type === 'consent') {
            return (
              <label key={field.key} className="flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  required={field.required}
                  checked={Boolean(val)}
                  onChange={(e) => updateField(field.key, e.target.checked)}
                  className="mt-1"
                />
                <span>
                  {field.label} {field.required && <span className="text-rose-500">*</span>}
                </span>
              </label>
            );
          }

          const inputType =
            field.type === 'phone' ? 'tel' : field.type === 'file' ? 'text' : field.type;

          return (
            <div key={field.key}>
              <label className="block text-xs font-medium text-slate-700">
                {field.label} {field.required && <span className="text-rose-500">*</span>}
              </label>
              <input
                type={inputType}
                required={field.required}
                placeholder={
                  field.type === 'file'
                    ? field.placeholder || 'Paste uploaded document URL'
                    : field.placeholder
                }
                value={val}
                onChange={(e) => updateField(field.key, e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          );
        })}
    </div>
  );
}
