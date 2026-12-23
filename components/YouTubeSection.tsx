'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ExternalLink, Instagram, Play, Youtube } from 'lucide-react';
import { OFFICIAL_PROFILE, YOUTUBE_VIDEOS } from '@/lib/brand';

interface YouTubeSectionProps {
  title?: string;
  subtitle?: string;
}

export function YouTubeSection({
  title = 'Video Edukasi Tenaga Gizi Indonesia',
  subtitle = 'Tonton langsung tutorial teknis, edukasi gizi masyarakat, dan diskusi profesi TPG dari kanal resmi YouTube @tenagagiziindonesia.',
}: YouTubeSectionProps) {
  const [activeVideoId, setActiveVideoId] = useState(YOUTUBE_VIDEOS[0].id);
  const activeVideo =
    YOUTUBE_VIDEOS.find((v) => v.id === activeVideoId) || YOUTUBE_VIDEOS[0];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600">
            <Youtube className="h-4 w-4" aria-hidden="true" />
            <span>YouTube {OFFICIAL_PROFILE.youtubeHandle}</span>
          </div>
          <h2 className="mt-1 font-display text-lg sm:text-2xl font-bold text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={OFFICIAL_PROFILE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-pink-200 bg-pink-50 px-3.5 py-2 text-xs font-semibold text-pink-800 hover:bg-pink-100 transition-colors whitespace-nowrap"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
            <span>{OFFICIAL_PROFILE.instagramHandle}</span>
            <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
          </a>
          <a
            href={OFFICIAL_PROFILE.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors whitespace-nowrap"
          >
            <Youtube className="h-4 w-4" aria-hidden="true" />
            <span>Buka Channel</span>
            <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Embedded Player + Playlist Sidebar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="relative aspect-video w-full bg-slate-900">
            <iframe
              key={activeVideo.id}
              src={`https://www.youtube.com/embed/${activeVideo.id}?rel=0`}
              title={activeVideo.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-teal-700">
                {activeVideo.category} · Tenaga Gizi Indonesia
              </p>
              <h3 className="mt-0.5 font-display text-sm sm:text-base font-bold text-slate-900 line-clamp-2">
                {activeVideo.title}
              </h3>
            </div>
            <a
              href={activeVideo.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <span>Tonton di YouTube</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Daftar Putar ({YOUTUBE_VIDEOS.length} Video)
            </span>
            <span className="text-[11px] font-medium text-teal-700">
              Pilih untuk memutar
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 lg:max-h-[385px] xl:max-h-[445px] lg:overflow-y-auto lg:pr-1">
            {YOUTUBE_VIDEOS.map((video) => {
            const isActive = video.id === activeVideo.id;
            return (
              <button
                key={video.id}
                type="button"
                onClick={() => setActiveVideoId(video.id)}
                className={`group flex items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                  isActive
                    ? 'border-teal-400 bg-teal-50/70 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50'
                }`}
              >
                <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  <Image
                    src={video.thumbnailUrl}
                    alt={video.title}
                    fill
                    sizes="112px"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div
                    className={`absolute inset-0 flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-teal-900/45'
                        : 'bg-slate-900/25 group-hover:bg-slate-900/40'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full shadow-xs ${
                        isActive ? 'bg-teal-600 text-white' : 'bg-white/95 text-slate-900'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-teal-700">{video.category}</p>
                  <h4
                    className={`mt-0.5 line-clamp-2 text-xs font-bold leading-snug ${
                      isActive ? 'text-teal-950' : 'text-slate-900'
                    }`}
                  >
                    {video.title}
                  </h4>
                  {isActive && (
                    <span className="mt-1 inline-block text-[10px] font-semibold text-teal-700">
                      Sedang Diputar
                    </span>
                  )}
                </div>
              </button>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
