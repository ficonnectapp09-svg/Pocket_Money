export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  const sizes = {
    sm: 'px-3.5 py-2 text-xs min-h-[36px]',
    md: 'px-4 py-2.5 text-sm min-h-[42px]',
    lg: 'px-5 py-2.5 text-sm min-h-[46px]',
  };

  const styles = {
    primary: 'bg-[#2563EB] text-white font-semibold hover:bg-blue-700 disabled:bg-blue-300 shadow-2xs',
    navy: 'bg-[#061830] text-white font-semibold hover:bg-[#0D2B52] disabled:bg-slate-400',
    secondary: 'bg-white text-[#0F172A] border border-slate-200 font-semibold hover:bg-slate-50 disabled:opacity-50',
    danger: 'bg-rose-600 text-white font-semibold hover:bg-rose-700 disabled:bg-rose-300',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed ${sizes[size]} ${styles[variant] || styles.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
