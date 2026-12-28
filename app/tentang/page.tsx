'use client';

import React from 'react';
import Link from 'next/link';
import {
  Baby,
  Compass,
  Crown,
  ExternalLink,
  FileText,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Instagram,
  Lightbulb,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  Phone,
  Quote,
  Sparkles,
  Target,
  Users,
  Wallet,
  Youtube,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { HERO_IMAGE } from '@/lib/seed-data';
import { SafePortalImage } from '@/components/VisualArtwork';
import { YouTubeSection } from '@/components/YouTubeSection';
import { BrandLogo } from '@/components/BrandLogo';
import {
  FOKUS_KEGIATAN,
  MISI_SAHABAT_TPG,
  OFFICIAL_PROFILE,
  RINGKASAN_SINGKAT,
  STRUKTUR_KEPENGURUSAN,
  VISI_SAHABAT_TPG,
} from '@/lib/brand';

const TONE_STYLES = {
  teal: 'bg-[#E6F7F2] text-teal-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  rose: 'bg-[#FCEBF1] text-rose-600',
  violet: 'bg-[#EFEBFD] text-violet-700',
  amber: 'bg-amber-50 text-amber-700',
  sky: 'bg-sky-50 text-sky-700',
};

const FOCUS_ICONS = [
  <HeartHandshake key="bumil" className="h-5 w-5" aria-hidden="true" />,
  <Baby key="busui" className="h-5 w-5" aria-hidden="true" />,
  <Sparkles key="balita" className="h-5 w-5" aria-hidden="true" />,
  <GraduationCap key="sekolah" className="h-5 w-5" aria-hidden="true" />,
  <Users key="pus" className="h-5 w-5" aria-hidden="true" />,
  <Compass key="lintas" className="h-5 w-5" aria-hidden="true" />,
  <Target key="nakes" className="h-5 w-5" aria-hidden="true" />,
];

export default function TentangPage() {
  const { state } = useAppStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Tentang Kami</span>
      </nav>

      {/* Hero with Official Logo & Ringkasan Singkat (Lampiran 2) */}
      <section className="overflow-hidden rounded-3xl border border-teal-200/70 bg-gradient-to-br from-[#E4F7F4] via-[#F2FBF9] to-white shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="p-6 sm:p-10 lg:col-span-7 flex flex-col justify-center">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="flex shrink-0 items-center justify-center rounded-2xl bg-white/95 px-4 py-3.5 ring-1 ring-teal-200/80 shadow-xs">
                <BrandLogo variant="full" size="md" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Profil Resmi · Sahabat TPG Puskesmas
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold leading-tight text-[#0E3B49]">
                  Sahabat Tenaga Pelaksana Gizi Puskesmas
                </h1>
              </div>
            </div>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-slate-700">
              {RINGKASAN_SINGKAT}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dokumen"
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                Jelajahi Dokumen Gizi
              </Link>
              <a
                href={OFFICIAL_PROFILE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-pink-200 bg-white px-4 py-2.5 text-sm font-semibold text-pink-700 hover:bg-pink-50 transition-colors"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                <span>{OFFICIAL_PROFILE.instagramHandle}</span>
              </a>
              <a
                href={OFFICIAL_PROFILE.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
              >
                <Youtube className="h-4 w-4" aria-hidden="true" />
                <span>{OFFICIAL_PROFILE.youtubeHandle}</span>
              </a>
            </div>
          </div>
          <div className="relative min-h-[260px] lg:col-span-5">
            <SafePortalImage
              src={HERO_IMAGE}
              alt="Tenaga Pelaksana Gizi Puskesmas Indonesia"
              palette="teal"
            />
          </div>
        </div>
      </section>

      {/* Visi & Misi (Lampiran 2 Hal. 2) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-3xl border border-teal-200/80 bg-gradient-to-br from-[#0F766E] to-[#0E4D57] p-7 sm:p-8 text-white shadow-xs flex flex-col justify-between">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-teal-100">
              <Compass className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-teal-200">
              Visi Sahabat TPG Puskesmas
            </p>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-extrabold leading-snug text-white text-balance">
              &ldquo;{VISI_SAHABAT_TPG}&rdquo;
            </h2>
          </div>

          <div className="mt-8 rounded-2xl bg-white/10 p-4 border border-white/15">
            <Quote className="h-5 w-5 text-teal-200" aria-hidden="true" />
            <p className="mt-2 text-xs sm:text-sm italic leading-relaxed text-teal-50">
              &ldquo;{OFFICIAL_PROFILE.quote}&rdquo;
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-7 sm:p-8 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Misi Sahabat TPG Puskesmas
          </p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
            Tiga Langkah Utama Penguatan Pelayanan Gizi
          </h2>
          <div className="mt-6 space-y-4">
            {MISI_SAHABAT_TPG.map((misi, idx) => (
              <div
                key={misi}
                className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 font-display text-sm font-extrabold text-white tabular-nums">
                  {idx + 1}
                </span>
                <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-800 pt-1">
                  {misi}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fokus Kegiatan Berbasis Siklus Hidup (Lampiran 2 Hal. 3–4) */}
      <section className="space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Fokus Kegiatan
          </p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
            Intervensi Kegiatan Berbasis Siklus Hidup & Lintas Sektor
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Sahabat TPG Puskesmas adalah wadah bagi tenaga gizi puskesmas untuk melahirkan kegiatan inovatif di berbagai siklus kehidupan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FOKUS_KEGIATAN.map((item, idx) => {
            const isLast = idx === FOKUS_KEGIATAN.length - 1;
            return (
              <div
                key={item.title}
                className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-teal-200 transition-colors ${
                  isLast
                    ? 'sm:col-span-2 lg:col-span-3 flex flex-col sm:flex-row sm:items-center gap-4 bg-gradient-to-r from-[#F0FBF8] to-white'
                    : ''
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONE_STYLES[item.tone]}`}
                >
                  {FOCUS_ICONS[idx]}
                </div>
                <div className={isLast ? 'flex-1' : ''}>
                  <h3
                    className={`font-display text-base font-bold text-slate-900 ${
                      isLast ? '' : 'mt-3.5'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Struktur Kepengurusan — Bagan Organisasi 3 Tingkat */}
      <section className="rounded-3xl border border-slate-200 bg-gradient-to-b from-[#F4FBF9] via-white to-white p-5 sm:p-8 lg:p-10 shadow-xs">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Struktur Kepengurusan
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#0E3B49]">
            Tim Penggerak Sahabat TPG Puskesmas
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
            Kolaborasi tenaga gizi Puskesmas Indonesia dalam penguatan kompetensi, inovasi, dan edukasi masyarakat.
          </p>
          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-teal-100 bg-white px-4 py-1.5 text-[11px] font-semibold text-slate-600 shadow-2xs">
            <span><strong className="text-teal-800">1</strong> Founder</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span><strong className="text-emerald-700">1</strong> Bendahara</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span><strong className="text-sky-700">2</strong> Sekretaris</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span><strong className="text-violet-700">3</strong> Bidang</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span><strong className="text-slate-900">18</strong> Pengurus</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center">
          {/* LEVEL 1: FOUNDER */}
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-teal-600/30 bg-white shadow-md shadow-teal-900/5">
            <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#0F766E] to-[#0E4D57] px-4 py-2.5 text-xs font-extrabold uppercase tracking-widest text-amber-200">
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{STRUKTUR_KEPENGURUSAN.founder.role}</span>
            </div>
            <div className="flex items-center justify-center gap-4 px-5 py-5">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-teal-700 font-display text-lg font-extrabold text-white shadow-sm">
                {STRUKTUR_KEPENGURUSAN.founder.initials}
              </div>
              <div className="min-w-0 text-left">
                <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0E3B49] leading-snug">
                  {STRUKTUR_KEPENGURUSAN.founder.name}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-teal-700">
                  Pendiri &amp; Pembina Sahabat TPG Puskesmas
                </p>
              </div>
            </div>
          </div>

          {/* Vertical stem from Founder */}
          <div className="relative flex flex-col items-center" aria-hidden="true">
            <span className="h-2 w-2 -mt-1 rounded-full bg-teal-500 ring-2 ring-white z-10" />
            <div className="h-7 w-0.5 bg-teal-400" />
          </div>

          {/* LEVEL 2: BENDAHARA & SEKRETARIS (exact padded-column connectors) */}
          <div className="grid w-full max-w-3xl grid-cols-1 sm:grid-cols-2">
            {/* Column 1: Bendahara */}
            <div className="flex flex-col sm:px-3">
              {/* Top half-line connector (desktop/tablet) */}
              <div className="relative hidden sm:block h-6 w-full" aria-hidden="true">
                <div className="absolute left-1/2 right-0 top-0 h-0.5 bg-teal-400" />
                <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-0.5 bg-teal-400" />
                <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white z-10" />
              </div>

              <article className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-xs">
                <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-white">
                  <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                    <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                    Bendahara
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-100">
                    Keuangan
                  </span>
                </div>
                <ul className="flex flex-1 flex-col justify-center divide-y divide-slate-100 px-4 py-3">
                  {STRUKTUR_KEPENGURUSAN.bendahara.map((person) => (
                    <li key={person.name} className="flex items-center gap-3 py-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 font-display text-xs font-extrabold text-emerald-700 ring-1 ring-emerald-200">
                        {person.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 leading-snug">
                          {person.name}
                        </p>
                        <p className="text-[11px] text-slate-500">Bendahara Umum</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </article>

              {/* Bottom collector half-line (desktop/tablet) */}
              <div className="relative hidden sm:block h-6 w-full" aria-hidden="true">
                <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-0.5 bg-teal-400" />
                <div className="absolute left-1/2 right-0 bottom-0 h-0.5 bg-teal-400" />
              </div>
            </div>

            {/* Mobile connector between Bendahara & Sekretaris */}
            <div className="flex justify-center sm:hidden" aria-hidden="true">
              <div className="h-5 w-0.5 bg-teal-300" />
            </div>

            {/* Column 2: Sekretaris */}
            <div className="flex flex-col sm:px-3">
              {/* Top half-line connector (desktop/tablet) */}
              <div className="relative hidden sm:block h-6 w-full" aria-hidden="true">
                <div className="absolute left-0 right-1/2 top-0 h-0.5 bg-teal-400" />
                <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-0.5 bg-teal-400" />
                <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-2 w-2 rounded-full bg-sky-500 ring-2 ring-white z-10" />
              </div>

              <article className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-xs">
                <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-sky-600 to-cyan-600 px-4 py-2.5 text-white">
                  <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Sekretaris
                  </span>
                  <span className="text-[10px] font-semibold text-sky-100">
                    Administrasi
                  </span>
                </div>
                <ul className="flex flex-1 flex-col justify-center divide-y divide-slate-100 px-4 py-3">
                  {STRUKTUR_KEPENGURUSAN.sekretaris.map((person, idx) => (
                    <li key={person.name} className="flex items-center gap-3 py-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 font-display text-xs font-extrabold text-sky-700 ring-1 ring-sky-200">
                        {person.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 leading-snug">
                          {person.name}
                        </p>
                        <p className="text-[11px] text-slate-500">Sekretaris {idx + 1}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </article>

              {/* Bottom collector half-line (desktop/tablet) */}
              <div className="relative hidden sm:block h-6 w-full" aria-hidden="true">
                <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-0.5 bg-teal-400" />
                <div className="absolute left-0 right-1/2 bottom-0 h-0.5 bg-teal-400" />
              </div>
            </div>
          </div>

          {/* Central trunk dropping to Level 3 (3 Bidang) */}
          <div className="relative flex flex-col items-center" aria-hidden="true">
            <span className="hidden sm:block h-2 w-2 -mt-1 rounded-full bg-teal-500 ring-2 ring-white z-10" />
            <div className="h-7 w-0.5 bg-teal-400" />
          </div>

          {/* LEVEL 3: 3 BIDANG (exact padded-column connectors) */}
          <div className="grid w-full grid-cols-1 lg:grid-cols-3 items-stretch">
            {STRUKTUR_KEPENGURUSAN.bidang.map((bidang, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === STRUKTUR_KEPENGURUSAN.bidang.length - 1;
              const toneMap = {
                teal: {
                  border: 'border-teal-200',
                  header: 'from-teal-700 to-teal-600',
                  dot: 'bg-teal-500',
                  badgeBg: 'bg-teal-50 text-teal-700 ring-teal-200',
                  icon: <Handshake className="h-4 w-4 shrink-0" aria-hidden="true" />,
                },
                emerald: {
                  border: 'border-emerald-200',
                  header: 'from-emerald-700 to-emerald-600',
                  dot: 'bg-emerald-500',
                  badgeBg: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
                  icon: <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />,
                },
                violet: {
                  border: 'border-violet-200',
                  header: 'from-violet-700 to-indigo-600',
                  dot: 'bg-violet-500',
                  badgeBg: 'bg-violet-50 text-violet-700 ring-violet-200',
                  icon: <Megaphone className="h-4 w-4 shrink-0" aria-hidden="true" />,
                },
              }[bidang.tone];

              return (
                <div key={bidang.id} className="flex flex-col lg:px-2.5">
                  {/* Top connector T-branch (desktop lg+) */}
                  <div className="relative hidden lg:block h-6 w-full" aria-hidden="true">
                    {isFirst && (
                      <div className="absolute left-1/2 right-0 top-0 h-0.5 bg-teal-400" />
                    )}
                    {!isFirst && !isLast && (
                      <div className="absolute left-0 right-0 top-0 h-0.5 bg-teal-400" />
                    )}
                    {isLast && (
                      <div className="absolute left-0 right-1/2 top-0 h-0.5 bg-teal-400" />
                    )}
                    <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-0.5 bg-teal-400" />
                    <span
                      className={`absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-2 w-2 rounded-full ${toneMap.dot} ring-2 ring-white z-10`}
                    />
                  </div>

                  {/* Mobile / tablet vertical gap connector between stacked bidang cards */}
                  {!isFirst && (
                    <div className="flex justify-center lg:hidden" aria-hidden="true">
                      <div className="h-5 w-0.5 bg-teal-300" />
                    </div>
                  )}

                  <article
                    className={`flex w-full flex-1 flex-col overflow-hidden rounded-2xl border ${toneMap.border} bg-white shadow-xs`}
                  >
                    {/* Header with equal min-height so all 3 coordinator rows align */}
                    <div
                      className={`flex min-h-[60px] items-center gap-2.5 bg-gradient-to-r ${toneMap.header} px-4 py-3 text-white`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                        {toneMap.icon}
                      </span>
                      <h3 className="font-display text-xs font-extrabold uppercase tracking-wide leading-snug">
                        {bidang.title}
                      </h3>
                    </div>

                    {/* Koordinator (disorot amber, sejajar di ketiga kolom) */}
                    <div className="border-b border-amber-200/80 bg-gradient-to-r from-amber-50 via-amber-50/70 to-orange-50/60 px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 font-display text-xs font-extrabold text-white shadow-xs">
                          {bidang.coordinator.initials}
                        </span>
                        <div className="min-w-0">
                          <span className="inline-block rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                            Koordinator
                          </span>
                          <p className="mt-0.5 text-sm font-extrabold text-slate-900 leading-snug">
                            {bidang.coordinator.name}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Anggota Bidang */}
                    <ul className="flex-1 divide-y divide-slate-100 px-4 py-2">
                      {bidang.members.map((member) => (
                        <li key={member.name} className="flex items-center gap-3 py-2.5">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-[11px] font-bold ring-1 ${toneMap.badgeBg}`}
                          >
                            {member.initials}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                            {member.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Kontak & Kanal Resmi */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Kontak & Kanal Resmi
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              Terhubung dengan Sahabat TPG Puskesmas
            </h2>

            <ul className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">Telepon / WhatsApp:</strong>{' '}
                  <a
                    href={`https://wa.me/62${OFFICIAL_PROFILE.phone.replace(/^0/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-teal-700 hover:underline tabular-nums"
                  >
                    {OFFICIAL_PROFILE.phone}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">Email:</strong>{' '}
                  <a
                    href={`mailto:${state.settings.contactEmail || OFFICIAL_PROFILE.email}`}
                    className="font-semibold text-teal-700 hover:underline"
                  >
                    {state.settings.contactEmail || OFFICIAL_PROFILE.email}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">Alamat:</strong> {OFFICIAL_PROFILE.address}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">Facebook:</strong> {OFFICIAL_PROFILE.facebookHandle}
                </span>
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-2.5 lg:col-span-5 lg:justify-end">
            <a
              href={OFFICIAL_PROFILE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-pink-700 transition-colors"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              <span>Follow Instagram</span>
              <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
            </a>
            <a
              href={OFFICIAL_PROFILE.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
            >
              <Youtube className="h-4 w-4" aria-hidden="true" />
              <span>Subscribe YouTube</span>
              <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Embedded YouTube Videos */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <YouTubeSection />
      </div>
    </div>
  );
}
