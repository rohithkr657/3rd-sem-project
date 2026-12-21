import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-white hover:bg-[#E86A2C] text-[#0D1319] hover:text-white font-semibold border border-white/80 hover:border-[#E86A2C] shadow-[0_10px_28px_rgba(0,0,0,0.32)]',
  dark:
    'bg-[#131B24] hover:bg-[#E86A2C] text-white border border-white/18 hover:border-[#E86A2C] shadow-lg',
  secondary:
    'bg-white/[0.08] hover:bg-white/[0.16] text-white border border-white/22 backdrop-blur-md',
  accent:
    'bg-[#E86A2C] hover:bg-[#D45B20] text-white font-semibold border border-[#E86A2C] shadow-[0_8px_24px_rgba(232,106,44,0.32)]',
  ghost:
    'bg-transparent hover:bg-white/[0.08] text-white/75 hover:text-white border border-transparent',
  danger:
    'bg-red-500/15 hover:bg-red-500/25 text-red-200 border border-red-400/35',
  success:
    'bg-[#E86A2C]/18 hover:bg-[#E86A2C]/30 text-white border border-[#E86A2C]/45',
};

const SIZES = {
  sm: 'px-3.5 py-1.5 text-xs gap-1.5 rounded-full',
  md: 'px-5 py-2.5 text-sm gap-2 rounded-full',
  lg: 'px-7 py-3.5 text-sm sm:text-[15px] gap-2.5 rounded-full',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  icon: Icon,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#E86A2C]/50 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
}
