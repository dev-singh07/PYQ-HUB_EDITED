// src/components/ui/Button.jsx
const VARIANTS = {
  primary:
    'bg-[#FACC15] text-[#09090B] hover:bg-[#EAB308] active:bg-[#CA8A04] shadow-sm disabled:bg-[#FEF08A] disabled:text-stone-500',
  dark:
    'bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] active:bg-[#09090B] shadow-sm disabled:bg-stone-400',
  secondary:
    'bg-[#FFFDF8] text-[#111113] border border-[#E7E4DC] hover:bg-[#F5F3EE] hover:border-stone-300 active:bg-[#EAE6DC] disabled:text-stone-400',
  ghost:
    'bg-transparent text-stone-700 hover:bg-[#F5F3EE] active:bg-[#EAE6DC]',
  danger:
    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 disabled:bg-red-300',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-xs sm:text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    disabled={loading || props.disabled}
    className={[
      'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100',
      VARIANTS[variant] ?? VARIANTS.primary,
      SIZES[size] ?? SIZES.md,
      fullWidth ? 'w-full' : '',
      className,
    ].join(' ')}
    {...props}
  >
    {loading && (
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
    )}
    {children}
  </button>
);

export default Button;
