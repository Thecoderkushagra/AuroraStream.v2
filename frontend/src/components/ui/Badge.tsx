import React, { type HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant =
  | 'default'
  | 'master_admin'
  | 'admin'
  | 'active'
  | 'success'
  | 'deactivated'
  | 'brand';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'default',
  ...props
}) => {
  const variantStyles: Record<BadgeVariant, string> = {
    default: 'border-[#3f3f46] text-[#d4d4d8] bg-[#18181b]',
    master_admin: 'border-[#a855f7]/60 text-[#e9d5ff] bg-[#a855f7]/10',
    admin: 'border-[#3f3f46] text-[#d4d4d8] bg-[#27272a]',
    active: 'border-emerald-500/30 text-[#22c55e] bg-emerald-500/10',
    success: 'border-emerald-500/30 text-[#22c55e] bg-emerald-500/10',
    deactivated: 'border-[#3f3f46] text-[#71717a] bg-[#18181b]',
    brand: 'border-sky-500/30 text-[#38bdf8] bg-sky-500/10',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border select-none transition-colors',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
