import React from 'react';
import { Cross, HeartHandshake, Leaf } from 'lucide-react';

interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-sm">
        <HeartHandshake className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-emerald-600 shadow-xs ring-1 ring-emerald-200">
          <Cross className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
        </span>
        <span className="absolute -bottom-1 -left-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-50 text-teal-700 ring-1 ring-teal-200">
          <Leaf className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
          SAHABAT
        </span>
        {!compact && (
          <span className="mt-0.5 text-[10px] sm:text-[11px] font-bold tracking-wide text-teal-700 whitespace-nowrap">
            TENAGA PELAKSANA GIZI
          </span>
        )}
      </div>
    </div>
  );
}
