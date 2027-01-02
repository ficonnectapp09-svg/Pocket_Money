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
    primary: 'bg-[#08243D] text-white font-semibold hover:bg-[#003B8F] disabled:bg-[#08243D]/50 shadow-2xs',
    gold: 'bg-[#FFCC00] text-[#08243D] font-bold hover:bg-amber-300 disabled:bg-[#FFCC00]/50 shadow-2xs',
    navy: 'bg-[#08243D] text-white font-semibold hover:bg-[#003B8F] disabled:bg-[#08243D]/50',
    secondary: 'bg-[#F8F9FA] text-[#08243D] border border-[#D1D5DB] font-semibold hover:bg-[#FFFFFF]',
    danger: 'bg-[#B91C1C] text-white font-semibold hover:bg-red-800 disabled:bg-red-300',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full transition-all cursor-pointer disabled:cursor-not-allowed ${sizes[size]} ${styles[variant] || styles.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
