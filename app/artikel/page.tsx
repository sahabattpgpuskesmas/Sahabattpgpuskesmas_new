'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, BookOpen, Calendar, Eye, Search, TrendingUp } from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { SafePortalImage } from '@/components/VisualArtwork';
import { ArticleCategory } from '@/lib/types';
import { formatDateID } from '@/lib/download-helper';

const CATEGORIES: Array<'Semua Artikel' | ArticleCategory> = [
  'Semua Artikel',
  'Kegiatan',
  'Inovasi',
  'Tips & Edukasi',
  'Kisah Inspiratif',
];

function ArtikelPageContent() {
  const { state } = useAppStore();
  const searchParams = useSearchParams();
  const catParam = searchParams.get('cat') as ArticleCategory | null;

  const categories = useMemo(() => {
    const active = state.articleCategories.filter((c) => c.active).map((c) => c.name);
    return ['Semua Artikel', ...(active.length > 0 ? active : CATEGORIES.slice(1))];
  }, [state.articleCategories]);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua Artikel' | ArticleCategory>(
    catParam ? catParam : 'Semua Artikel'
  );

  const publishedArticles = useMemo(
    () => state.articles.filter((a) => a.status === 'published'),
    [state.articles]
  );

  const featuredArticle = useMemo(
    () => publishedArticles.find((a) => a.featured) || publishedArticles[0],
    [publishedArticles]
  );

  const popularArticles = useMemo(
    () => [...publishedArticles].sort((a, b) => b.views - a.views).slice(0, 4),
    [publishedArticles]
  );

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedArticles.filter((art) => {
      if (selectedCategory !== 'Semua Artikel' && art.category !== selectedCategory) {
        return false;
      }
      if (
        q &&
        !(
          art.title.toLowerCase().includes(q) ||
          art.excerpt.toLowerCase().includes(q) ||
          art.authorName.toLowerCase().includes(q) ||
          art.tags.some((t) => t.toLowerCase().includes(q))
        )
      ) {
        return false;
      }
      return true;
    });
  }, [publishedArticles, selectedCategory, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-7">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700 transition-colors">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Artikel & Insight Gizi</span>
      </nav>

      {/* Header Banner */}
      <section className="rounded-3xl border border-rose-200/60 bg-gradient-to-r from-[#FDF1F5] via-[#FFF8FA] to-[#E6F7F3] p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0E3B49]">
              Artikel & Insight Gizi
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
              Informasi terkini, praktik baik, inovasi program, tips edukasi, dan kisah inspiratif Tenaga Pelaksana Gizi Puskesmas di seluruh Indonesia.
            </p>
          </div>
          <div className="hidden lg:flex h-20 w-20 items-center justify-center rounded-2xl bg-white/90 text-rose-600 shadow-xs ring-1 ring-rose-200/70">
            <BookOpen className="h-10 w-10" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-5 relative max-w-2xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari artikel (misal: inovasi DERMAGA GIZI, PMT lokal, stunting...)"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50 hover:text-teal-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Article + Terpopuler Sidebar */}
      {featuredArticle && selectedCategory === 'Semua Artikel' && !query && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          <Link
            href={`/artikel/${featuredArticle.slug}`}
            className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 lg:col-span-8 min-h-[320px] flex items-end"
          >
            <SafePortalImage
              src={featuredArticle.coverImage}
              alt={featuredArticle.title}
              fallbackTitle={featuredArticle.title}
              palette={featuredArticle.paletteTheme}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/45 to-transparent" />
            <div className="relative z-10 p-6 sm:p-8 text-white">
              <p className="text-xs font-semibold tracking-wide text-teal-300">
                Artikel Unggulan · {featuredArticle.category}
              </p>
              <h2 className="mt-2 font-display text-xl sm:text-2xl lg:text-3xl font-bold leading-snug text-balance">
                {featuredArticle.title}
              </h2>
              <p className="mt-2 line-clamp-2 max-w-2xl text-xs sm:text-sm text-slate-200 leading-relaxed">
                {featuredArticle.excerpt}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-300 tabular-nums">
                <span>{featuredArticle.authorName}</span>
                <span>·</span>
                <span>{formatDateID(featuredArticle.publishedAt)}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {featuredArticle.views.toLocaleString('id-ID')} pembaca
                </span>
              </div>
            </div>
          </Link>

          <aside className="rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <TrendingUp className="h-5 w-5 text-teal-600" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Artikel Terpopuler
                </h2>
              </div>
              <ol className="mt-4 space-y-4">
                {popularArticles.map((art, idx) => (
                  <li key={art.id} className="flex items-start gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 font-mono text-xs font-bold text-teal-800 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/artikel/${art.slug}`}
                        className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 hover:text-teal-700 transition-colors"
                      >
                        {art.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500 tabular-nums">
                        {art.category} · {art.views.toLocaleString('id-ID')} pembaca
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-5 rounded-xl bg-teal-50/70 p-3.5 text-xs text-teal-900">
              Punya praktik baik atau inovasi gizi di Puskesmas? Hubungi Editor atau bagikan melalui{' '}
              <Link href="/komunitas" className="font-bold underline">
                Komunitas Sahabat TPG
              </Link>
              .
            </div>
          </aside>
        </section>
      )}

      {/* Article List Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            {selectedCategory === 'Semua Artikel' ? 'Artikel Terbaru' : `Kategori: ${selectedCategory}`}
          </h2>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {filteredArticles.length} artikel
          </span>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 font-display text-base font-bold text-slate-900">
              Artikel belum ditemukan
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Coba ubah kata kunci pencarian atau pilih kategori artikel lainnya.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-teal-300 transition-all"
              >
                <Link
                  href={`/artikel/${article.slug}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100"
                >
                  <SafePortalImage
                    src={article.coverImage}
                    alt={article.title}
                    fallbackTitle={article.title}
                    palette={article.paletteTheme}
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-teal-700">
                      <span>{article.category}</span>
                      {article.attachmentFileType && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                            {article.attachmentFileType}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-normal text-slate-500">{article.readTimeMinutes} menit baca</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-900 group-hover:text-teal-700 transition-colors">
                      <Link href={`/artikel/${article.slug}`}>{article.title}</Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs sm:text-sm leading-relaxed text-slate-600">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span className="truncate font-medium text-slate-700">{article.authorName}</span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {article.views.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDateID(article.publishedAt)}
                      </span>
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-900"
                      >
                        <span>Baca Selengkapnya</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ArtikelPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-8 text-sm text-slate-500">Memuat artikel gizi...</div>}>
      <ArtikelPageContent />
    </Suspense>
  );
}
