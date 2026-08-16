import React, { type ButtonHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'brand' | 'ghost' | 'destructive' | 'secondary';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'brand',
  size = 'md',
  isLoading = false,
  disabled,
  ...props
}) => {
  const variantStyles: Record<ButtonVariant, string> = {
    primary:
      'bg-white text-black font-bold rounded-full hover:bg-neutral-200 active:scale-95 transition-all shadow-md',
    brand:
      'bg-[#2563eb] text-white font-semibold rounded-xl hover:bg-[#3b82f6] shadow-lg shadow-blue-500/20 active:scale-95 transition-all',
    ghost:
      'bg-transparent border border-[#27272a] text-[#d4d4d8] rounded-xl hover:bg-[#18181b] hover:text-white transition-all',
    destructive:
      'bg-[#1c1012] border border-red-900/50 text-red-500 rounded-xl hover:bg-red-950/60 transition-all',
    secondary:
      'bg-[#18181b] border border-[#27272a] text-white rounded-xl hover:bg-[#27272a] transition-all',
  };

  const sizeStyles: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-xs font-medium',
    md: 'px-4 py-2.5 text-sm font-semibold',
    lg: 'px-6 py-3.5 text-base font-semibold',
    icon: 'p-2.5 h-10 w-10 flex items-center justify-center rounded-xl',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 select-none disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin text-current" />}
      {children}
    </button>
  );
};
