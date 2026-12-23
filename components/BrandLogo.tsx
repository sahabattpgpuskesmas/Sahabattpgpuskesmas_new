import React from 'react';
import Image from 'next/image';
import {
  OFFICIAL_LOGO_FULL_PATH,
  OFFICIAL_LOGO_MARK_PATH,
} from '@/lib/brand';

interface BrandLogoProps {
  compact?: boolean;
  variant?: 'horizontal' | 'full';
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({
  compact = false,
  variant = 'horizontal',
  size = 'md',
}: BrandLogoProps) {
  if (variant === 'full') {
    const fullDims =
      size === 'sm'
        ? 'h-16 w-[69px]'
        : size === 'lg'
          ? 'h-28 w-[121px] sm:h-32 sm:w-[138px]'
          : 'h-24 w-[104px]';

    return (
      <div className={`relative shrink-0 select-none ${fullDims}`}>
        <Image
          src={OFFICIAL_LOGO_FULL_PATH}
          alt="Logo Resmi Sahabat Tenaga Pelaksana Gizi"
          fill
          sizes="160px"
          className="object-contain"
          referrerPolicy="no-referrer"
          priority
        />
      </div>
    );
  }

  const markDims =
    size === 'sm'
      ? 'h-8 w-[45px]'
      : size === 'lg'
        ? 'h-12 w-[67px]'
        : 'h-9 w-[50px] sm:h-10 sm:w-[56px]';

  return (
    <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 select-none">
      <div className={`relative shrink-0 ${markDims}`}>
        <Image
          src={OFFICIAL_LOGO_MARK_PATH}
          alt="Logo Sahabat Tenaga Pelaksana Gizi"
          fill
          sizes="68px"
          className="object-contain"
          referrerPolicy="no-referrer"
          priority
        />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight text-slate-900 whitespace-nowrap ${
            size === 'sm'
              ? 'text-sm sm:text-base'
              : size === 'lg'
                ? 'text-lg sm:text-xl'
                : 'text-base sm:text-[17px]'
          }`}
        >
          SAHABAT
        </span>
        {!compact && (
          <span className="mt-1 text-[9px] sm:text-[10px] font-bold tracking-[0.06em] text-teal-700 whitespace-nowrap">
            TENAGA PELAKSANA GIZI
          </span>
        )}
      </div>
    </div>
  );
}
