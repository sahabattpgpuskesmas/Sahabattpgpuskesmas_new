'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { SafePortalImage } from '@/components/VisualArtwork';
import {
  INNOVATION_ITEMS,
  InnovationCategory,
  InnovationShowcaseItem,
} from '@/lib/innovations-data';
import { OFFICIAL_PROFILE, buildWhatsAppUrl } from '@/lib/brand';

const CATEGORIES: ('ALL' | InnovationCategory)[] = [
  'ALL',
  'Monitoring Gizi',
  'PMT Lokal',
  'Lintas Sektor',
  'Media KIE',
  'Alat Peraga',
  'Pemberdayaan Kader',
];

export default function InovasiPage() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | InnovationCategory>('ALL');
  const [selectedItem, setSelectedItem] = useState<InnovationShowcaseItem | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INNOVATION_ITEMS.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (
        q &&
        !(
          item.title.toLowerCase().includes(q) ||
          item.shortSummary.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.impactHighlight.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [query, selectedCategory]);

  const generalWaUrl = buildWhatsAppUrl(
    'Halo Admin Sahabat Tenaga Pelaksana Gizi Puskesmas, saya ingin berkonsultasi mengenai inovasi program gizi.'
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700 transition-colors">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Inovasi</span>
      </nav>

      {/* Hero Banner */}
      <section className="overflow-hidden rounded-3xl border border-teal-200/70 bg-gradient-to-br from-[#E2F7F3] via-[#F2FBF9] to-[#FEF7E6] p-6 sm:p-10 shadow-xs">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-teal-800 ring-1 ring-teal-200/80">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span>Galeri Inovasi Gizi Puskesmas</span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold leading-tight text-[#0E3B49]">
              Inovasi Sahabat Tenaga Pelaksana Gizi Puskesmas
            </h1>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-700">
              Kumpulan praktik cerdas, model intervensi lapangan, media edukasi visual, dan alat peraga gizi Puskesmas. Klik tombol WhatsApp untuk konsultasi, kolaborasi, atau replikasi inovasi.
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200/80 bg-white/95 p-5 shadow-xs lg:w-80 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Kontak WhatsApp Resmi
                </p>
                <p className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
                  {OFFICIAL_PROFILE.whatsappDisplay}
                </p>
              </div>
            </div>
            <a
              href={generalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Chat WhatsApp Sekarang</span>
            </a>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="mt-6 space-y-4">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari inovasi (misal: DERMAGA GIZI, PMT lokal, flipchart, kader...)"
              className="w-full rounded-xl border border-teal-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-white/90 text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50 hover:text-teal-800'
                  }`}
                >
                  {cat === 'ALL' ? 'Semua Inovasi' : cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Innovation Thumbnail Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
          <Lightbulb className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
          <h2 className="mt-3 font-display text-base font-bold text-slate-900">
            Inovasi tidak ditemukan
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Coba kata kunci lain atau pilih kategori &ldquo;Semua Inovasi&rdquo;.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const itemWaUrl = buildWhatsAppUrl(item.whatsappPrompt);
            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-teal-300 hover:shadow-md transition-all"
              >
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 text-left focus:outline-none"
                >
                  <SafePortalImage
                    src={item.thumbnailUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    palette="teal"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-teal-800 shadow-xs backdrop-blur-xs">
                    {item.category}
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="font-display text-base font-bold leading-snug text-slate-900 group-hover:text-teal-700 transition-colors">
                      {item.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-xs sm:text-sm leading-relaxed text-slate-600">
                      {item.shortSummary}
                    </p>
                    <p className="mt-3 rounded-xl bg-teal-50/70 px-3 py-2 text-xs font-semibold text-teal-900">
                      {item.impactHighlight}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 transition-colors whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Detail</span>
                    </button>
                    <a
                      href={itemWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WA: {OFFICIAL_PROFILE.whatsappDisplay}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl bg-white shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative min-h-[240px] bg-slate-100 md:col-span-5 md:min-h-full">
              <SafePortalImage
                src={selectedItem.thumbnailUrl}
                alt={selectedItem.title}
                fallbackTitle={selectedItem.title}
                palette="teal"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-7">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      {selectedItem.category}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-extrabold text-slate-900">
                      {selectedItem.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                    aria-label="Tutup detail inovasi"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 space-y-3 text-xs sm:text-sm leading-relaxed text-slate-700">
                  <div>
                    <p className="font-bold text-slate-900">Tantangan Lapangan</p>
                    <p className="mt-0.5 text-slate-600">{selectedItem.challenge}</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Solusi Inovatif</p>
                    <p className="mt-0.5 text-slate-600">{selectedItem.solution}</p>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-teal-50/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-900">
                    Keunggulan & Dampak Utama
                  </p>
                  <p className="mt-1 text-xs font-semibold text-teal-800">
                    {selectedItem.impactHighlight}
                  </p>
                  <ul className="mt-2.5 space-y-1.5">
                    {selectedItem.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                <a
                  href={buildWhatsAppUrl(selectedItem.whatsappPrompt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Hubungi WA ({OFFICIAL_PROFILE.whatsappDisplay})</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
