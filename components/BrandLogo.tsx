import React from 'react';
import Image from 'next/image';
import { OFFICIAL_LOGO_MARK_PATH } from '@/lib/brand';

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
    const markSize =
      size === 'sm'
        ? 'h-12 w-[67px]'
        : size === 'lg'
          ? 'h-20 w-[112px]'
          : 'h-16 w-[89px]';

    return (
      <div className="flex flex-col items-center text-center select-none">
        <div className={`relative shrink-0 ${markSize}`}>
          <Image
            src={OFFICIAL_LOGO_MARK_PATH}
            alt="Logo Sahabat Tenaga Pelaksana Gizi Puskesmas"
            fill
            sizes="120px"
            className="object-contain"
            referrerPolicy="no-referrer"
            priority
          />
        </div>
        <span className="mt-1.5 font-display text-lg font-extrabold tracking-tight text-slate-900 leading-none">
          SAHABAT
        </span>
        <span className="mt-1 text-[9px] font-bold tracking-[0.06em] text-teal-700 leading-tight max-w-[160px]">
          TENAGA PELAKSANA GIZI PUSKESMAS
        </span>
      </div>
    );
  }

  const markDims =
    size === 'sm'
      ? 'h-8 w-[44px]'
      : size === 'lg'
        ? 'h-12 w-[67px]'
        : 'h-8 w-[44px] sm:h-10 sm:w-[56px]';

  return (
    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 select-none">
      <div className={`relative shrink-0 ${markDims}`}>
        <Image
          src={OFFICIAL_LOGO_MARK_PATH}
          alt="Logo Sahabat Tenaga Pelaksana Gizi Puskesmas"
          fill
          sizes="68px"
          className="object-contain"
          referrerPolicy="no-referrer"
          priority
        />
      </div>
      <div className="flex flex-col leading-none min-w-0">
        <span
          className={`font-display font-extrabold tracking-tight text-slate-900 whitespace-nowrap ${
            size === 'sm'
              ? 'text-sm sm:text-base'
              : size === 'lg'
                ? 'text-lg sm:text-xl'
                : 'text-[15px] sm:text-[17px]'
          }`}
        >
          SAHABAT
        </span>
        {!compact && (
          <span className="mt-0.5 sm:mt-1 text-[8px] sm:text-[10px] font-bold tracking-[0.03em] sm:tracking-[0.05em] text-teal-700 leading-tight sm:whitespace-nowrap">
            TENAGA PELAKSANA GIZI PUSKESMAS
          </span>
        )}
      </div>
    </div>
  );
}
