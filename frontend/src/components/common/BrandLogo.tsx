import React from 'react';
import { cn } from '@/utils/cn';

export interface BrandLogoProps {
  /** Size variant of the logo */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Whether to render the brand text beside the icon */
  showText?: boolean;
  /** Optional subtitle text below the brand name (e.g. 'v2 Enterprise') */
  subtitle?: string;
  /** Additional container classes */
  className?: string;
  /** Custom icon wrapper classes */
  iconClassName?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  subtitle,
  className,
  iconClassName,
}) => {
  const sizeMap = {
    sm: {
      badge: 'w-7 h-7 rounded-lg',
      title: 'text-sm',
      sub: 'text-[9px]',
    },
    md: {
      badge: 'w-9 h-9 rounded-xl',
      title: 'text-base',
      sub: 'text-[10px]',
    },
    lg: {
      badge: 'w-11 h-11 rounded-2xl',
      title: 'text-xl',
      sub: 'text-xs',
    },
    xl: {
      badge: 'w-14 h-14 rounded-2xl',
      title: 'text-2xl',
      sub: 'text-xs',
    },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      {/* Sleek Gradient Squircle Icon */}
      <div
        className={cn(
          'relative shrink-0 bg-gradient-to-tr from-[#2563eb] to-[#00d4ff] flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform duration-200 overflow-hidden',
          currentSize.badge,
          iconClassName
        )}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full p-1"
        >
          <defs>
            <linearGradient id="brandCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E0F7FF" />
            </linearGradient>
            <filter id="brandGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="0.8" floodColor="#000000" floodOpacity="0.3" />
            </filter>
          </defs>

          <g filter="url(#brandGlowFilter)">
            {/* Primary 4-Point Aurora Star */}
            <path
              d="M16 4C16 10.5 11.5 16 5 16C11.5 16 16 21.5 16 28C16 21.5 20.5 16 27 16C20.5 16 16 10.5 16 4Z"
              fill="url(#brandCoreGrad)"
            />
            {/* Secondary Diagonal Flares */}
            <path
              d="M16 9.5C17 13 19 15 22.5 16C19 17 17 19 16 22.5C15 19 13 17 9.5 16C13 15 15 13 16 9.5Z"
              fill="#FFFFFF"
              opacity="0.65"
            />
            {/* Central Brilliant Node */}
            <circle cx="16" cy="16" r="2" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className="flex flex-col">
          <span
            className={cn(
              'font-extrabold tracking-tight text-white leading-none',
              currentSize.title
            )}
          >
            AURORA<span className="text-[#00d4ff]">STREAM</span>
          </span>
          {subtitle && (
            <span
              className={cn(
                'text-[#71717a] font-semibold tracking-wider uppercase mt-1',
                currentSize.sub
              )}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
