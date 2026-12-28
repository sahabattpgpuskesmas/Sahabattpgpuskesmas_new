'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Edit3,
  ExternalLink,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  ShoppingBag,
  Tags,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { MasterItem } from '@/lib/types';
import { testSupabaseConnection } from '@/lib/supabase-service';
import {
  DEFAULT_GOOGLE_DRIVE_FOLDER_ID,
  DEFAULT_GOOGLE_DRIVE_FOLDER_URL,
  extractGoogleDriveFileId,
} from '@/lib/google-drive';

interface MasterListManagerProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  placeholderName: string;
  placeholderDesc: string;
  items: MasterItem[];
  usageUnit?: string;
  countUsage: (name: string) => number;
  onAdd: (input: { name: string; description?: string; active?: boolean }) => void;
  onUpdate: (id: string, updates: Partial<MasterItem>) => void;
  onDelete: (id: string) => void;
}

function MasterListManager({
  title,
  subtitle,
  icon,
  placeholderName,
  placeholderDesc,
  items,
  usageUnit = 'dok',
  countUsage,
  onAdd,
  onUpdate,
  onDelete,
}: MasterListManagerProps) {
  const { requestConfirm } = useAppStore();
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAdd({ name: newName.trim(), description: newDesc.trim(), active: true });
    setNewName('');
    setNewDesc('');
  };

  const startEdit = (item: MasterItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditDesc(item.description || '');
  };

  const saveEdit = (id: string) => {
    if (!editName.trim()) return;
    onUpdate(id, { name: editName.trim(), description: editDesc.trim() });
    setEditingId(null);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="border-b border-slate-100 px-6 py-4 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          {icon}
        </div>
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50/60 px-6 py-4 md:grid-cols-12"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={placeholderName}
          className="md:col-span-4 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
          required
        />
        <input
          type="text"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder={placeholderDesc}
          className="md:col-span-6 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
        />
        <button
          type="submit"
          className="md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah</span>
        </button>
      </form>

      {/* Master Items Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-white text-slate-500">
              <th className="px-6 py-3 font-semibold">Nama</th>
              <th className="px-4 py-3 font-semibold">Keterangan</th>
              <th className="px-4 py-3 font-semibold text-center">Dipakai</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-6 py-3 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const isEditing = editingId === item.id;
              const usage = countUsage(item.name);
              return (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3 font-semibold text-slate-900">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-lg border border-teal-300 px-2.5 py-1 text-xs sm:text-sm focus:outline-none"
                      />
                    ) : (
                      item.name
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full rounded-lg border border-teal-300 px-2.5 py-1 text-xs focus:outline-none"
                      />
                    ) : (
                      item.description || '—'
                    )}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-xs font-semibold text-slate-700 tabular-nums">
                    {usage} {usageUnit}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onUpdate(item.id, { active: !item.active })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        item.active
                          ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {item.active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => saveEdit(item.id)}
                            className="rounded-lg bg-teal-600 p-1.5 text-white hover:bg-teal-700"
                            aria-label="Simpan perubahan"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            aria-label="Batal edit"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-teal-50 hover:text-teal-700"
                            aria-label={`Edit ${item.name}`}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: `Hapus "${item.name}"?`,
                                description:
                                  usage > 0
                                    ? `Saat ini ada ${usage} ${usageUnit} yang memakai label ini. Data lama tetap tersimpan, namun label tidak akan muncul pada pilihan baru.`
                                    : 'Item master ini akan dihapus dari daftar pilihan dan filter.',
                                confirmLabel: 'Hapus',
                                danger: true,
                                onConfirm: () => onDelete(item.id),
                              })
                            }
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            aria-label={`Hapus ${item.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ============================================================
// A. MASTER KATEGORI DOKUMEN, MEDIA, PRODUK & ARTIKEL
// ============================================================
export function AdminMasterDataTab() {
  const {
    state,
    addProgramCategory,
    updateProgramCategory,
    deleteProgramCategory,
    addDocumentType,
    updateDocumentType,
    deleteDocumentType,
    addMediaCategory,
    updateMediaCategory,
    deleteMediaCategory,
    addProductCategory,
    updateProductCategory,
    deleteProductCategory,
    addArticleCategory,
    updateArticleCategory,
    deleteArticleCategory,
  } = useAppStore();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-teal-200 bg-teal-50/60 px-5 py-4 text-xs sm:text-sm text-teal-950 leading-relaxed">
        <strong>Master Data Dinamis:</strong> Setiap kategori yang Anda tambahkan, ubah, aktifkan/nonaktifkan, atau hapus di sini akan otomatis tampil pada formulir Admin serta filter halaman publik <strong>Dokumen Gizi</strong>, <strong>Media Edukasi</strong>, <strong>Produk</strong>, dan <strong>Artikel</strong>. Jika terhubung ke Supabase, data tersinkron ke tabel{' '}
        <code className="font-mono">program_categories</code>,{' '}
        <code className="font-mono">document_types</code>,{' '}
        <code className="font-mono">media_categories</code>,{' '}
        <code className="font-mono">product_categories</code>, dan{' '}
        <code className="font-mono">article_categories</code>.
      </div>

      <MasterListManager
        title="Master Kategori Program Gizi (Dokumen)"
        subtitle="Kelola kategori program seperti PMT, Stunting, Gizi Balita, atau tambahkan program baru."
        icon={<Tags className="h-5 w-5" />}
        placeholderName="Nama kategori baru (mis. Gizi Lansia)"
        placeholderDesc="Keterangan singkat program (opsional)"
        items={state.programCategories}
        usageUnit="dok"
        countUsage={(name) => state.documents.filter((d) => d.programCategory === name).length}
        onAdd={addProgramCategory}
        onUpdate={updateProgramCategory}
        onDelete={deleteProgramCategory}
      />

      <MasterListManager
        title="Master Jenis Dokumen Gizi (Dokumen)"
        subtitle="Kelola jenis dokumen seperti SOP, Pedoman, Formulir, Format Laporan, atau lainnya."
        icon={<Layers className="h-5 w-5" />}
        placeholderName="Jenis dokumen baru (mis. Checklist)"
        placeholderDesc="Keterangan singkat jenis dokumen (opsional)"
        items={state.documentTypes}
        usageUnit="dok"
        countUsage={(name) => state.documents.filter((d) => d.documentType === name).length}
        onAdd={addDocumentType}
        onUpdate={updateDocumentType}
        onDelete={deleteDocumentType}
      />

      <MasterListManager
        title="Master Kategori Media Edukasi"
        subtitle="Kelola kategori media seperti Poster, Leaflet, Infografis, Presentasi PPT, Video Edukasi, atau tambahkan kategori baru."
        icon={<ImageIcon className="h-5 w-5" />}
        placeholderName="Kategori media baru (mis. Flyer Digital)"
        placeholderDesc="Keterangan singkat kategori media (opsional)"
        items={state.mediaCategories}
        usageUnit="media"
        countUsage={(name) => state.educationalMedia.filter((m) => m.mediaCategory === name).length}
        onAdd={addMediaCategory}
        onUpdate={updateMediaCategory}
        onDelete={deleteMediaCategory}
      />

      <MasterListManager
        title="Master Kategori Produk & Media Cetak"
        subtitle="Kelola kategori produk seperti Buku Edukasi, Flashcard, Poster Cetak, Alat Peraga, atau E-Katalog."
        icon={<ShoppingBag className="h-5 w-5" />}
        placeholderName="Kategori produk baru (mis. Lembar Balik)"
        placeholderDesc="Keterangan singkat kategori produk (opsional)"
        items={state.productCategories}
        usageUnit="produk"
        countUsage={(name) => state.products.filter((p) => p.category === name).length}
        onAdd={addProductCategory}
        onUpdate={updateProductCategory}
        onDelete={deleteProductCategory}
      />

      <MasterListManager
        title="Master Kategori Artikel & Insight Gizi"
        subtitle="Kelola kategori artikel seperti Kegiatan, Inovasi, Tips & Edukasi, atau Kisah Inspiratif."
        icon={<BookOpen className="h-5 w-5" />}
        placeholderName="Kategori artikel baru (mis. Laporan Kegiatan)"
        placeholderDesc="Keterangan singkat kategori artikel (opsional)"
        items={state.articleCategories}
        usageUnit="artikel"
        countUsage={(name) => state.articles.filter((a) => a.category === name).length}
        onAdd={addArticleCategory}
        onUpdate={updateArticleCategory}
        onDelete={deleteArticleCategory}
      />
    </div>
  );
}

// ============================================================
// B. PENGELOLAAN APLIKASI, SUPABASE & GOOGLE DRIVE
// ============================================================
const ENV_TEMPLATE = `# Konfigurasi Supabase (Ambil dari Project Settings -> API)
NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"

# Folder Penyimpanan Berkas Google Drive
NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_ID="1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD"
NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_URL="https://drive.google.com/drive/folders/1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD?usp=sharing"`;

export function AdminAppManagementTab() {
  const { state, supabaseStatus, updateWebsiteSettings, refreshFromSupabase, notify } =
    useAppStore();

  const [siteName, setSiteName] = useState(state.settings.siteName);
  const [tagline, setTagline] = useState(state.settings.tagline);
  const [contactEmail, setContactEmail] = useState(state.settings.contactEmail);
  const [contactWhatsapp, setContactWhatsapp] = useState(state.settings.contactWhatsapp);
  const [driveFolderUrl, setDriveFolderUrl] = useState(
    state.settings.googleDriveFolderUrl || DEFAULT_GOOGLE_DRIVE_FOLDER_URL
  );
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    counts?: Record<string, number>;
  } | null>(null);

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      const result = await testSupabaseConnection();
      setTestResult(result);
    } finally {
      setTesting(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await refreshFromSupabase();
    } finally {
      setSyncing(false);
    }
  };

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      notify({
        type: 'success',
        title: 'Template environment berhasil disalin!',
        description: 'Tempelkan ke file .env.local lalu isi URL dan Anon Key proyek Supabase Anda.',
      });
    } catch {
      notify({
        type: 'info',
        title: 'Salin manual dari kotak template di bawah.',
      });
    }
  };

  const handleSaveAppConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = driveFolderUrl.trim() || DEFAULT_GOOGLE_DRIVE_FOLDER_URL;
    const folderIdMatch = trimmedUrl.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    const extractedId =
      folderIdMatch?.[1] ||
      extractGoogleDriveFileId(trimmedUrl) ||
      DEFAULT_GOOGLE_DRIVE_FOLDER_ID;

    updateWebsiteSettings({
      siteName: siteName.trim() || 'SAHABAT TENAGA PELAKSANA GIZI PUSKESMAS',
      tagline: tagline.trim(),
      contactEmail: contactEmail.trim(),
      contactWhatsapp: contactWhatsapp.trim(),
      googleDriveFolderId: extractedId,
      googleDriveFolderUrl: trimmedUrl,
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Supabase Connection Status Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Database className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Integrasi Database Supabase PostgreSQL
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {supabaseStatus.configured
                  ? 'Seluruh fitur portal (Dokumen, Artikel, Media, Produk, Komunitas, Donasi, Pengaturan, dan Master Data) terhubung langsung ke Supabase.'
                  : 'Kredensial Supabase belum terpasang pada .env.local atau environment server. Ikuti panduan koneksi di bawah untuk mengaktifkan Supabase live.'}
              </p>
            </div>
          </div>

          <span
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap ${
              supabaseStatus.configured
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
            }`}
          >
            {supabaseStatus.configured ? 'Supabase Aktif' : 'Supabase Belum Terhubung'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors"
          >
            <Database className="h-4 w-4" />
            <span>{testing ? 'Menguji Koneksi...' : 'Uji Koneksi Supabase'}</span>
          </button>
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing || !supabaseStatus.configured}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>Sinkronisasi Ulang Data</span>
          </button>
        </div>

        {testResult && (
          <div
            className={`rounded-xl border p-4 text-xs sm:text-sm ${
              testResult.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <p className="flex items-start gap-2 font-semibold">
              {testResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              )}
              <span>{testResult.message}</span>
            </p>
            {testResult.counts && (
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(testResult.counts).map(([tableName, count]) => (
                  <span
                    key={tableName}
                    className="rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 ring-1 ring-emerald-200 tabular-nums"
                  >
                    {tableName}: {count} baris
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 16 Tables Grid */}
        <div className="rounded-2xl bg-slate-50 p-5 space-y-3">
          <h3 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-teal-600" aria-hidden="true" />
            {supabaseStatus.tables.length} Tabel PostgreSQL, Row Level Security (RLS) & RPC
          </h3>
          <p className="text-xs leading-relaxed text-slate-600">
            Skema lengkap tersedia di <code className="font-mono text-teal-800">supabase/schema.sql</code> dan data awal di <code className="font-mono text-teal-800">supabase/seed.sql</code>. Semua file dokumen, gambar, dan media disimpan di Google Drive, sedangkan Supabase menyimpan metadata serta relasi data.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {supabaseStatus.tables.map((tbl) => (
              <span
                key={tbl}
                className="rounded-md bg-white px-2 py-1 font-mono text-[11px] font-medium text-slate-700 ring-1 ring-slate-200"
              >
                {tbl}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Step-by-Step Supabase Connection Guide */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900">
          Cara Menghubungkan Aplikasi ke Supabase
        </h3>
        <ol className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {[
            {
              title: '1. Buat Project Supabase',
              desc: 'Masuk ke dashboard Supabase (supabase.com), klik "New Project", pilih region Singapore (ap-southeast-1) agar akses dari Indonesia cepat.',
            },
            {
              title: '2. Jalankan Skema Database (schema.sql)',
              desc: 'Buka menu SQL Editor di Supabase Dashboard, salin seluruh isi file supabase/schema.sql, lalu klik Run untuk membuat 16 tabel, trigger, fungsi RPC, dan aturan RLS.',
            },
            {
              title: '3. Isi Data Awal & Master Data (seed.sql)',
              desc: 'Jalankan isi file supabase/seed.sql pada SQL Editor untuk mengisi pengaturan resmi, 7 Master Kategori Program, 7 Master Jenis Dokumen, serta contoh awal konten.',
            },
            {
              title: '4. Pasang Kredensial API di Environment / Secrets',
              desc: 'Buka Project Settings → API di Supabase, lalu salin Project URL dan anon/publishable key ke panel Secrets / Environment Variables (bukan .env.example) sebagai NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY agar tidak hilang saat server di-reset.',
            },
            {
              title: '5. Tetapkan Akun Administrator Pertama',
              desc: "Setelah membuat akun di menu Authentication → Users Supabase, jalankan SQL: update public.users set role = 'administrator' where email = 'EMAIL_ADMIN_ANDA'; pada SQL Editor agar memiliki akses penuh sesuai RLS.",
            },
          ].map((step) => (
            <li
              key={step.title}
              className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
              <div>
                <p className="font-bold text-slate-900">{step.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-slate-100">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-700">
            <span className="font-mono text-xs font-semibold text-teal-300">
              Template Environment (.env.local)
            </span>
            <button
              type="button"
              onClick={handleCopyEnv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Salin Template</span>
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-200">
            {ENV_TEMPLATE}
          </pre>
        </div>
      </section>

      {/* 3. Google Drive Primary Storage & App Identity Form */}
      <form
        onSubmit={handleSaveAppConfig}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="h-5 w-5 text-teal-600" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Penyimpanan Google Drive & Identitas Aplikasi
              </h3>
              <p className="text-xs text-slate-500">
                Semua file dokumen/media disimpan di Google Drive agar database Supabase tetap ringan dan cepat.
              </p>
            </div>
          </div>
          <a
            href={driveFolderUrl || DEFAULT_GOOGLE_DRIVE_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100"
          >
            <span>Buka Folder Drive</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              URL Folder Utama Google Drive
            </label>
            <input
              type="url"
              value={driveFolderUrl}
              onChange={(e) => setDriveFolderUrl(e.target.value)}
              placeholder={DEFAULT_GOOGLE_DRIVE_FOLDER_URL}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Folder ID aktif:{' '}
              <code className="font-mono text-slate-800">
                {state.settings.googleDriveFolderId || DEFAULT_GOOGLE_DRIVE_FOLDER_ID}
              </code>
              . Pastikan berkas di dalam folder diatur ke <em>&ldquo;Anyone with the link can view&rdquo;</em>.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Nama Aplikasi</label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Tagline Portal</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Email Resmi</label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">WhatsApp Resmi</label>
            <input
              type="text"
              value={contactWhatsapp}
              onChange={(e) => setContactWhatsapp(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            <Save className="h-4 w-4" />
            <span>Simpan Konfigurasi Aplikasi</span>
          </button>
        </div>
      </form>
    </div>
  );
}
