'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { MediaPosterArtwork } from '@/components/VisualArtwork';
import { YouTubeSection } from '@/components/YouTubeSection';
import { EducationalMedia, EducationTopic, MediaCategory } from '@/lib/types';
import { downloadEducationalMedia, formatDateID } from '@/lib/download-helper';
import { buildDrivePreviewUrl, buildDriveViewUrl } from '@/lib/google-drive';

const MEDIA_CATEGORIES: MediaCategory[] = [
  'Poster',
  'Leaflet',
  'Infografis',
  'Presentasi PPT',
  'Video Edukasi',
  'Materi Konseling',
];

const EDUCATION_TOPICS: EducationTopic[] = [
  'Gizi Seimbang',
  'MPASI',
  'Stunting',
  'Anemia',
  'Gizi Remaja',
  'Ibu Hamil dan Menyusui',
  'Gizi Balita',
];

function MediaEdukasiContent() {
  const { state, incrementMediaDownload, notify } = useAppStore();
  const searchParams = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const catParam = searchParams.get('cat') as MediaCategory | null;

  const [query, setQuery] = useState(qParam);
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | MediaCategory>(
    catParam && MEDIA_CATEGORIES.includes(catParam) ? catParam : 'ALL'
  );
  const [selectedTopic, setSelectedTopic] = useState<'ALL' | EducationTopic>('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');
  const [previewItem, setPreviewItem] = useState<EducationalMedia | null>(null);

  const publishedMedia = useMemo(
    () => state.educationalMedia.filter((m) => m.published),
    [state.educationalMedia]
  );

  const filteredMedia = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = publishedMedia.filter((item) => {
      if (selectedCategory !== 'ALL' && item.mediaCategory !== selectedCategory) return false;
      if (selectedTopic !== 'ALL' && item.topic !== selectedTopic) return false;
      if (
        q &&
        !(
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.topic.toLowerCase().includes(q) ||
          item.mediaCategory.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) =>
      sortBy === 'popular' ? b.downloads - a.downloads : b.uploadDate.localeCompare(a.uploadDate)
    );
  }, [publishedMedia, query, selectedCategory, selectedTopic, sortBy]);

  const handleDownload = (media: EducationalMedia) => {
    downloadEducationalMedia(media);
    incrementMediaDownload(media.id);
    notify({
      type: 'success',
      title: 'Media edukasi berhasil diunduh',
      description: `${media.title} (${media.fileFormat})`,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Media Edukasi Gizi</span>
      </nav>

      {/* Banner */}
      <section className="rounded-3xl border border-violet-200/70 bg-gradient-to-r from-[#F2EEFE] via-[#F7F6FF] to-[#E5F7F3] p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0E3B49]">
              Media Edukasi Gizi
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
              Kumpulan poster, leaflet, infografis, presentasi PPT, video edukasi, dan materi KIE gizi siap pakai untuk layanan konseling di Puskesmas dan Posyandu.
            </p>
          </div>
          <div className="hidden lg:flex h-20 w-20 items-center justify-center rounded-2xl bg-white/90 text-violet-600 shadow-xs ring-1 ring-violet-200/70">
            <ImageIcon className="h-10 w-10" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-5 relative max-w-2xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari media edukasi (misal: poster MPASI, leaflet anemia, Isi Piringku...)"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Sidebar */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-sm font-bold text-slate-900">Filter Media</h2>
            {(selectedCategory !== 'ALL' || selectedTopic !== 'ALL' || query) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSelectedTopic('ALL');
                  setQuery('');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Kategori Media
            </h3>
            <div className="mt-2.5 space-y-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  selectedCategory === 'ALL'
                    ? 'bg-teal-50 font-bold text-teal-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>Semua Media</span>
                <span className="text-xs text-slate-400 tabular-nums">{publishedMedia.length}</span>
              </button>
              {MEDIA_CATEGORIES.map((cat) => {
                const count = publishedMedia.filter((m) => m.mediaCategory === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      selectedCategory === cat
                        ? 'bg-teal-50 font-bold text-teal-800'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="text-xs text-slate-400 tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Topik Edukasi
            </h3>
            <div className="mt-2.5 space-y-1">
              <button
                type="button"
                onClick={() => setSelectedTopic('ALL')}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  selectedTopic === 'ALL'
                    ? 'bg-violet-50 font-bold text-violet-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>Semua Topik</span>
              </button>
              {EDUCATION_TOPICS.map((topic) => {
                const count = publishedMedia.filter((m) => m.topic === topic).length;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      selectedTopic === topic
                        ? 'bg-violet-50 font-bold text-violet-800'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{topic}</span>
                    <span className="text-xs text-slate-400 tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Media Grid */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
            <p className="text-sm font-semibold text-slate-800 tabular-nums">
              Hasil ({filteredMedia.length} Media Edukasi)
            </p>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="media-sort" className="font-medium text-slate-500">
                Urutkan:
              </label>
              <select
                id="media-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'popular')}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
              >
                <option value="newest">Terbaru</option>
                <option value="popular">Paling Banyak Diunduh</option>
              </select>
            </div>
          </div>

          {filteredMedia.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                Media edukasi tidak ditemukan
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Ubah filter kategori atau topik untuk melihat koleksi media KIE lainnya.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMedia.map((media) => (
                <article
                  key={media.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-teal-300 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewItem(media)}
                    className="relative aspect-[3/4] w-full overflow-hidden border-b border-slate-100 text-left focus:outline-none"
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
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-xs font-semibold text-violet-700">
                        {media.mediaCategory} · {media.topic}
                      </p>
                      <h3 className="mt-1 font-display text-sm font-bold leading-snug text-slate-900">
                        {media.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 tabular-nums">
                        {media.fileFormat} · {media.fileSize} · {media.downloads.toLocaleString('id-ID')} unduhan
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(media)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(media)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unduh</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Embedded YouTube Videos */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        <YouTubeSection />
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl bg-white shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative min-h-[340px] bg-slate-50 md:col-span-6">
              {previewItem.driveFileId &&
              (previewItem.fileFormat === 'MP4' ||
                previewItem.fileFormat === 'PDF' ||
                previewItem.fileFormat === 'PPTX' ||
                previewItem.mediaCategory === 'Video Edukasi') ? (
                <iframe
                  src={previewItem.drivePreviewUrl || buildDrivePreviewUrl(previewItem.driveFileId)}
                  title={previewItem.title}
                  className="h-full min-h-[360px] w-full bg-white"
                  allow="autoplay"
                />
              ) : (
                <MediaPosterArtwork
                  title={previewItem.title}
                  subtitle={previewItem.subtitle}
                  topic={previewItem.topic}
                  category={previewItem.mediaCategory}
                  imageUrl={previewItem.imageUrl}
                  palette={previewItem.paletteTheme}
                  highlights={previewItem.keyHighlights}
                />
              )}
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-violet-700">
                      {previewItem.mediaCategory} · {previewItem.topic}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                      {previewItem.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                    aria-label="Tutup pratinjau media"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {previewItem.description}
                </p>

                <div className="mt-5 rounded-xl bg-teal-50/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-800">
                    Poin Utama Materi
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {previewItem.keyHighlights.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500 tabular-nums">
                  <span>Format: {previewItem.fileFormat}</span>
                  <span>·</span>
                  <span>Ukuran: {previewItem.fileSize}</span>
                  <span>·</span>
                  <span>Diunggah: {formatDateID(previewItem.uploadDate)}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  <Download className="h-4 w-4" />
                  <span>Unduh Gratis ({previewItem.fileFormat})</span>
                </button>
                {previewItem.driveFileId && (
                  <a
                    href={buildDriveViewUrl(previewItem.driveFileId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-100"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Drive</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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

export default function MediaEdukasiPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-8 text-sm text-slate-500">Memuat media edukasi gizi...</div>}>
      <MediaEdukasiContent />
    </Suspense>
  );
}
