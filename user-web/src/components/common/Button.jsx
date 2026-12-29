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
    primary: 'bg-[#047857] text-white font-semibold hover:bg-[#064E3B] disabled:bg-[#047857]/50 shadow-2xs',
    gold: 'bg-[#FFC400] text-[#032F29] font-bold hover:bg-[#eab308] disabled:bg-[#FFC400]/50 shadow-2xs',
    navy: 'bg-[#032F29] text-white font-semibold hover:bg-[#064E3B] disabled:bg-[#032F29]/50',
    secondary: 'bg-white text-[#101828] border border-[#E2E8F0] font-semibold hover:bg-[#F8FAFC]',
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
