'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useAppStore } from './AppStoreProvider';
import { formatCurrencyIDR } from '@/lib/download-helper';

export function GlobalSearchModal() {
  const { globalSearchOpen, globalSearchInitialQuery } = useAppStore();
  if (!globalSearchOpen) return null;
  return (
    <GlobalSearchModalInner
      key={globalSearchInitialQuery}
      initialQuery={globalSearchInitialQuery}
    />
  );
}

function GlobalSearchModalInner({ initialQuery }: { initialQuery: string }) {
  const { state, closeGlobalSearch } = useAppStore();
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeGlobalSearch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeGlobalSearch]);

  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    const q = trimmed;
    const matchText = (text: string) => (!q ? true : text.toLowerCase().includes(q));

    const docs = state.documents
      .filter(
        (d) =>
          d.published &&
          (matchText(d.title) ||
            matchText(d.description) ||
            matchText(d.programCategory) ||
            matchText(d.documentType))
      )
      .slice(0, 4);

    const articles = state.articles
      .filter(
        (a) =>
          a.status === 'published' &&
          (matchText(a.title) || matchText(a.excerpt) || matchText(a.category))
      )
      .slice(0, 4);

    const media = state.educationalMedia
      .filter(
        (m) =>
          m.published &&
          (matchText(m.title) ||
            matchText(m.description) ||
            matchText(m.topic) ||
            matchText(m.mediaCategory))
      )
      .slice(0, 4);

    const products = state.products
      .filter(
        (p) => matchText(p.title) || matchText(p.description) || matchText(p.category)
      )
      .slice(0, 4);

    const discussions = state.discussions
      .filter(
        (t) =>
          t.status === 'active' &&
          (matchText(t.title) || matchText(t.body) || matchText(t.category))
      )
      .slice(0, 4);

    const total = docs.length + articles.length + media.length + products.length + discussions.length;
    return { docs, articles, media, products, discussions, total };
  }, [state, trimmed]);

  const navigateTo = (href: string) => {
    closeGlobalSearch();
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-12 sm:pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Global Sahabat Tenaga Pelaksana Gizi"
      onClick={closeGlobalSearch}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <Search className="h-5 w-5 text-teal-600 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari dokumen SOP, artikel gizi, poster MPASI, produk, atau diskusi..."
            className="w-full bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              Hapus
            </button>
          )}
          <button
            type="button"
            onClick={closeGlobalSearch}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Tutup pencarian"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Popular shortcuts */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 text-xs">
          <span className="font-medium text-slate-500">Populer:</span>
          {['SOP', 'Stunting', 'PMT', 'MPASI', 'EPPGBM', 'Anemia'].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="rounded-md bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200 hover:border-teal-300 hover:text-teal-700 transition-colors"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Grouped Results */}
        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          {results.total === 0 ? (
            <div className="py-10 text-center">
              <p className="text-base font-semibold text-slate-800">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Coba gunakan kata kunci lain seperti SOP, Stunting, PMT, MPASI, atau EPPGBM.
              </p>
            </div>
          ) : (
            <>
              {results.docs.length > 0 && (
                <section>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Dokumen Gizi ({results.docs.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigateTo(`/dokumen?q=${encodeURIComponent(query)}`)}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      Lihat semua dokumen
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {results.docs.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => navigateTo(`/dokumen?q=${encodeURIComponent(doc.title)}`)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-teal-50/50 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{doc.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {doc.documentType} · {doc.programCategory} · {doc.fileFormat} · {doc.fileSize}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {results.articles.length > 0 && (
                <section>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Artikel & Insight Gizi ({results.articles.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigateTo('/artikel')}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      Lihat semua artikel
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {results.articles.map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => navigateTo(`/artikel/${art.slug}`)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-rose-50/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{art.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {art.category} · {art.authorName} · {art.views.toLocaleString('id-ID')} pembaca
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {results.media.length > 0 && (
                <section>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700">
                      <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Media Edukasi Gizi ({results.media.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigateTo('/media-edukasi')}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      Lihat semua media
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {results.media.map((med) => (
                      <button
                        key={med.id}
                        type="button"
                        onClick={() => navigateTo(`/media-edukasi?q=${encodeURIComponent(med.title)}`)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-violet-50/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{med.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {med.mediaCategory} · {med.topic} · {med.fileFormat} ({med.fileSize})
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {results.products.length > 0 && (
                <section>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      Produk & Media Cetak ({results.products.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigateTo('/produk')}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      Lihat katalog
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {results.products.map((prd) => (
                      <button
                        key={prd.id}
                        type="button"
                        onClick={() => navigateTo(`/produk?q=${encodeURIComponent(prd.title)}`)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-amber-50/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{prd.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            {prd.category} · {formatCurrencyIDR(prd.price)}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {results.discussions.length > 0 && (
                <section>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      Diskusi Komunitas ({results.discussions.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigateTo('/komunitas')}
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      Buka forum
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {results.discussions.map((disc) => (
                      <button
                        key={disc.id}
                        type="button"
                        onClick={() => navigateTo(`/komunitas?topic=${disc.id}`)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-emerald-50/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{disc.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {disc.category} · oleh {disc.authorPuskesmas}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
