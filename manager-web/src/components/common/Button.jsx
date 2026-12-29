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
    primary: 'bg-[#EA580C] text-white font-semibold hover:bg-[#9A3412] disabled:bg-orange-300 shadow-2xs',
    navy: 'bg-[#5C1D0C] text-white font-semibold hover:bg-[#9A3412] disabled:bg-stone-400',
    secondary: 'bg-white text-[#1C1917] border border-orange-200 font-semibold hover:bg-orange-50',
    danger: 'bg-rose-600 text-white font-semibold hover:bg-rose-700 disabled:bg-rose-300',
    warning: 'bg-amber-500 text-white font-semibold hover:bg-amber-600 disabled:bg-amber-300',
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
