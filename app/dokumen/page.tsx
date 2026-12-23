'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  FolderOpen,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { DocumentFormatBadge } from '@/components/VisualArtwork';
import { DocumentType, FileFormat, NutritionDocument, ProgramCategory } from '@/lib/types';
import { downloadNutritionDocument, formatDateID } from '@/lib/download-helper';
import { buildDrivePreviewUrl, buildDriveViewUrl } from '@/lib/google-drive';

const PROGRAM_CATEGORIES: ProgramCategory[] = [
  'PMT',
  'Stunting',
  'Gizi Balita',
  'Gizi Remaja',
  'Gizi Ibu Hamil & Menyusui',
  'Gizi Masyarakat',
  'Surveilans Gizi',
];

const DOCUMENT_TYPES: DocumentType[] = [
  'SOP',
  'Pedoman',
  'Formulir',
  'Format Laporan',
  'Bahan Presentasi',
  'Regulasi',
  'Buku Panduan',
];

const FILE_FORMATS: FileFormat[] = ['PDF', 'DOC', 'XLS', 'PPT'];
const ITEMS_PER_PAGE = 5;

function DokumenPageContent() {
  const { state, incrementDocumentDownload, notify } = useAppStore();
  const searchParams = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const progParam = searchParams.get('program') as ProgramCategory | null;
  const typeParam = searchParams.get('type') as DocumentType | null;

  const [query, setQuery] = useState(qParam);
  const [selectedPrograms, setSelectedPrograms] = useState<ProgramCategory[]>(
    progParam && PROGRAM_CATEGORIES.includes(progParam) ? [progParam] : []
  );
  const [selectedTypes, setSelectedTypes] = useState<DocumentType[]>(
    typeParam && DOCUMENT_TYPES.includes(typeParam) ? [typeParam] : []
  );
  const [selectedFormat, setSelectedFormat] = useState<FileFormat | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'title'>('newest');
  const [page, setPage] = useState(1);
  const [previewDoc, setPreviewDoc] = useState<NutritionDocument | null>(null);

  const publishedDocs = useMemo(
    () => state.documents.filter((d) => d.published),
    [state.documents]
  );

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = publishedDocs.filter((doc) => {
      if (
        q &&
        !(
          doc.title.toLowerCase().includes(q) ||
          doc.description.toLowerCase().includes(q) ||
          doc.programCategory.toLowerCase().includes(q) ||
          doc.documentType.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      if (selectedPrograms.length > 0 && !selectedPrograms.includes(doc.programCategory)) {
        return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(doc.documentType)) {
        return false;
      }
      if (selectedFormat !== 'ALL' && doc.fileFormat !== selectedFormat) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') return b.downloadCount - a.downloadCount;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return b.uploadDate.localeCompare(a.uploadDate);
    });
  }, [publishedDocs, query, selectedPrograms, selectedTypes, selectedFormat, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedDocs = filteredDocs.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const toggleProgram = (cat: ProgramCategory) => {
    setPage(1);
    setSelectedPrograms((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const toggleDocType = (type: DocumentType) => {
    setPage(1);
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedPrograms([]);
    setSelectedTypes([]);
    setSelectedFormat('ALL');
    setPage(1);
  };

  const handleDownload = (doc: NutritionDocument) => {
    downloadNutritionDocument(doc);
    incrementDocumentDownload(doc.id);
    notify({
      type: 'success',
      title: 'Mengunduh dokumen...',
      description: `${doc.title} (${doc.fileFormat})`,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700 transition-colors">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Dokumen Gizi</span>
      </nav>

      {/* Page Hero Banner */}
      <section className="rounded-3xl border border-teal-200/70 bg-gradient-to-r from-[#E3F7F3] via-[#EEF9FA] to-[#DCF2EF] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0E3B49]">
              Dokumen Gizi
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
              Kumpulan dokumen lengkap, terstandar, dan siap digunakan secara gratis untuk mendukung pelaksanaan program gizi di Puskesmas.
            </p>
          </div>
          <div className="hidden lg:flex h-20 w-20 items-center justify-center rounded-2xl bg-white/90 text-teal-600 shadow-xs ring-1 ring-teal-200/70">
            <FolderOpen className="h-10 w-10" aria-hidden="true" />
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari dokumen (misal: SOP PMT, formulir EPPGBM, laporan gizi...)"
              className="w-full rounded-xl border border-teal-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['ALL', ...FILE_FORMATS] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => {
                  setSelectedFormat(fmt);
                  setPage(1);
                }}
                className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedFormat === fmt
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50'
                }`}
              >
                {fmt === 'ALL' ? 'Semua File' : fmt}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content: Left Sidebar Filters + Right Document List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Sidebar Filter */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <Filter className="h-4 w-4 text-teal-600" aria-hidden="true" />
              <span>Filter Pencarian</span>
            </div>
            {(selectedPrograms.length > 0 || selectedTypes.length > 0 || selectedFormat !== 'ALL' || query) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          {/* Kategori Program */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Kategori Program
            </h2>
            <div className="mt-3 space-y-2">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-800">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedPrograms.length === 0}
                    onChange={() => {
                      setSelectedPrograms([]);
                      setPage(1);
                    }}
                    className="h-4 w-4 rounded border-slate-300 accent-teal-600"
                  />
                  <span className="font-semibold">Semua Program</span>
                </span>
                <span className="text-xs text-slate-400 tabular-nums">({publishedDocs.length})</span>
              </label>

              {PROGRAM_CATEGORIES.map((cat) => {
                const count = publishedDocs.filter((d) => d.programCategory === cat).length;
                return (
                  <label
                    key={cat}
                    className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-teal-800"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={selectedPrograms.includes(cat)}
                        onChange={() => toggleProgram(cat)}
                        className="h-4 w-4 rounded border-slate-300 accent-teal-600 shrink-0"
                      />
                      <span className="truncate">{cat}</span>
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">({count})</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Jenis Dokumen */}
          <div className="border-t border-slate-100 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Jenis Dokumen
            </h2>
            <div className="mt-3 space-y-2">
              {DOCUMENT_TYPES.map((type) => {
                const count = publishedDocs.filter((d) => d.documentType === type).length;
                return (
                  <label
                    key={type}
                    className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-teal-800"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(type)}
                        onChange={() => toggleDocType(type)}
                        className="h-4 w-4 rounded border-slate-300 accent-teal-600 shrink-0"
                      />
                      <span className="truncate">{type}</span>
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">({count})</span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Results Area */}
        <div className="lg:col-span-9 space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
            <p className="text-sm font-semibold text-slate-800 tabular-nums">
              Hasil Pencarian ({filteredDocs.length} Dokumen)
            </p>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="doc-sort" className="font-medium text-slate-500">
                Urutkan:
              </label>
              <select
                id="doc-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'popular' | 'title')}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 focus:border-teal-500 focus:outline-none"
              >
                <option value="newest">Terbaru</option>
                <option value="popular">Terpopuler</option>
                <option value="title">Judul A–Z</option>
              </select>
            </div>
          </div>

          {/* Document Cards */}
          {paginatedDocs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <FileText className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                Dokumen tidak ditemukan
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Tidak ada dokumen yang sesuai dengan filter atau kata kunci saat ini.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Tampilkan Semua Dokumen
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {paginatedDocs.map((doc) => (
                <article
                  key={doc.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:border-teal-300 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <DocumentFormatBadge format={doc.fileFormat} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold leading-snug text-slate-900">
                        {doc.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {doc.description}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 tabular-nums">
                        <span className="font-semibold text-teal-700">{doc.documentType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{doc.programCategory}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDateID(doc.uploadDate)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{doc.fileSize}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Download className="h-3 w-3 text-slate-400" aria-hidden="true" />
                          {doc.downloadCount.toLocaleString('id-ID')} unduhan
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 sm:flex-col sm:items-stretch lg:flex-row">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 transition-colors whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lihat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(doc)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unduh</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-3">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 hover:bg-teal-50"
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  className={`h-9 min-w-9 rounded-xl px-3 text-xs font-bold tabular-nums transition-colors ${
                    currentPage === pageNum
                      ? 'bg-teal-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-teal-50'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 hover:bg-teal-50"
                aria-label="Halaman berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Document Preview & Detail Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <DocumentFormatBadge format={previewDoc.fileFormat} size="sm" />
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    {previewDoc.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {previewDoc.documentType} · {previewDoc.programCategory} · {previewDoc.fileFormat} ({previewDoc.fileSize}) · Penyusun: {previewDoc.authorName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Tutup pratinjau dokumen"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-50/70 p-6 space-y-5">
              {/* Google Drive Embedded Preview / Local PDF / Simulated Sheet */}
              {previewDoc.driveFileId ? (
                <iframe
                  src={buildDrivePreviewUrl(previewDoc.driveFileId)}
                  title={previewDoc.title}
                  className="h-[480px] w-full rounded-xl border border-slate-200 bg-white"
                  allow="autoplay"
                />
              ) : previewDoc.fileDataUrl && previewDoc.fileDataUrl.startsWith('data:application/pdf') ? (
                <iframe
                  src={previewDoc.fileDataUrl}
                  title={previewDoc.title}
                  className="h-[480px] w-full rounded-xl border border-slate-200 bg-white"
                />
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                  <div className="border-b border-slate-200 pb-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      Pratinjau Dokumen Resmi · Sahabat Tenaga Pelaksana Gizi
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {previewDoc.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {previewDoc.description}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {previewDoc.previewSections.map((sec, idx) => (
                      <div key={idx}>
                        <h4 className="font-display text-sm font-bold text-slate-900">
                          {sec.heading}
                        </h4>
                        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 leading-relaxed">
                          {sec.points.map((pt, pIdx) => (
                            <li key={pIdx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-white px-6 py-4">
              <span className="text-xs text-slate-500 tabular-nums">
                Diunggah {formatDateID(previewDoc.uploadDate)} · {previewDoc.downloadCount.toLocaleString('id-ID')} kali diunduh
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {previewDoc.driveFileId && (
                  <a
                    href={previewDoc.driveViewUrl || buildDriveViewUrl(previewDoc.driveFileId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Buka di Google Drive</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(previewDoc)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  <Download className="h-4 w-4" />
                  <span>Unduh Dokumen ({previewDoc.fileFormat})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DokumenPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-8 text-sm text-slate-500">Memuat perpustakaan dokumen gizi...</div>}>
      <DokumenPageContent />
    </Suspense>
  );
}
