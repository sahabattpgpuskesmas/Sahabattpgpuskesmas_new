'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Copy,
  Eye,
  MessageCircle,
  Share2,
  User,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { SafePortalImage } from '@/components/VisualArtwork';
import { ArticleDocumentRenderer } from '@/components/ArticleDocumentRenderer';
import { formatDateID } from '@/lib/download-helper';

export default function ArticleDetailPage() {
  const params = useParams<{ slug: string }>();
  const { state, incrementArticleViews, notify } = useAppStore();
  const countedRef = useRef<string | null>(null);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setShareUrl(window.location.href);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [params?.slug]);

  const article = state.articles.find((a) => a.slug === params?.slug);

  useEffect(() => {
    if (article && countedRef.current !== article.id) {
      countedRef.current = article.id;
      incrementArticleViews(article.id);
    }
  }, [article, incrementArticleViews]);

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Artikel tidak ditemukan</h1>
        <p className="mt-2 text-sm text-slate-600">
          Artikel yang Anda cari mungkin telah dipindahkan atau belum dipublikasikan.
        </p>
        <Link
          href="/artikel"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Artikel
        </Link>
      </div>
    );
  }

  const related = state.articles
    .filter((a) => a.id !== article.id && a.status === 'published')
    .slice(0, 3);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl || window.location.href);
      notify({ type: 'success', title: 'Tautan artikel berhasil disalin!' });
    } catch {
      notify({ type: 'info', title: 'Salin tautan dari bilah alamat browser Anda.' });
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${article.title} - Baca di Sahabat Tenaga Pelaksana Gizi${shareUrl ? `: ${shareUrl}` : ''}`
  )}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/artikel" className="hover:text-teal-700">
          Artikel & Insight Gizi
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-semibold text-teal-800 max-w-xs">{article.title}</span>
      </nav>

      {/* Main Article Card */}
      <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="relative aspect-[16/9] max-h-[420px] w-full overflow-hidden bg-slate-100">
          <SafePortalImage
            src={article.coverImage}
            alt={article.title}
            fallbackTitle={article.title}
            palette={article.paletteTheme}
            priority
          />
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-teal-700">
            <span>{article.category}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 font-normal text-slate-500">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDateID(article.publishedAt)}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 font-normal text-slate-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {article.readTimeMinutes} menit baca
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 font-normal text-slate-500 tabular-nums">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {article.views.toLocaleString('id-ID')} pembaca
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight text-slate-900 text-balance">
            {article.title}
          </h1>

          {/* Author / Activity Executor Info */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-slate-100 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                <User className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                  Penulis / Pelaksana Kegiatan
                </p>
                <p className="text-sm font-bold text-slate-900">{article.authorName}</p>
                {article.authorRole && (
                  <p className="text-xs text-slate-500">{article.authorRole}</p>
                )}
              </div>
            </div>

            {/* Share Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bagikan ke WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Salin Tautan</span>
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Media Sosial</span>
              </a>
            </div>
          </div>

          {/* Article Body */}
          {(() => {
            const hasRichAttachment =
              (Array.isArray(article.attachmentBlocks) && article.attachmentBlocks.length > 0) ||
              (article.attachmentFileType === 'PDF' &&
                typeof article.attachmentDataUrl === 'string' &&
                article.attachmentDataUrl.startsWith('data:application/pdf')) ||
              Boolean(article.attachmentDriveFileId);

            return (
              <div className="mt-7 space-y-6">
                {article.excerpt && (
                  <p className="max-w-3xl text-base font-medium leading-[1.8] text-slate-800">
                    {article.excerpt}
                  </p>
                )}

                <ArticleDocumentRenderer article={article} />

                {!hasRichAttachment && article.content.length > 0 && (
                  <div className="max-w-3xl space-y-5 text-base leading-[1.8] text-slate-700">
                    {article.content.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Tags & Back Link */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Topik terkait:</span>
              {article.tags.map((tag, idx) => (
                <React.Fragment key={tag}>
                  <span>{tag}</span>
                  {idx < article.tags.length - 1 && <span aria-hidden="true">·</span>}
                </React.Fragment>
              ))}
            </div>
            <Link
              href="/artikel"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Semua Artikel
            </Link>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
            Baca Juga Artikel Lainnya
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/artikel/${item.slug}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-teal-300 transition-colors"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <SafePortalImage
                    src={item.coverImage}
                    alt={item.title}
                    fallbackTitle={item.title}
                    palette={item.paletteTheme}
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-teal-700">{item.category}</p>
                  <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold text-slate-900">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
