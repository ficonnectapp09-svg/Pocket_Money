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
    primary: 'bg-[#062B50] text-white font-semibold hover:bg-[#031D36] disabled:bg-[#062B50]/50 shadow-2xs',
    gold: 'bg-[#FFC900] text-[#062B50] font-bold hover:bg-[#eab800] disabled:bg-[#FFC900]/50 shadow-2xs',
    navy: 'bg-[#062B50] text-white font-semibold hover:bg-[#145A91] disabled:bg-[#062B50]/50',
    secondary: 'bg-white text-[#0F172A] border border-[#E2E8F0] font-semibold hover:bg-[#F8FAFC]',
    danger: 'bg-rose-600 text-white font-semibold hover:bg-rose-700 disabled:bg-rose-300',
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
