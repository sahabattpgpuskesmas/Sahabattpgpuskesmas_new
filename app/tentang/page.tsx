'use client';

import React from 'react';
import Link from 'next/link';
import {
  Baby,
  Compass,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Sparkles,
  Target,
  Users,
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
  STRUKTUR_PENGURUS,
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

      {/* Struktur Pengurus & Kontak Resmi (Lampiran 2 Hal. 5–6) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Struktur Pengurus
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
            Tim Penggerak Sahabat TPG Puskesmas
          </h2>
          <div
            className={`mt-6 grid grid-cols-1 gap-4 ${
              STRUKTUR_PENGURUS.length === 1 ? 'max-w-xs mx-auto' : 'sm:grid-cols-2'
            }`}
          >
            {STRUKTUR_PENGURUS.map((person, idx) => (
              <div
                key={person.name}
                className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-gradient-to-b from-teal-50/70 to-white p-6 text-center"
              >
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-white shadow-sm ${
                    idx === 0 ? 'bg-teal-600' : 'bg-emerald-600'
                  }`}
                >
                  {person.initials}
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                  {person.name}
                </h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-teal-700">
                  {person.role}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Kontak & Kanal Resmi
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              Terhubung dengan Sahabat TPG Puskesmas
            </h2>

            <ul className="mt-5 space-y-3.5 text-sm text-slate-700">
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

          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-slate-100 pt-5">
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
