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
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  const styles = {
    primary: 'bg-[#FFC900] text-[#082B50] font-semibold hover:bg-[#eab800] disabled:bg-[#FFC900]/50 shadow-xs',
    navy: 'bg-[#082B50] text-white font-medium hover:bg-[#145A91] disabled:bg-[#082B50]/50',
    secondary: 'bg-white text-[#15263B] border border-slate-200 font-medium hover:bg-slate-50',
    danger: 'bg-rose-600 text-white font-medium hover:bg-rose-700 disabled:bg-rose-300',
    warning: 'bg-amber-500 text-white font-medium hover:bg-amber-600 disabled:bg-amber-300',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed ${sizes[size]} ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
