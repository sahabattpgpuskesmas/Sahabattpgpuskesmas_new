'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Heart,
  Image as ImageIcon,
  QrCode,
  Search,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useAppStore } from './AppStoreProvider';
import { HERO_IMAGE } from '@/lib/seed-data';
import { YouTubeSection } from './YouTubeSection';
import {
  DocumentFormatBadge,
  MediaPosterArtwork,
  SafePortalImage,
} from './VisualArtwork';
import {
  downloadEducationalMedia,
  downloadNutritionDocument,
  formatDateID,
} from '@/lib/download-helper';

const POPULAR_SEARCHES = ['SOP Gizi', 'Stunting', 'PMT', 'MPASI', 'Formulir'];

const MAIN_SHORTCUTS = [
  {
    title: 'Dokumen Gizi',
    subtitle: 'Download Gratis',
    href: '/dokumen',
    bg: 'bg-[#E6F7F2] hover:bg-[#D5F2EA]',
    iconColor: 'text-teal-700',
    icon: <FolderOpen className="h-7 w-7" aria-hidden="true" />,
  },
  {
    title: 'Artikel & Insight Gizi',
    subtitle: 'Inovasi & Tips',
    href: '/artikel',
    bg: 'bg-[#FCEBF1] hover:bg-[#F9DCE6]',
    iconColor: 'text-rose-600',
    icon: <BookOpen className="h-7 w-7" aria-hidden="true" />,
  },
  {
    title: 'Media Edukasi Gizi',
    subtitle: 'Poster & Leaflet',
    href: '/media-edukasi',
    bg: 'bg-[#EFEBFD] hover:bg-[#E4DCFB]',
    iconColor: 'text-violet-600',
    icon: <ImageIcon className="h-7 w-7" aria-hidden="true" />,
  },
  {
    title: 'Produk & Media Cetak',
    subtitle: 'Beli Online / E-Katalog',
    href: '/produk',
    bg: 'bg-[#FEF6DF] hover:bg-[#FDEEC4]',
    iconColor: 'text-amber-600',
    icon: <ShoppingCart className="h-7 w-7" aria-hidden="true" />,
  },
  {
    title: 'Komunitas Sahabat TPG',
    subtitle: 'Forum & Webinar',
    href: '/komunitas',
    bg: 'bg-[#E7F6F5] hover:bg-[#D5F0EE]',
    iconColor: 'text-emerald-700',
    icon: <Users className="h-7 w-7" aria-hidden="true" />,
  },
  {
    title: 'Donasi Pengembangan',
    subtitle: 'Dukung Portal',
    href: '/donasi',
    bg: 'bg-[#FCECF2] hover:bg-[#F9DCE7]',
    iconColor: 'text-pink-600',
    icon: <Heart className="h-7 w-7" aria-hidden="true" />,
  },
];

export function HomePageClient() {
  const {
    state,
    openGlobalSearch,
    incrementDocumentDownload,
    incrementMediaDownload,
    notify,
  } = useAppStore();
  const [heroQuery, setHeroQuery] = useState('');

  const latestDocs = state.documents.filter((d) => d.published).slice(0, 4);
  const latestArticles = state.articles.filter((a) => a.status === 'published').slice(0, 3);
  const latestMedia = state.educationalMedia.filter((m) => m.published).slice(0, 4);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openGlobalSearch(heroQuery);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-10">
      {/* 1. HERO SECTION */}
      <motion.section
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#E2F7F3] via-[#EEF9FA] to-[#D4F0EE] border border-teal-200/70 shadow-sm"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Copy & Search */}
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 lg:pr-6">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.16] tracking-tight text-[#0E3B49] text-balance">
              Pusat Referensi Tenaga Gizi Puskesmas
            </h1>
            <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-slate-700">
              Akses dokumen, media edukasi, artikel, dan berbagai sumber daya praktis untuk mendukung pelaksanaan program gizi di Puskesmas.
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-6 flex items-center rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-teal-200/80 focus-within:ring-2 focus-within:ring-teal-500"
            >
              <Search className="ml-3 h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Cari dokumen, artikel, media edukasi..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                aria-label="Cari dokumen, artikel, atau media edukasi"
              />
              <button
                type="submit"
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
              >
                Cari
              </button>
            </form>

            {/* Popular Searches */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Pencarian Populer:</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => openGlobalSearch(term)}
                  className="rounded-lg bg-white/90 px-2.5 py-1 font-medium text-slate-700 ring-1 ring-teal-200/70 hover:bg-teal-600 hover:text-white hover:ring-teal-600 transition-colors whitespace-nowrap"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          {/* Right Illustration */}
          <div className="relative min-h-[240px] sm:min-h-[320px] lg:col-span-6 lg:min-h-[380px]">
            <SafePortalImage
              src={HERO_IMAGE}
              alt="Ilustrasi Tenaga Pelaksana Gizi Puskesmas Indonesia di depan gedung Puskesmas"
              className="object-cover object-center"
              palette="teal"
              priority
            />
          </div>
        </div>
      </motion.section>

      {/* 2. SIX MAIN MENU CARDS */}
      <section aria-label="Menu Utama Portal">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {MAIN_SHORTCUTS.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`group flex flex-col items-center justify-center rounded-2xl p-5 text-center transition-all duration-200 hover:-translate-y-0.5 shadow-xs ${card.bg}`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-white/85 shadow-xs transition-transform group-hover:scale-105 ${card.iconColor}`}
              >
                {card.icon}
              </div>
              <h2 className="mt-3 font-display text-sm font-bold leading-snug text-slate-900">
                {card.title}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-slate-600">{card.subtitle}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. DOKUMEN TERBARU & ARTIKEL TERBARU */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* A. Dokumen Terbaru */}
        <section className="lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2.5">
              <FileText className="h-5 w-5 text-teal-600" aria-hidden="true" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                Dokumen Terbaru
              </h2>
            </div>
            <Link
              href="/dokumen"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {latestDocs.map((doc) => (
              <article
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs hover:border-teal-300 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <DocumentFormatBadge format={doc.fileFormat} size="sm" />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dokumen?q=${encodeURIComponent(doc.title)}`}
                      className="line-clamp-2 font-display text-sm font-bold leading-snug text-slate-900 hover:text-teal-700 transition-colors"
                    >
                      {doc.title}
                    </Link>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {doc.documentType} · {doc.programCategory} · {doc.fileSize}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {formatDateID(doc.uploadDate)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      downloadNutritionDocument(doc);
                      incrementDocumentDownload(doc.id);
                      notify({
                        type: 'success',
                        title: 'Dokumen diunduh',
                        description: doc.title,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-600 hover:text-white transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Unduh</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* D. Informasi Donasi Pengembangan Website */}
        <section className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2.5">
              <Heart className="h-5 w-5 text-rose-500" aria-hidden="true" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                Donasi Pengembangan
              </h2>
            </div>
            <Link
              href="/donasi#transparansi"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap"
            >
              <span>Laporan</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-1 flex-col justify-between rounded-2xl border border-teal-200 bg-gradient-to-br from-[#E6F7F3] to-[#F2FBFA] p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div className="flex-1">
                <h3 className="font-display text-lg font-bold leading-snug text-[#0E3B49]">
                  Dukung Pengembangan Website & Komunitas Sahabat TPG
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-700">
                  Donasi sukarela untuk keberlanjutan penyediaan dokumen gizi gratis, pembuatan media edukasi KIE, dan penyelenggaraan webinar komunitas TPG se-Indonesia.
                </p>
              </div>

              <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl border border-teal-200 bg-white p-2 text-center shadow-xs">
                {state.settings.qrisImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={state.settings.qrisImageUrl}
                    alt="QRIS Donasi Sahabat Tenaga Pelaksana Gizi"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <>
                    <QrCode className="h-9 w-9 text-teal-600" aria-hidden="true" />
                    <span className="mt-1.5 text-[10px] font-semibold leading-tight text-slate-600">
                      QRIS Resmi diatur Admin
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-teal-200/70 pt-4">
              <p className="text-xs font-medium text-teal-900">
                Sukarela · Transparan · Dapat diverifikasi
              </p>
              <Link
                href="/donasi"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                <span>Donasi Sekarang</span>
                <Heart className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* 4. ARTIKEL TERBARU */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-rose-600" aria-hidden="true" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              Artikel & Insight Terbaru
            </h2>
          </div>
          <Link
            href="/artikel"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {latestArticles.map((article) => (
            <Link
              key={article.id}
              href={`/artikel/${article.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-teal-300 transition-all"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <SafePortalImage
                  src={article.coverImage}
                  alt={article.title}
                  fallbackTitle={article.title}
                  palette={article.paletteTheme}
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
                    <span>{article.category}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-normal text-slate-500">{article.readTimeMinutes} mnt baca</span>
                  </div>
                  <h3 className="mt-2 line-clamp-2 font-display text-base font-bold leading-snug text-slate-900 group-hover:text-teal-700 transition-colors">
                    {article.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                    {article.excerpt}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                  <span>{formatDateID(article.publishedAt)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {article.views.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. MEDIA EDUKASI TERBARU */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="h-5 w-5 text-violet-600" aria-hidden="true" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              Media Edukasi Terbaru
            </h2>
          </div>
          <Link
            href="/media-edukasi"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {latestMedia.map((media) => (
            <article
              key={media.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-teal-300 transition-colors"
            >
              <Link
                href={`/media-edukasi?q=${encodeURIComponent(media.title)}`}
                className="relative aspect-[3/4] w-full overflow-hidden border-b border-slate-100"
              >
                <MediaPosterArtwork
                  title={media.title}
                  subtitle={media.subtitle}
                  topic={media.topic}
                  category={media.mediaCategory}
                  imageUrl={media.imageUrl}
                  palette={media.paletteTheme}
                  highlights={media.keyHighlights}
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-xs font-medium text-violet-700">
                    {media.mediaCategory} · {media.topic}
                  </p>
                  <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold text-slate-900">
                    {media.title}
                  </h3>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {media.fileFormat} · {media.fileSize}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      downloadEducationalMedia(media);
                      incrementMediaDownload(media.id);
                      notify({
                        type: 'success',
                        title: 'Media edukasi diunduh',
                        description: media.title,
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-600 hover:text-white transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Unduh</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. VIDEO EDUKASI YOUTUBE @tenagagiziindonesia */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        <YouTubeSection />
      </div>
    </div>
  );
}
