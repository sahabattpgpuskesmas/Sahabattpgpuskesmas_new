'use client';

import React, { useState } from 'react';
import {
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { DocumentFormatBadge } from '@/components/VisualArtwork';
import {
  ArticleCategory,
  ArticleDocumentBlock,
  DocumentType,
  EducationTopic,
  FileFormat,
  MediaCategory,
  NutritionArticle,
  NutritionDocument,
  NutritionProduct,
  ProductCategory,
  ProgramCategory,
} from '@/lib/types';
import { formatCurrencyIDR, formatDateID } from '@/lib/download-helper';
import {
  blocksToSafeEditorHtml,
  parseArticleDocumentFile,
  parseRichHtmlToBlocks,
  plainParagraphsToEditorHtml,
} from '@/lib/article-doc-parser';
import { RichTextArticleEditor } from './RichTextArticleEditor';
import {
  DEFAULT_GOOGLE_DRIVE_FOLDER_URL,
  extractGoogleDriveFileId,
  normalizeDriveAssetLinks,
  resolveDriveAssetImageUrl,
} from '@/lib/google-drive';

const PROGRAMS: ProgramCategory[] = [
  'PMT',
  'Stunting',
  'Gizi Balita',
  'Gizi Remaja',
  'Gizi Ibu Hamil & Menyusui',
  'Gizi Masyarakat',
  'Surveilans Gizi',
];

const DOC_TYPES: DocumentType[] = [
  'SOP',
  'Pedoman',
  'Formulir',
  'Format Laporan',
  'Bahan Presentasi',
  'Regulasi',
  'Buku Panduan',
];

const ARTICLE_CATS: ArticleCategory[] = [
  'Kegiatan',
  'Inovasi',
  'Tips & Edukasi',
  'Kisah Inspiratif',
];

const MEDIA_CATS: MediaCategory[] = [
  'Poster',
  'Leaflet',
  'Infografis',
  'Presentasi PPT',
  'Video Edukasi',
  'Materi Konseling',
];

const TOPICS: EducationTopic[] = [
  'Gizi Seimbang',
  'MPASI',
  'Stunting',
  'Anemia',
  'Gizi Remaja',
  'Ibu Hamil dan Menyusui',
  'Gizi Balita',
];

const PRODUCT_CATS: ProductCategory[] = [
  'Buku Edukasi',
  'Flashcard',
  'Poster Cetak',
  'Leaflet Cetak',
  'Alat Peraga',
  'Paket Edukasi',
  'E-Katalog',
];

function readFileAsDataUrl(file: File, onLoad: (dataUrl: string, sizeLabel: string) => void) {
  const sizeKb = Math.max(1, Math.round(file.size / 1024));
  const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onLoad(reader.result, sizeLabel);
    }
  };
  reader.readAsDataURL(file);
}

// ============================================================
// A. MANAJEMEN DOKUMEN
// ============================================================
export function AdminDocumentsTab() {
  const { state, currentUser, addDocument, updateDocument, deleteDocument, requestConfirm, isAdmin } =
    useAppStore();

  const activePrograms = state.programCategories.filter((c) => c.active).map((c) => c.name);
  const activeDocTypes = state.documentTypes.filter((t) => t.active).map((t) => t.name);
  const defaultProgram = activePrograms[0] || PROGRAMS[0];
  const defaultDocType = activeDocTypes[0] || DOC_TYPES[0];
  const driveFolderUrl = state.settings.googleDriveFolderUrl || DEFAULT_GOOGLE_DRIVE_FOLDER_URL;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [programCategory, setProgramCategory] = useState<ProgramCategory>(defaultProgram);
  const [documentType, setDocumentType] = useState<DocumentType>(defaultDocType);
  const [fileFormat, setFileFormat] = useState<FileFormat>('PDF');
  const [fileSize, setFileSize] = useState('1,0 MB');
  const [fileName, setFileName] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState('');
  const [driveUrlInput, setDriveUrlInput] = useState('');
  const [published, setPublished] = useState(true);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setProgramCategory(defaultProgram);
    setDocumentType(defaultDocType);
    setFileFormat('PDF');
    setFileSize('1,0 MB');
    setFileName('');
    setFileDataUrl('');
    setDriveUrlInput('');
    setPublished(true);
  };

  const startEdit = (doc: NutritionDocument) => {
    setEditingId(doc.id);
    setTitle(doc.title);
    setDescription(doc.description);
    setProgramCategory(doc.programCategory);
    setDocumentType(doc.documentType);
    setFileFormat(doc.fileFormat);
    setFileSize(doc.fileSize);
    setFileName(doc.fileName);
    setFileDataUrl(doc.fileDataUrl || '');
    setDriveUrlInput(doc.driveViewUrl || doc.driveFileId || '');
    setPublished(doc.published);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const ext = file.name.split('.').pop()?.toUpperCase();
    if (ext === 'PDF') setFileFormat('PDF');
    else if (ext === 'DOC' || ext === 'DOCX') setFileFormat('DOC');
    else if (ext === 'XLS' || ext === 'XLSX' || ext === 'CSV') setFileFormat('XLS');
    else if (ext === 'PPT' || ext === 'PPTX') setFileFormat('PPT');

    readFileAsDataUrl(file, (url, label) => {
      setFileDataUrl(url);
      setFileSize(label);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const trimmedDrive = driveUrlInput.trim();
    const driveLinks = trimmedDrive ? normalizeDriveAssetLinks(trimmedDrive) : null;

    if (editingId) {
      updateDocument(editingId, {
        title: title.trim(),
        description: description.trim(),
        programCategory,
        documentType,
        fileFormat,
        fileSize,
        fileName:
          fileName ||
          (fileFormat === 'FOLDER'
            ? title.trim()
            : `${title.trim().replace(/\s+/g, '-')}.${fileFormat.toLowerCase()}`),
        fileDataUrl: fileDataUrl || undefined,
        driveFileId: driveLinks?.fileId || undefined,
        driveViewUrl: driveLinks?.viewUrl || undefined,
        driveDownloadUrl: driveLinks?.downloadUrl || undefined,
        published,
      });
    } else {
      addDocument({
        title: title.trim(),
        description: description.trim(),
        programCategory,
        documentType,
        fileFormat,
        fileSize,
        authorName: currentUser?.name || 'Administrator',
        published,
        fileName:
          fileName ||
          (fileFormat === 'FOLDER'
            ? title.trim()
            : `${title.trim().replace(/\s+/g, '-')}.${fileFormat.toLowerCase()}`),
        fileDataUrl: fileDataUrl || undefined,
        driveFileId: driveLinks?.fileId || undefined,
        driveViewUrl: driveLinks?.viewUrl || undefined,
        driveDownloadUrl: driveLinks?.downloadUrl || undefined,
        previewSections: [
          {
            heading: 'Ringkasan Isi Dokumen',
            points: [description.trim()],
          },
        ],
      });
    }
    resetForm();
  };

  return (
    <div className="space-y-6">
      {/* Add / Edit Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900">
            {editingId ? 'Edit Dokumen Gizi' : 'Unggah / Tambah Dokumen Gizi'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <X className="h-3.5 w-3.5" />
              Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">Nama Dokumen</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: SOP Pemantauan Pertumbuhan Balita di Posyandu"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Kategori Program</label>
            <select
              value={programCategory}
              onChange={(e) => setProgramCategory(e.target.value as ProgramCategory)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            >
              {(activePrograms.includes(programCategory)
                ? activePrograms
                : [...activePrograms, programCategory]
              ).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Jenis Dokumen</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value as DocumentType)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              >
                {(activeDocTypes.includes(documentType)
                  ? activeDocTypes
                  : [...activeDocTypes, documentType]
                ).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Format File</label>
              <select
                value={fileFormat}
                onChange={(e) => setFileFormat(e.target.value as FileFormat)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              >
                {(['PDF', 'DOC', 'XLS', 'PPT', 'FOLDER'] as FileFormat[]).map((f) => (
                  <option key={f} value={f}>
                    {f === 'FOLDER' ? 'FOLDER (Google Drive)' : f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">Deskripsi Dokumen</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ringkasan kegunaan dokumen bagi Tenaga Pelaksana Gizi..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>

          <div className="md:col-span-2 rounded-xl border border-teal-200 bg-teal-50/50 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold text-teal-950">
                Link Google Drive (Penyimpanan Utama Berkas Dokumen)
              </label>
              <a
                href={driveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Unggah ke Folder Drive
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="text"
              value={driveUrlInput}
              onChange={(e) => setDriveUrlInput(e.target.value)}
              placeholder="Tempel link berbagi Google Drive atau File ID (izin: Anyone with the link can view)"
              className="w-full rounded-xl border border-teal-200 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
            <p className="text-[11px] text-teal-900">
              Seluruh file PDF, DOC, XLS, PPT, dan FOLDER Google Drive disimpan di Google Drive, sedangkan metadata & hitungan unduhan disimpan di database Supabase.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Ukuran File (mis. 1,2 MB)
            </label>
            <input
              type="text"
              value={fileSize}
              onChange={(e) => setFileSize(e.target.value)}
              placeholder="1,2 MB"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Upload Berkas Cadangan Lokal (Opsional)
            </label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <Upload className="h-4 w-4 shrink-0" />
              <span className="truncate">{fileName || 'Pilih berkas lokal...'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-end justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 pb-2">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 accent-teal-600"
              />
              <span>Publikasikan langsung</span>
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{editingId ? 'Simpan Perubahan' : 'Simpan Dokumen'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Documents Table */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Daftar Dokumen ({state.documents.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500">
                <th className="px-5 py-3 font-semibold">Dokumen</th>
                <th className="px-4 py-3 font-semibold">Program & Jenis</th>
                <th className="px-4 py-3 font-semibold text-right">Unduhan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <DocumentFormatBadge format={doc.fileFormat} size="sm" />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 line-clamp-1">{doc.title}</p>
                        <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                          <span>{formatDateID(doc.uploadDate)} · {doc.fileSize}</span>
                          {doc.driveFileId ? (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              Google Drive
                            </span>
                          ) : (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              Lokal
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                    {doc.programCategory} · {doc.documentType}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-slate-800 tabular-nums">
                    {doc.downloadCount.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => updateDocument(doc.id, { published: !doc.published })}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        doc.published
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {doc.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {doc.published ? 'Publik' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(doc)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-teal-50 hover:text-teal-700"
                        aria-label="Edit dokumen"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Hapus Dokumen Gizi?',
                              description: `Dokumen "${doc.title}" akan dihapus secara permanen dari perpustakaan.`,
                              confirmLabel: 'Hapus',
                              danger: true,
                              onConfirm: () => deleteDocument(doc.id),
                            })
                          }
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          aria-label="Hapus dokumen"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// ============================================================
// B. MANAJEMEN ARTIKEL
// ============================================================
export function AdminArticlesTab({ onOpenMaster }: { onOpenMaster?: () => void }) {
  const { state, currentUser, addArticle, updateArticle, deleteArticle, requestConfirm, isAdmin, notify } =
    useAppStore();

  const activeArticleCats = state.articleCategories.filter((c) => c.active).map((c) => c.name);
  const defaultArticleCat = activeArticleCats[0] || ARTICLE_CATS[0];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState(currentUser?.name || '');
  const [authorRole, setAuthorRole] = useState(currentUser?.puskesmas || '');
  const [category, setCategory] = useState<ArticleCategory>(defaultArticleCat);
  const [excerpt, setExcerpt] = useState('');
  const [contentText, setContentText] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [editorInitialHtml, setEditorInitialHtml] = useState('');
  const [editorVersion, setEditorVersion] = useState(0);
  const [coverImage, setCoverImage] = useState('');
  const [coverDriveInput, setCoverDriveInput] = useState('');
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [featured, setFeatured] = useState(false);

  // Attachment / Upload Dokumen Artikel
  const [parsingDoc, setParsingDoc] = useState(false);
  const [attachmentFileName, setAttachmentFileName] = useState('');
  const [attachmentFileType, setAttachmentFileType] = useState<
    NutritionArticle['attachmentFileType'] | undefined
  >(undefined);
  const [attachmentFileSize, setAttachmentFileSize] = useState('');
  const [attachmentDataUrl, setAttachmentDataUrl] = useState('');
  const [attachmentDriveInput, setAttachmentDriveInput] = useState('');
  const [attachmentBlocks, setAttachmentBlocks] = useState<ArticleDocumentBlock[] | undefined>(
    undefined
  );
  const [attachmentNote, setAttachmentNote] = useState('');
  const [attachmentWarning, setAttachmentWarning] = useState('');

  const loadEditorHtml = (html: string, plainText = '') => {
    setEditorInitialHtml(html);
    setContentHtml(html);
    setContentText(plainText);
    setEditorVersion((v) => v + 1);
  };

  const clearAttachment = () => {
    setAttachmentFileName('');
    setAttachmentFileType(undefined);
    setAttachmentFileSize('');
    setAttachmentDataUrl('');
    setAttachmentDriveInput('');
    setAttachmentBlocks(undefined);
    setAttachmentNote('');
    setAttachmentWarning('');
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAuthorName(currentUser?.name || '');
    setAuthorRole(currentUser?.puskesmas || '');
    setCategory(defaultArticleCat);
    setExcerpt('');
    loadEditorHtml('', '');
    setCoverImage('');
    setCoverDriveInput('');
    setStatus('published');
    setFeatured(false);
    clearAttachment();
  };

  const startEdit = (art: NutritionArticle) => {
    setEditingId(art.id);
    setTitle(art.title);
    setAuthorName(art.authorName || '');
    setAuthorRole(art.authorRole || '');
    setCategory(art.category);
    setExcerpt(art.excerpt);
    const plain = art.content.join('\n\n');
    const initialEditorHtml =
      Array.isArray(art.attachmentBlocks) && art.attachmentBlocks.length > 0
        ? blocksToSafeEditorHtml(art.attachmentBlocks)
        : plainParagraphsToEditorHtml(art.content);
    loadEditorHtml(initialEditorHtml, plain);
    setCoverImage(art.coverImage || '');
    setCoverDriveInput(art.coverDriveFileId || '');
    setStatus(art.status);
    setFeatured(art.featured);
    setAttachmentFileName(art.attachmentFileName || '');
    setAttachmentFileType(art.attachmentFileType);
    setAttachmentFileSize(art.attachmentFileSize || '');
    setAttachmentDataUrl(art.attachmentDataUrl || '');
    setAttachmentDriveInput(art.attachmentViewUrl || art.attachmentDriveFileId || '');
    setAttachmentBlocks(art.attachmentBlocks);
    setAttachmentNote(
      art.attachmentFileName
        ? `Dokumen terlampir: ${art.attachmentFileName}${art.attachmentFileSize ? ` (${art.attachmentFileSize})` : ''}`
        : ''
    );
    setAttachmentWarning('');
  };

  const handleThumbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileAsDataUrl(file, (url) => setCoverImage(url));
  };

  const handleArticleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsingDoc(true);
    setAttachmentWarning('');
    try {
      const parsed = await parseArticleDocumentFile(file);
      setAttachmentFileName(parsed.fileName);
      setAttachmentFileType(parsed.fileType);
      setAttachmentFileSize(parsed.fileSize);
      setAttachmentDataUrl(parsed.dataUrl || '');
      setAttachmentBlocks(parsed.blocks.length > 0 ? parsed.blocks : undefined);
      setAttachmentNote(parsed.summaryNote);
      setAttachmentWarning(parsed.warning || '');

      if (!title.trim()) {
        const baseName = parsed.fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        if (baseName) setTitle(baseName);
      }
      if (!contentText.trim() && parsed.plainParagraphs.length > 0) {
        const htmlFromDoc =
          parsed.blocks.length > 0
            ? blocksToSafeEditorHtml(parsed.blocks)
            : plainParagraphsToEditorHtml(parsed.plainParagraphs);
        loadEditorHtml(htmlFromDoc, parsed.plainParagraphs.join('\n\n'));
      }
      if (!excerpt.trim() && parsed.plainParagraphs.length > 0) {
        const first = parsed.plainParagraphs[0];
        setExcerpt(first.length > 200 ? `${first.slice(0, 197)}...` : first);
      }
      notify({
        type: 'success',
        title: 'Dokumen artikel berhasil dibaca!',
        description: parsed.summaryNote,
      });
    } catch (err) {
      notify({
        type: 'error',
        title: 'Gagal membaca dokumen artikel',
        description: err instanceof Error ? err.message : 'Pastikan format file PDF, DOCX, DOC, TXT, atau MD.',
      });
    } finally {
      setParsingDoc(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasDoc = Boolean(
      attachmentFileName ||
        (attachmentBlocks && attachmentBlocks.length > 0) ||
        attachmentDataUrl ||
        attachmentDriveInput.trim()
    );

    if (!title.trim()) return;
    if (!authorName.trim()) {
      notify({
        type: 'error',
        title: 'Penulis / Pelaksana Kegiatan wajib diisi',
      });
      return;
    }
    if (!hasDoc && !contentText.trim()) {
      notify({
        type: 'error',
        title: 'Isi konten artikel atau unggah dokumen terlebih dahulu',
      });
      return;
    }

    const paragraphs = contentText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const trimmedExcerpt =
      excerpt.trim() ||
      (paragraphs[0]
        ? paragraphs[0].length > 200
          ? `${paragraphs[0].slice(0, 197)}...`
          : paragraphs[0]
        : attachmentFileName
          ? `Dokumen artikel terlampir: ${attachmentFileName}`
          : title.trim());

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const coverDriveFileId = coverDriveInput.trim()
      ? extractGoogleDriveFileId(coverDriveInput) || undefined
      : undefined;
    const resolvedCover = coverDriveInput.trim()
      ? resolveDriveAssetImageUrl(coverDriveInput) || coverImage || undefined
      : coverImage || undefined;

    const trimmedDocDrive = attachmentDriveInput.trim();
    const docDriveLinks = trimmedDocDrive ? normalizeDriveAssetLinks(trimmedDocDrive) : null;
    const resolvedAttachmentType =
      attachmentFileType || (docDriveLinks?.fileId ? 'DRIVE' : undefined);

    const parsedEditorBlocks = parseRichHtmlToBlocks(contentHtml);
    const finalBlocks =
      parsedEditorBlocks.length > 0
        ? parsedEditorBlocks
        : attachmentBlocks && attachmentBlocks.length > 0
          ? attachmentBlocks
          : undefined;

    const payload = {
      title: title.trim(),
      category,
      excerpt: trimmedExcerpt,
      content: paragraphs,
      coverImage: resolvedCover,
      coverDriveFileId,
      authorName: authorName.trim(),
      authorRole: authorRole.trim() || currentUser?.puskesmas || 'Pelaksana Kegiatan Gizi',
      status,
      featured,
      attachmentFileName: attachmentFileName || (docDriveLinks?.fileId ? `${title.trim()} (Google Drive)` : undefined),
      attachmentFileType: resolvedAttachmentType,
      attachmentFileSize: attachmentFileSize || undefined,
      attachmentDataUrl: attachmentDataUrl || undefined,
      attachmentDriveFileId: docDriveLinks?.fileId || undefined,
      attachmentViewUrl: docDriveLinks?.viewUrl || undefined,
      attachmentDownloadUrl: docDriveLinks?.downloadUrl || undefined,
      attachmentBlocks: finalBlocks,
    };

    const wordCount = (paragraphs.join(' ') || trimmedExcerpt).split(/\s+/).filter(Boolean).length;

    if (editingId) {
      updateArticle(editingId, payload);
    } else {
      addArticle({
        ...payload,
        slug: `${slug || 'artikel'}-${Date.now().toString().slice(-4)}`,
        paletteTheme: 'teal',
        readTimeMinutes: Math.max(2, Math.ceil(wordCount / 160)),
        tags: [category, 'Gizi Puskesmas'],
      });
    }
    resetForm();
  };

  const categoryChoices = activeArticleCats.includes(category)
    ? activeArticleCats
    : [...activeArticleCats, category].filter(Boolean);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900">
            {editingId ? 'Edit Artikel Gizi' : 'Tulis atau Unggah Dokumen Artikel Baru'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">Judul Artikel</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Praktik Baik Pemantauan Gizi Balita di Wilayah Pesisir"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>

          {/* Penulis / Pelaksana Kegiatan tepat di bawah Judul */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Penulis / Pelaksana Kegiatan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Contoh: Ilham Rusting, S.Gz., S.H. / Tim Gizi Puskesmas"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Instansi / Puskesmas / Peran (Opsional)
            </label>
            <input
              type="text"
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              placeholder="Contoh: TPG Puskesmas / Pelaksana Kegiatan PMT"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-700">Kategori Artikel</label>
              {onOpenMaster && isAdmin && (
                <button
                  type="button"
                  onClick={onOpenMaster}
                  className="text-[11px] font-semibold text-teal-700 hover:underline"
                >
                  Kelola Kategori
                </button>
              )}
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ArticleCategory)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            >
              {categoryChoices.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Upload Thumbnail Gambar</label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/40 px-3.5 py-2 text-xs font-semibold text-teal-800">
              <Upload className="h-4 w-4 shrink-0" />
              <span className="truncate">{coverImage ? 'Gambar thumbnail siap' : 'Pilih gambar thumbnail...'}</span>
              <input type="file" accept="image/*" onChange={handleThumbUpload} className="hidden" />
            </label>
          </div>

          {/* Upload Dokumen Artikel */}
          <div className="md:col-span-2 rounded-2xl border border-teal-200 bg-teal-50/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-teal-950">
                  Upload Dokumen Artikel (Opsional — PDF, Word .docx, .doc, .txt, .md)
                </p>
                <p className="text-[11px] text-teal-800">
                  Kirim langsung file dokumen artikel Anda. Tampilan halaman artikel akan otomatis menyesuaikan format dokumen (PDF tampil penuh, Word/Markdown mempertahankan judul, tebal/miring, daftar, tabel, dan gambar).
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors shrink-0">
                {parsingDoc ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{parsingDoc ? 'Membaca Dokumen...' : 'Pilih Dokumen Artikel'}</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
                  onChange={handleArticleDocUpload}
                  className="hidden"
                  disabled={parsingDoc}
                />
              </label>
            </div>

            {attachmentFileName && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-white px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 shrink-0 text-teal-700" />
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {attachmentFileName}{' '}
                      {attachmentFileType && (
                        <span className="ml-1 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                          {attachmentFileType}
                        </span>
                      )}
                    </p>
                    {attachmentNote && <p className="text-[11px] text-slate-600">{attachmentNote}</p>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearAttachment}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <X className="h-3 w-3" />
                  Hapus Dokumen
                </button>
              </div>
            )}

            {attachmentWarning && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900 border border-amber-200">
                {attachmentWarning}
              </p>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-teal-950">
                Atau Link Dokumen Google Drive (disarankan untuk file &gt; 3,5 MB)
              </label>
              <input
                type="text"
                value={attachmentDriveInput}
                onChange={(e) => setAttachmentDriveInput(e.target.value)}
                placeholder="Tempel link berbagi Google Drive PDF/Word/Docs (izin: Anyone with the link can view)"
                className="mt-1 w-full rounded-xl border border-teal-200 bg-white px-3.5 py-2 text-xs sm:text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-700">
                Atau Link Gambar Thumbnail Google Drive (Opsional)
              </label>
              <a
                href={DEFAULT_GOOGLE_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Folder Aset Drive
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="text"
              value={coverDriveInput}
              onChange={(e) => setCoverDriveInput(e.target.value)}
              placeholder="Tempel link gambar Google Drive atau File ID"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Ringkasan Artikel{' '}
              <span className="font-normal text-slate-400">
                (opsional bila sudah mengunggah dokumen)
              </span>
            </label>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan singkat 1–2 kalimat yang tampil pada kartu artikel..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Konten Lengkap Artikel (Editor Format Teks){' '}
              <span className="font-normal text-slate-400">
                — atur huruf tebal, miring, ukuran, rata kiri/tengah/kanan/justify, daftar, dan kutipan
              </span>
            </label>
            <RichTextArticleEditor
              contentVersion={editorVersion}
              initialHtml={editorInitialHtml}
              onChange={(html, plain) => {
                setContentHtml(html);
                setContentText(plain);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="published">Publikasikan</option>
              <option value="draft">Simpan sebagai Draft</option>
            </select>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-teal-600"
              />
              <span>Artikel Unggulan</span>
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Simpan Perubahan' : 'Simpan Artikel'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Articles Table */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Daftar Artikel ({state.articles.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500">
                <th className="px-5 py-3 font-semibold">Judul Artikel</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold text-right">Pembaca</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.articles.map((art) => (
                <tr key={art.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900 line-clamp-1">{art.title}</p>
                    <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                      <span>{art.authorName} · {formatDateID(art.publishedAt)}</span>
                      {art.attachmentFileType && (
                        <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                          {art.attachmentFileType}
                        </span>
                      )}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                    {art.category}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums">
                    {art.views.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateArticle(art.id, {
                          status: art.status === 'published' ? 'draft' : 'published',
                        })
                      }
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        art.status === 'published'
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {art.status === 'published' ? 'Publik' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(art)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-teal-50"
                        aria-label="Edit artikel"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Hapus Artikel?',
                              description: `Artikel "${art.title}" akan dihapus permanen.`,
                              confirmLabel: 'Hapus',
                              danger: true,
                              onConfirm: () => deleteArticle(art.id),
                            })
                          }
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          aria-label="Hapus artikel"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// ============================================================
// C. MANAJEMEN MEDIA EDUKASI
// ============================================================
export function AdminMediaTab({ onOpenMaster }: { onOpenMaster?: () => void }) {
  const { state, addMedia, updateMedia, deleteMedia, requestConfirm, isAdmin } = useAppStore();

  const activeMediaCats = state.mediaCategories.filter((c) => c.active).map((c) => c.name);
  const defaultMediaCat = activeMediaCats[0] || MEDIA_CATS[0];

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [mediaCategory, setMediaCategory] = useState<MediaCategory>(defaultMediaCat);
  const [topic, setTopic] = useState<EducationTopic>('Gizi Seimbang');
  const [fileFormat, setFileFormat] = useState<'PNG' | 'PDF' | 'PPTX' | 'MP4'>('PNG');
  const [fileSize, setFileSize] = useState('2,4 MB');
  const [imageUrl, setImageUrl] = useState('');
  const [driveUrlInput, setDriveUrlInput] = useState('');
  const [highlightsText, setHighlightsText] = useState('');

  const mediaCatChoices = activeMediaCats.includes(mediaCategory)
    ? activeMediaCats
    : [...activeMediaCats, mediaCategory].filter(Boolean);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileAsDataUrl(file, (url, size) => {
      setImageUrl(url);
      setFileSize(size);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const trimmedDrive = driveUrlInput.trim();
    const driveLinks = trimmedDrive ? normalizeDriveAssetLinks(trimmedDrive) : null;
    const resolvedImage =
      trimmedDrive && fileFormat === 'PNG'
        ? resolveDriveAssetImageUrl(trimmedDrive) || imageUrl || undefined
        : imageUrl || undefined;

    addMedia({
      title: title.trim(),
      subtitle: subtitle.trim() || `${mediaCategory} Siap Pakai`,
      description: description.trim(),
      mediaCategory,
      topic,
      fileFormat,
      fileSize,
      imageUrl: resolvedImage,
      driveFileId: driveLinks?.fileId || undefined,
      drivePreviewUrl: driveLinks?.previewUrl || undefined,
      driveDownloadUrl: driveLinks?.downloadUrl || undefined,
      paletteTheme: 'mint',
      keyHighlights: highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      published: true,
    });
    setTitle('');
    setSubtitle('');
    setDescription('');
    setImageUrl('');
    setDriveUrlInput('');
    setHighlightsText('');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-bold text-slate-900">
          Upload Media Edukasi Baru (Poster, Leaflet, Infografis, PPT, Video)
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Nama Media</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Poster Edukasi Cuci Tangan & Gizi Balita"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Subjudul / Format Cetak</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Contoh: Ukuran A3 Resolusi Cetak"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between gap-1">
                <label className="block text-xs font-semibold text-slate-700">Kategori Media</label>
                {onOpenMaster && isAdmin && (
                  <button
                    type="button"
                    onClick={onOpenMaster}
                    className="text-[11px] font-semibold text-teal-700 hover:underline"
                  >
                    Kelola
                  </button>
                )}
              </div>
              <select
                value={mediaCategory}
                onChange={(e) => setMediaCategory(e.target.value as MediaCategory)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {mediaCatChoices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Topik Edukasi</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as EducationTopic)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Format File</label>
              <select
                value={fileFormat}
                onChange={(e) => setFileFormat(e.target.value as 'PNG' | 'PDF' | 'PPTX' | 'MP4')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="PNG">PNG</option>
                <option value="PDF">PDF</option>
                <option value="PPTX">PPTX</option>
                <option value="MP4">MP4</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Upload Preview</label>
              <label className="mt-1 flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-teal-300 bg-teal-50/40 px-3 py-2 text-xs font-semibold text-teal-800">
                <Upload className="h-4 w-4 shrink-0" />
                <span className="truncate">{imageUrl ? 'File siap' : 'Pilih gambar...'}</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-700">
                Link Google Drive (Poster, PDF, PPTX, atau Video MP4)
              </label>
              <a
                href={DEFAULT_GOOGLE_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Folder Aset Drive
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="text"
              value={driveUrlInput}
              onChange={(e) => setDriveUrlInput(e.target.value)}
              placeholder="Tempel link berbagi Google Drive atau File ID untuk gambar/video/materi KIE"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">Deskripsi Singkat</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Poin Utama Edukasi (1 poin per baris)
            </label>
            <textarea
              rows={2}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder="Contoh: Gunakan lauk protein hewani lokal setiap kali makan"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Publikasikan Media Edukasi
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Koleksi Media Edukasi ({state.educationalMedia.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {state.educationalMedia.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">{m.title}</p>
                <p className="text-xs text-slate-500">
                  {m.mediaCategory} · {m.topic} · {m.fileFormat} ({m.fileSize}) · {m.downloads.toLocaleString('id-ID')} unduhan
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateMedia(m.id, { published: !m.published })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    m.published ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {m.published ? 'Publik' : 'Tersembunyi'}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Hapus Media Edukasi?',
                        description: `Media "${m.title}" akan dihapus dari perpustakaan KIE.`,
                        confirmLabel: 'Hapus',
                        danger: true,
                        onConfirm: () => deleteMedia(m.id),
                      })
                    }
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ============================================================
// D. MANAJEMEN PRODUK & TAUTAN PEMBELIAN
// ============================================================
export function AdminProductsTab({ onOpenMaster }: { onOpenMaster?: () => void }) {
  const { state, addProduct, updateProduct, deleteProduct, requestConfirm, isAdmin } = useAppStore();

  const activeProductCats = state.productCategories.filter((c) => c.active).map((c) => c.name);
  const defaultProductCat = activeProductCats[0] || PRODUCT_CATS[0];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>(defaultProductCat);
  const [price, setPrice] = useState('50000');
  const [description, setDescription] = useState('');
  const [shopeeUrl, setShopeeUrl] = useState('');
  const [tokopediaUrl, setTokopediaUrl] = useState('');
  const [ekatalogUrl, setEkatalogUrl] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactWhatsapp, setContactWhatsapp] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageDriveInput, setImageDriveInput] = useState('');

  const productCatChoices = activeProductCats.includes(category)
    ? activeProductCats
    : [...activeProductCats, category].filter(Boolean);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory(defaultProductCat);
    setPrice('50000');
    setDescription('');
    setShopeeUrl('');
    setTokopediaUrl('');
    setEkatalogUrl('');
    setContactName('');
    setContactWhatsapp('');
    setImageUrl('');
    setImageDriveInput('');
  };

  const startEdit = (p: NutritionProduct) => {
    setEditingId(p.id);
    setTitle(p.title);
    setCategory(p.category);
    setPrice(String(p.price));
    setDescription(p.description);
    setShopeeUrl(p.shopeeUrl);
    setTokopediaUrl(p.tokopediaUrl);
    setEkatalogUrl(p.ekatalogUrl);
    setContactName(p.contactName || '');
    setContactWhatsapp(p.contactWhatsapp || '');
    setImageUrl(p.imageUrl || '');
    setImageDriveInput(p.imageDriveFileId || '');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileAsDataUrl(file, (url) => setImageUrl(url));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const numericPrice = Math.max(0, Number(price) || 0);
    const imageDriveFileId = imageDriveInput.trim()
      ? extractGoogleDriveFileId(imageDriveInput) || undefined
      : undefined;
    const resolvedImage = imageDriveInput.trim()
      ? resolveDriveAssetImageUrl(imageDriveInput) || imageUrl || undefined
      : imageUrl || undefined;

    if (editingId) {
      updateProduct(editingId, {
        title: title.trim(),
        category,
        price: numericPrice,
        description: description.trim(),
        shopeeUrl: shopeeUrl.trim(),
        tokopediaUrl: tokopediaUrl.trim(),
        ekatalogUrl: ekatalogUrl.trim(),
        contactName: contactName.trim() || undefined,
        contactWhatsapp: contactWhatsapp.trim() || undefined,
        imageUrl: resolvedImage,
        imageDriveFileId,
      });
    } else {
      addProduct({
        title: title.trim(),
        category,
        price: numericPrice,
        description: description.trim(),
        shopeeUrl: shopeeUrl.trim(),
        tokopediaUrl: tokopediaUrl.trim(),
        ekatalogUrl: ekatalogUrl.trim(),
        contactName: contactName.trim() || undefined,
        contactWhatsapp: contactWhatsapp.trim() || undefined,
        imageUrl: resolvedImage,
        imageDriveFileId,
        paletteTheme: 'teal',
        specs: ['Kualitas cetak standar layanan Puskesmas', 'Tersedia pembelian satuan dan instansi'],
        inStock: true,
        featured: false,
      });
    }
    resetForm();
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900">
            {editingId ? 'Edit Produk & Tautan Pembelian' : 'Tambah Produk & Media Cetak'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-semibold text-slate-500">
              Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Nama Produk</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Lembar Balik Konseling ASI Eksklusif"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between gap-1">
                <label className="block text-xs font-semibold text-slate-700">Kategori</label>
                {onOpenMaster && isAdmin && (
                  <button
                    type="button"
                    onClick={onOpenMaster}
                    className="text-[11px] font-semibold text-teal-700 hover:underline"
                  >
                    Kelola
                  </button>
                )}
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {productCatChoices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Harga (Rp)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums"
                required
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">Deskripsi Produk</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Tautan Shopee</label>
            <input
              type="url"
              value={shopeeUrl}
              onChange={(e) => setShopeeUrl(e.target.value)}
              placeholder="https://shopee.co.id/..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Tautan E-Katalog</label>
            <input
              type="url"
              value={ekatalogUrl}
              onChange={(e) => setEkatalogUrl(e.target.value)}
              placeholder="https://e-katalog.lkpp.go.id/..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Tautan Tokopedia (Opsional)</label>
            <input
              type="url"
              value={tokopediaUrl}
              onChange={(e) => setTokopediaUrl(e.target.value)}
              placeholder="https://www.tokopedia.com/..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Nama Narahubung (Opsional)</label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Contoh: Admin Produk Sahabat TPG"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">No. WhatsApp Narahubung (Opsional)</label>
            <input
              type="tel"
              value={contactWhatsapp}
              onChange={(e) => setContactWhatsapp(e.target.value)}
              placeholder="085397812593 (kosong = WA resmi portal)"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Upload Foto Produk</label>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/40 px-3.5 py-2 text-xs font-semibold text-teal-800">
              <Upload className="h-4 w-4 shrink-0" />
              <span className="truncate">{imageUrl ? 'Foto produk siap' : 'Pilih foto produk...'}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-700">
                Atau Link Foto Produk Google Drive (Opsional)
              </label>
              <a
                href={DEFAULT_GOOGLE_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Folder Aset Drive
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="text"
              value={imageDriveInput}
              onChange={(e) => setImageDriveInput(e.target.value)}
              placeholder="Tempel link gambar Google Drive atau File ID"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Simpan Perubahan Produk' : 'Tambah Produk ke Katalog'}</span>
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Katalog Produk ({state.products.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {state.products.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {p.category} · {formatCurrencyIDR(p.price)} ·{' '}
                  {p.shopeeUrl ? 'Shopee aktif' : 'Shopee kosong'} ·{' '}
                  {p.ekatalogUrl ? 'E-Katalog aktif' : 'E-Katalog kosong'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-teal-50"
                  aria-label="Edit produk"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: 'Hapus Produk?',
                      description: `Produk "${p.title}" akan dihapus dari katalog.`,
                      confirmLabel: 'Hapus',
                      danger: true,
                      onConfirm: () => deleteProduct(p.id),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  aria-label="Hapus produk"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
