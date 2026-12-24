'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Apple,
  Award,
  BookOpen,
  FileSpreadsheet,
  FileText,
  Film,
  Folder,
  HeartPulse,
  Layers,
  Presentation,
  Salad,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import { FileFormat } from '@/lib/types';

export function SafePortalImage({
  src,
  alt,
  className = 'object-cover',
  fallbackTitle,
  palette = 'teal',
  priority = false,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  palette?: 'teal' | 'amber' | 'rose' | 'violet' | 'sky' | 'mint' | 'emerald';
  priority?: boolean;
}) {
  const [errored, setErrored] = useState(false);

  const paletteClasses: Record<string, string> = {
    teal: 'from-teal-50 via-emerald-50 to-cyan-100 text-teal-800',
    mint: 'from-emerald-50 via-teal-50 to-mint-100 text-emerald-800',
    emerald: 'from-emerald-50 via-green-50 to-teal-100 text-emerald-900',
    amber: 'from-amber-50 via-yellow-50 to-orange-100 text-amber-900',
    rose: 'from-rose-50 via-pink-50 to-fuchsia-100 text-rose-900',
    violet: 'from-violet-50 via-purple-50 to-indigo-100 text-violet-900',
    sky: 'from-sky-50 via-cyan-50 to-blue-100 text-sky-900',
  };

  if (!src || errored) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br p-5 text-center ${paletteClasses[palette] || paletteClasses.teal}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 shadow-xs">
          <Salad className="h-6 w-6" aria-hidden="true" />
        </div>
        {fallbackTitle && (
          <p className="mt-3 line-clamp-2 text-xs font-semibold leading-snug max-w-[180px]">
            {fallbackTitle}
          </p>
        )}
      </div>
    );
  }

  // Handle data URLs (user uploads in Admin Dashboard) cleanly with standard img tag
  if (src.startsWith('data:')) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setErrored(true)}
        className={`h-full w-full ${className}`}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}

export function DocumentFormatBadge({ format, size = 'md' }: { format: FileFormat; size?: 'sm' | 'md' | 'lg' }) {
  const styles: Record<FileFormat, { bg: string; border: string; text: string; icon: React.ReactNode }> = {
    PDF: {
      bg: 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      icon: <FileText className="h-4 w-4 text-rose-600" aria-hidden="true" />,
    },
    DOC: {
      bg: 'bg-sky-50',
      border: 'border-sky-200',
      text: 'text-sky-700',
      icon: <FileText className="h-4 w-4 text-sky-600" aria-hidden="true" />,
    },
    XLS: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      icon: <FileSpreadsheet className="h-4 w-4 text-emerald-600" aria-hidden="true" />,
    },
    PPT: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      icon: <Presentation className="h-4 w-4 text-amber-600" aria-hidden="true" />,
    },
    FOLDER: {
      bg: 'bg-teal-50',
      border: 'border-teal-200',
      text: 'text-teal-700',
      icon: <Folder className="h-4 w-4 text-teal-600" aria-hidden="true" />,
    },
  };

  const s = styles[format];
  const dims =
    size === 'sm'
      ? 'h-10 w-10 text-[10px]'
      : size === 'lg'
        ? 'h-14 w-14 text-xs'
        : 'h-12 w-12 text-[11px]';
  const labelSize =
    format === 'FOLDER'
      ? size === 'sm'
        ? 'text-[8px]'
        : size === 'lg'
          ? 'text-[10px]'
          : 'text-[9px]'
      : '';

  return (
    <div
      className={`flex shrink-0 flex-col items-center justify-center rounded-xl border ${s.bg} ${s.border} ${dims}`}
    >
      {s.icon}
      <span className={`mt-0.5 font-mono font-bold tracking-tight ${s.text} ${labelSize}`}>
        {format}
      </span>
    </div>
  );
}

export function MediaPosterArtwork({
  title,
  subtitle,
  topic,
  category,
  imageUrl,
  palette = 'mint',
  highlights = [],
}: {
  title: string;
  subtitle: string;
  topic: string;
  category: string;
  imageUrl?: string;
  palette?: 'mint' | 'rose' | 'amber' | 'violet' | 'sky' | 'emerald';
  highlights?: string[];
}) {
  if (imageUrl) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <SafePortalImage src={imageUrl} alt={title} fallbackTitle={title} palette={palette} />
      </div>
    );
  }

  const themes = {
    mint: {
      bg: 'bg-gradient-to-b from-teal-50 via-emerald-50/70 to-white',
      banner: 'bg-teal-600 text-white',
      accent: 'text-teal-800',
      ring: 'border-teal-200',
      iconBg: 'bg-teal-100 text-teal-700',
      icon: <Utensils className="h-7 w-7" aria-hidden="true" />,
    },
    rose: {
      bg: 'bg-gradient-to-b from-rose-50 via-pink-50/70 to-white',
      banner: 'bg-rose-600 text-white',
      accent: 'text-rose-900',
      ring: 'border-rose-200',
      iconBg: 'bg-rose-100 text-rose-700',
      icon: <HeartPulse className="h-7 w-7" aria-hidden="true" />,
    },
    amber: {
      bg: 'bg-gradient-to-b from-amber-50 via-yellow-50/70 to-white',
      banner: 'bg-amber-600 text-white',
      accent: 'text-amber-900',
      ring: 'border-amber-200',
      iconBg: 'bg-amber-100 text-amber-700',
      icon: <Apple className="h-7 w-7" aria-hidden="true" />,
    },
    violet: {
      bg: 'bg-gradient-to-b from-violet-50 via-purple-50/70 to-white',
      banner: 'bg-violet-600 text-white',
      accent: 'text-violet-900',
      ring: 'border-violet-200',
      iconBg: 'bg-violet-100 text-violet-700',
      icon: <ShieldCheck className="h-7 w-7" aria-hidden="true" />,
    },
    sky: {
      bg: 'bg-gradient-to-b from-sky-50 via-cyan-50/70 to-white',
      banner: 'bg-sky-600 text-white',
      accent: 'text-sky-900',
      ring: 'border-sky-200',
      iconBg: 'bg-sky-100 text-sky-700',
      icon: category === 'Video Edukasi' ? <Film className="h-7 w-7" aria-hidden="true" /> : <BookOpen className="h-7 w-7" aria-hidden="true" />,
    },
    emerald: {
      bg: 'bg-gradient-to-b from-emerald-50 via-green-50/70 to-white',
      banner: 'bg-emerald-600 text-white',
      accent: 'text-emerald-900',
      ring: 'border-emerald-200',
      iconBg: 'bg-emerald-100 text-emerald-700',
      icon: <Salad className="h-7 w-7" aria-hidden="true" />,
    },
  };

  const t = themes[palette];

  return (
    <div className={`flex h-full w-full flex-col justify-between p-4 ${t.bg}`}>
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className={`text-[10px] font-bold uppercase tracking-wider ${t.accent}`}>
            {category}
          </span>
          <span className="text-[10px] font-medium text-slate-500">{topic}</span>
        </div>
        <div className="mt-3 flex flex-col items-center text-center">
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${t.iconBg} shadow-xs`}>
            {t.icon}
          </div>
          <h4 className={`mt-3 font-display text-sm font-bold leading-snug ${t.accent} line-clamp-2`}>
            {title}
          </h4>
          <p className="mt-1 text-[11px] text-slate-600 line-clamp-1">{subtitle}</p>
        </div>
      </div>

      <div className={`mt-3 rounded-xl border bg-white/90 p-2.5 ${t.ring}`}>
        <div className="space-y-1.5">
          {highlights.slice(0, 2).map((point, idx) => (
            <p key={idx} className="text-[10px] leading-snug text-slate-700 line-clamp-1">
              • {point}
            </p>
          ))}
        </div>
        <div className={`mt-2 rounded-md px-2 py-1 text-center text-[10px] font-semibold ${t.banner}`}>
          Siap Cetak · Sahabat TPG
        </div>
      </div>
    </div>
  );
}

export function ProductCardArtwork({
  title,
  category,
  imageUrl,
  palette = 'teal',
}: {
  title: string;
  category: string;
  imageUrl?: string;
  palette?: 'teal' | 'amber' | 'rose' | 'violet' | 'sky';
}) {
  if (imageUrl) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <SafePortalImage src={imageUrl} alt={title} fallbackTitle={title} palette={palette} />
      </div>
    );
  }

  const themes = {
    teal: 'from-teal-50 via-emerald-50 to-cyan-100 text-teal-900 border-teal-200',
    amber: 'from-amber-50 via-yellow-50 to-orange-100 text-amber-900 border-amber-200',
    rose: 'from-rose-50 via-pink-50 to-fuchsia-100 text-rose-900 border-rose-200',
    violet: 'from-violet-50 via-purple-50 to-indigo-100 text-violet-900 border-violet-200',
    sky: 'from-sky-50 via-blue-50 to-cyan-100 text-sky-900 border-sky-200',
  };

  return (
    <div className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br p-5 text-center ${themes[palette]}`}>
      <div className="flex w-32 flex-col items-center rounded-xl border border-white/80 bg-white/95 p-3.5 shadow-sm">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
          {category === 'Flashcard' ? (
            <Layers className="h-5 w-5" aria-hidden="true" />
          ) : category === 'Buku Edukasi' ? (
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Award className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <p className="mt-2.5 text-[11px] font-bold leading-tight text-slate-800 line-clamp-3">
          {title}
        </p>
        <span className="mt-1.5 text-[10px] font-medium text-teal-700">{category}</span>
      </div>
    </div>
  );
}
