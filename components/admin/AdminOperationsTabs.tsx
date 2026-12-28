'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  Image as ImageIcon,
  KeyRound,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { CommunityEvent, EventType, UserProfile } from '@/lib/types';
import { formatCurrencyIDR, formatDateID } from '@/lib/download-helper';
import { fetchAdminUsersApiStatus } from '@/lib/supabase-service';
import {
  DEFAULT_GOOGLE_DRIVE_FOLDER_URL,
  extractGoogleDriveFileId,
  resolveDriveAssetImageUrl,
} from '@/lib/google-drive';

// ============================================================
// E. MANAJEMEN KOMUNITAS (DISKUSI, KOMENTAR, EVENT)
// ============================================================
export function AdminCommunityTab() {
  const { state, deleteDiscussion, deleteComment, addEvent, updateEvent, deleteEvent, requestConfirm } =
    useAppStore();

  const [editingEvtId, setEditingEvtId] = useState<string | null>(null);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtType, setEvtType] = useState<EventType>('Webinar');
  const [evtDate, setEvtDate] = useState('2027-02-05');
  const [evtTime, setEvtTime] = useState('09.00 – 11.30 WIB');
  const [evtSpeaker, setEvtSpeaker] = useState('');
  const [evtPlatform, setEvtPlatform] = useState('Zoom Meeting');
  const [evtQuota, setEvtQuota] = useState('200');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtFlyerUrl, setEvtFlyerUrl] = useState('');
  const [evtFlyerDriveInput, setEvtFlyerDriveInput] = useState('');

  const resetEventForm = () => {
    setEditingEvtId(null);
    setEvtTitle('');
    setEvtType('Webinar');
    setEvtDate('2027-02-05');
    setEvtTime('09.00 – 11.30 WIB');
    setEvtSpeaker('');
    setEvtPlatform('Zoom Meeting');
    setEvtQuota('200');
    setEvtDesc('');
    setEvtFlyerUrl('');
    setEvtFlyerDriveInput('');
  };

  const startEditEvent = (evt: CommunityEvent) => {
    setEditingEvtId(evt.id);
    setEvtTitle(evt.title);
    setEvtType(evt.type);
    setEvtDate(evt.date);
    setEvtTime(evt.time);
    setEvtSpeaker(evt.speaker);
    setEvtPlatform(evt.platform);
    setEvtQuota(String(evt.quota));
    setEvtDesc(evt.description);
    setEvtFlyerUrl(evt.flyerUrl || '');
    setEvtFlyerDriveInput(evt.flyerDriveFileId || '');
  };

  const handleFlyerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEvtFlyerUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmitEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim() || !evtSpeaker.trim()) return;

    const trimmedDrive = evtFlyerDriveInput.trim();
    const flyerDriveFileId = trimmedDrive
      ? extractGoogleDriveFileId(trimmedDrive) || undefined
      : undefined;
    const resolvedFlyerUrl = trimmedDrive
      ? resolveDriveAssetImageUrl(trimmedDrive) || evtFlyerUrl || undefined
      : evtFlyerUrl || undefined;

    const payload = {
      title: evtTitle.trim(),
      type: evtType,
      date: evtDate,
      time: evtTime,
      speaker: evtSpeaker.trim(),
      platform: evtPlatform.trim(),
      quota: Math.max(10, Number(evtQuota) || 100),
      description: evtDesc.trim() || 'Kegiatan pengembangan kapasitas Tenaga Pelaksana Gizi.',
      flyerUrl: resolvedFlyerUrl,
      flyerDriveFileId,
    };

    if (editingEvtId) {
      updateEvent(editingEvtId, payload);
    } else {
      addEvent({
        ...payload,
        status: 'upcoming',
      });
    }
    resetEventForm();
  };

  const previewFlyerSrc = evtFlyerDriveInput.trim()
    ? resolveDriveAssetImageUrl(evtFlyerDriveInput) || evtFlyerUrl
    : evtFlyerUrl;

  return (
    <div className="space-y-6">
      {/* Add / Edit Event */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            {editingEvtId
              ? 'Edit Event & Unggah Flyer Kegiatan'
              : 'Tambah Event, Webinar & Pelatihan Komunitas'}
          </h2>
          {editingEvtId && (
            <button
              type="button"
              onClick={resetEventForm}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <X className="h-3.5 w-3.5" />
              Batal Edit
            </button>
          )}
        </div>
        <form onSubmit={handleSubmitEvent} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">Judul Kegiatan</label>
            <input
              type="text"
              value={evtTitle}
              onChange={(e) => setEvtTitle(e.target.value)}
              placeholder="Contoh: Webinar Nasional Strategi PMT Lokal 2027"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Jenis</label>
              <select
                value={evtType}
                onChange={(e) => setEvtType(e.target.value as EventType)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="Webinar">Webinar</option>
                <option value="Pelatihan">Pelatihan</option>
                <option value="Seminar">Seminar</option>
                <option value="Workshop">Workshop</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Tanggal</label>
              <input
                type="date"
                value={evtDate}
                onChange={(e) => setEvtDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Waktu</label>
              <input
                type="text"
                value={evtTime}
                onChange={(e) => setEvtTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Kuota</label>
              <input
                type="number"
                value={evtQuota}
                onChange={(e) => setEvtQuota(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Narasumber</label>
            <input
              type="text"
              value={evtSpeaker}
              onChange={(e) => setEvtSpeaker(e.target.value)}
              placeholder="Nama narasumber / instansi"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Platform</label>
            <input
              type="text"
              value={evtPlatform}
              onChange={(e) => setEvtPlatform(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          {/* Upload Flyer / Infografis Kegiatan */}
          <div className="md:col-span-2 rounded-2xl border border-teal-200 bg-teal-50/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-teal-950">
                  <ImageIcon className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>Upload Flyer / Infografis Kegiatan</span>
                </p>
                <p className="mt-0.5 text-[11px] text-teal-800">
                  Flyer akan tampil bersama keterangan singkat pada halaman Event & Pelatihan Komunitas.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors shrink-0">
                <Upload className="h-3.5 w-3.5" />
                <span>{evtFlyerUrl ? 'Ganti Flyer' : 'Pilih Gambar Flyer'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFlyerUpload}
                  className="hidden"
                />
              </label>
            </div>

            {previewFlyerSrc && (
              <div className="flex flex-wrap items-start gap-3 rounded-xl border border-teal-200 bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewFlyerSrc}
                  alt="Pratinjau flyer kegiatan"
                  className="h-28 w-auto max-w-[180px] rounded-lg border border-slate-200 object-contain bg-slate-50"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-[180px] space-y-1.5">
                  <p className="text-xs font-bold text-slate-900">Flyer kegiatan siap ditampilkan</p>
                  <p className="text-[11px] text-slate-500">
                    Pengunjung dapat mengklik flyer untuk memperbesar dan membaca informasi lengkapnya.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEvtFlyerUrl('');
                      setEvtFlyerDriveInput('');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <X className="h-3 w-3" />
                    Hapus Flyer
                  </button>
                </div>
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-[11px] font-semibold text-teal-950">
                  Atau Link Gambar Flyer Google Drive (Opsional)
                </label>
                <a
                  href={DEFAULT_GOOGLE_DRIVE_FOLDER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline"
                >
                  <FolderOpen className="h-3 w-3" />
                  Folder Aset Drive
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <input
                type="text"
                value={evtFlyerDriveInput}
                onChange={(e) => setEvtFlyerDriveInput(e.target.value)}
                placeholder="Tempel link gambar Google Drive atau File ID"
                className="mt-1 w-full rounded-xl border border-teal-200 bg-white px-3.5 py-2 text-xs sm:text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Kata-kata / Deskripsi Singkat Kegiatan
            </label>
            <textarea
              rows={3}
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              placeholder="Tuliskan ajakan, poin penting, atau keterangan singkat yang mendampingi flyer kegiatan..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              {editingEvtId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{editingEvtId ? 'Simpan Perubahan Kegiatan' : 'Publikasikan Kegiatan'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Events List */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Agenda Event & Pelatihan ({state.events.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {state.events.map((evt) => {
            const thumb = evt.flyerDriveFileId
              ? resolveDriveAssetImageUrl(evt.flyerDriveFileId) || evt.flyerUrl
              : evt.flyerUrl;
            return (
              <div key={evt.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  {thumb ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={thumb}
                      alt={`Flyer ${evt.title}`}
                      className="h-12 w-10 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-50"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-slate-400">
                      <ImageIcon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{evt.title}</p>
                    <p className="text-xs text-slate-500">
                      {evt.type} · {formatDateID(evt.date)} · {evt.registeredUserIds.length} pendaftar akun
                      {thumb ? ' · Flyer terpasang' : ' · Belum ada flyer'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditEvent(evt)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-teal-50 hover:text-teal-700"
                    aria-label={`Edit ${evt.title}`}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Hapus Agenda Kegiatan?',
                        description: `Kegiatan "${evt.title}" akan dihapus dari kalender komunitas.`,
                        confirmLabel: 'Hapus',
                        danger: true,
                        onConfirm: () => deleteEvent(evt.id),
                      })
                    }
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    aria-label={`Hapus ${evt.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Moderasi Diskusi & Komentar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Moderasi Topik Diskusi ({state.discussions.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {state.discussions.map((d) => (
              <div key={d.id} className="flex items-start justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 line-clamp-1">{d.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {d.authorName} · {d.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: 'Hapus Topik Diskusi?',
                      description: 'Seluruh komentar pada topik ini juga akan ikut terhapus.',
                      confirmLabel: 'Hapus Topik',
                      danger: true,
                      onConfirm: () => deleteDiscussion(d.id),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Moderasi Komentar Terbaru ({state.comments.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {state.comments.map((c) => (
              <div key={c.id} className="flex items-start justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2">{c.body}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {c.authorName} ({c.authorPuskesmas})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: 'Hapus Komentar?',
                      description: 'Komentar ini akan dihapus dari forum diskusi.',
                      confirmLabel: 'Hapus',
                      danger: true,
                      onConfirm: () => deleteComment(c.id),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

// ============================================================
// F. MANAJEMEN DONASI, VERIFIKASI, LAPORAN & PENGATURAN QRIS
// ============================================================
export function AdminDonationsTab() {
  const {
    state,
    updateDonationStatus,
    deleteDonation,
    addDonationReport,
    deleteDonationReport,
    updateWebsiteSettings,
    requestConfirm,
  } = useAppStore();

  const [bankName, setBankName] = useState(state.settings.bankName);
  const [accountNumber, setAccountNumber] = useState(state.settings.accountNumber);
  const [accountHolder, setAccountHolder] = useState(state.settings.accountHolder);
  const [qrisImageUrl, setQrisImageUrl] = useState(state.settings.qrisImageUrl);

  const [repPeriod, setRepPeriod] = useState('Desember 2026');
  const [repTitle, setRepTitle] = useState('');
  const [repCategory, setRepCategory] = useState('Infrastruktur Website');
  const [repAmount, setRepAmount] = useState('');
  const [repDesc, setRepDesc] = useState('');

  const handleQrisUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setQrisImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePaymentSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateWebsiteSettings({
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      accountHolder: accountHolder.trim(),
      qrisImageUrl,
    });
  };

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    const amountUsed = Number(repAmount);
    if (!repTitle.trim() || !amountUsed) return;
    addDonationReport({
      period: repPeriod.trim(),
      title: repTitle.trim(),
      category: repCategory,
      amountUsed,
      description: repDesc.trim(),
      date: new Date().toISOString().slice(0, 10),
    });
    setRepTitle('');
    setRepAmount('');
    setRepDesc('');
  };

  return (
    <div className="space-y-6">
      {/* QRIS & Bank Settings */}
      <section className="rounded-2xl border border-teal-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-teal-600" />
          <h2 className="font-display text-base font-bold text-slate-900">
            Pengaturan QRIS & Rekening Donasi Resmi
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Perubahan di sini langsung tampil di halaman Donasi Pengembangan dan Beranda. Pastikan hanya mengunggah QRIS & rekening resmi yang sah.
        </p>

        <form onSubmit={handleSavePaymentSettings} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Nama Bank</label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Contoh: Bank Syariah Indonesia (BSI) / Bank Mandiri"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Nomor Rekening Resmi</label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Masukkan nomor rekening resmi"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Nama Pemilik Rekening</label>
            <input
              type="text"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="Atas nama pengelola resmi"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Upload Gambar QRIS Resmi</label>
            <div className="mt-1 flex items-center gap-2">
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/40 px-3.5 py-2 text-xs font-semibold text-teal-800">
                <Upload className="h-4 w-4 shrink-0" />
                <span className="truncate">{qrisImageUrl ? 'Gambar QRIS terpasang' : 'Unggah gambar QRIS...'}</span>
                <input type="file" accept="image/*" onChange={handleQrisUpload} className="hidden" />
              </label>
              {qrisImageUrl && (
                <button
                  type="button"
                  onClick={() => setQrisImageUrl('')}
                  className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Hapus QRIS
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Save className="h-4 w-4" />
              Simpan Pengaturan Donasi
            </button>
          </div>
        </form>
      </section>

      {/* Incoming Donations Verification Table */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Daftar Konfirmasi Donasi & Verifikasi ({state.donations.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {state.donations.map((don) => (
            <div key={don.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{don.donorName}</span>
                  <span className="font-mono text-xs font-bold text-teal-800 tabular-nums">
                    {formatCurrencyIDR(don.amount)}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      don.status === 'verified'
                        ? 'bg-emerald-50 text-emerald-800'
                        : don.status === 'rejected'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {don.status === 'verified'
                      ? 'Terverifikasi'
                      : don.status === 'rejected'
                        ? 'Ditolak'
                        : 'Menunggu Verifikasi'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Tanggal: {formatDateID(don.donationDate)}
                  {don.proofFileName ? ` · Lampiran: ${don.proofFileName}` : ''}
                </p>
                {don.message && <p className="mt-1 text-xs text-slate-600">&ldquo;{don.message}&rdquo;</p>}
              </div>

              <div className="flex items-center gap-1.5">
                {don.status !== 'verified' && (
                  <button
                    type="button"
                    onClick={() => updateDonationStatus(don.id, 'verified')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verifikasi
                  </button>
                )}
                {don.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => updateDonationStatus(don.id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Tolak
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: 'Hapus Catatan Donasi?',
                      description: `Catatan donasi dari ${don.donorName} akan dihapus.`,
                      confirmLabel: 'Hapus',
                      danger: true,
                      onConfirm: () => deleteDonation(don.id),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Usage Transparency Report */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="font-display text-sm font-bold text-slate-900">
          Tambah Laporan Transparansi Penggunaan Donasi
        </h3>
        <form onSubmit={handleAddReport} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            value={repPeriod}
            onChange={(e) => setRepPeriod(e.target.value)}
            placeholder="Periode (misal: Januari 2027)"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            required
          />
          <input
            type="number"
            value={repAmount}
            onChange={(e) => setRepAmount(e.target.value)}
            placeholder="Nominal Terpakai (Rp)"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm tabular-nums"
            required
          />
          <input
            type="text"
            value={repTitle}
            onChange={(e) => setRepTitle(e.target.value)}
            placeholder="Judul Alokasi Penggunaan"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm md:col-span-2"
            required
          />
          <input
            type="text"
            value={repDesc}
            onChange={(e) => setRepDesc(e.target.value)}
            placeholder="Keterangan singkat penggunaan dana"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm md:col-span-2"
          />
          <div className="md:col-span-2 flex justify-between items-center">
            <select
              value={repCategory}
              onChange={(e) => setRepCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="Infrastruktur Website">Infrastruktur Website</option>
              <option value="Media Edukasi">Media Edukasi</option>
              <option value="Kegiatan Komunitas">Kegiatan Komunitas</option>
              <option value="Pengembangan Dokumen">Pengembangan Dokumen</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Publikasikan Laporan
            </button>
          </div>
        </form>

        <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100 pt-3">
          {state.donationReports.map((r) => (
            <div key={r.id} className="flex items-center justify-between py-2.5 text-xs">
              <div>
                <span className="font-bold text-slate-900">{r.title}</span>
                <span className="ml-2 text-slate-500">({r.period})</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-slate-800 tabular-nums">
                  {formatCurrencyIDR(r.amountUsed)}
                </span>
                <button
                  type="button"
                  onClick={() => deleteDonationReport(r.id)}
                  className="text-rose-600 hover:underline"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ============================================================
// G. MANAJEMEN PENGGUNA & PENGATURAN WEBSITE
// ============================================================
function generateStrongPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*';
  const all = upper + lower + digits + symbols;

  const getRandomIndex = (max: number) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  };

  const chars = [
    upper[getRandomIndex(upper.length)],
    lower[getRandomIndex(lower.length)],
    digits[getRandomIndex(digits.length)],
    symbols[getRandomIndex(symbols.length)],
  ];
  for (let i = chars.length; i < length; i += 1) {
    chars.push(all[getRandomIndex(all.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = getRandomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function AdminUsersSettingsTab() {
  const {
    state,
    currentUser,
    addUserByAdmin,
    updateUserByAdmin,
    deleteUserByAdmin,
    resetUserPasswordByAdmin,
    refreshFromSupabase,
    updateWebsiteSettings,
    requestConfirm,
  } = useAppStore();

  const [adminApiConfigured, setAdminApiConfigured] = useState<boolean | null>(null);
  const [checkingApi, setCheckingApi] = useState(true);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [role, setRole] = useState<UserProfile['role']>('anggota');
  const [puskesmas, setPuskesmas] = useState('');
  const [regency, setRegency] = useState('');
  const [province, setProvince] = useState('DKI Jakarta');
  const [addingUser, setAddingUser] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState<string | null>(null);

  // Reset password modal state
  const [resetTarget, setResetTarget] = useState<UserProfile | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const [contactEmail, setContactEmail] = useState(state.settings.contactEmail);
  const [tagline, setTagline] = useState(state.settings.tagline);

  useEffect(() => {
    let active = true;
    fetchAdminUsersApiStatus()
      .then((res) => {
        if (!active) return;
        setAdminApiConfigured(res.adminApiConfigured);
        if (res.adminApiConfigured && res.ok) {
          void refreshFromSupabase();
        }
      })
      .catch(() => {
        if (!active) return;
        setAdminApiConfigured(false);
      })
      .finally(() => {
        if (!active) return;
        setCheckingApi(false);
      });
    return () => {
      active = false;
    };
  }, [refreshFromSupabase]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddSuccess(null);

    if (!name.trim() || !email.trim()) {
      setAddError('Nama lengkap dan email wajib diisi.');
      return;
    }
    if (password.length < 6 || password.length > 128) {
      setAddError('Password wajib diisi minimal 6 karakter (maks. 128 karakter).');
      return;
    }

    setAddingUser(true);
    try {
      const result = await addUserByAdmin({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        puskesmas: puskesmas.trim() || 'Puskesmas Indonesia',
        regency: regency.trim() || 'Indonesia',
        province: province.trim() || 'DKI Jakarta',
        active: true,
      });

      if (result.ok) {
        setAddSuccess(
          `Akun ${email.trim().toLowerCase()} berhasil dibuat dan tersimpan ke Supabase Authentication serta tabel public.users.`
        );
        setName('');
        setEmail('');
        setPassword('');
        setShowAddPassword(false);
        setPuskesmas('');
        setRegency('');
      } else {
        setAddError(result.error || 'Gagal menambahkan pengguna ke Supabase.');
      }
    } finally {
      setAddingUser(false);
    }
  };

  const openResetModal = (usr: UserProfile) => {
    setResetTarget(usr);
    setNewPassword('');
    setConfirmPassword('');
    setShowResetPassword(false);
    setResetError(null);
  };

  const closeResetModal = () => {
    if (resettingPassword) return;
    setResetTarget(null);
    setNewPassword('');
    setConfirmPassword('');
    setResetError(null);
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetError(null);

    if (newPassword.length < 6 || newPassword.length > 128) {
      setResetError('Password baru minimal 6 karakter (maks. 128 karakter).');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Konfirmasi password baru tidak sama.');
      return;
    }

    setResettingPassword(true);
    try {
      const res = await resetUserPasswordByAdmin(resetTarget.id, newPassword);
      if (res.ok) {
        setResetTarget(null);
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setResetError(res.error || 'Gagal mereset password pengguna.');
      }
    } finally {
      setResettingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin API Readiness Notice */}
      {!checkingApi && adminApiConfigured === false && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="space-y-1">
              <p className="font-bold">
                Konfigurasi Server Diperlukan untuk Membuat & Mereset Password
              </p>
              <p className="leading-relaxed text-amber-800">
                Tambahkan secret{' '}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono font-semibold text-amber-950">
                  SUPABASE_SERVICE_ROLE_KEY
                </code>{' '}
                (ambil <em>Secret key</em> <code className="font-mono">sb_secret_...</code> atau
                legacy <code className="font-mono">service_role</code> dari Supabase Dashboard →
                Project Settings → API Keys) ke panel <strong>Secrets</strong> proyek ini. Jangan
                gunakan awalan <code className="font-mono">NEXT_PUBLIC_</code> agar kunci tetap
                aman di sisi server.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Add User */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-teal-600" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Tambah Profil Pengguna
            </h2>
          </div>
          {!checkingApi && adminApiConfigured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Supabase Auth Admin Aktif
            </span>
          )}
        </div>
        <p className="mt-2 text-xs text-slate-500 leading-relaxed">
          Admin dapat langsung menetapkan password saat menambahkan akun baru. Data otomatis
          tersimpan di <strong>Supabase Authentication</strong> dan tabel{' '}
          <code className="font-mono">public.users</code> sehingga pengguna bisa langsung login.
        </p>

        <form onSubmit={handleAddUser} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Nama Lengkap & Gelar
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Siti Rahmawati, S.Gz"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600">Email Login</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@puskesmas.go.id"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600">Hak Akses</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserProfile['role'])}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="anggota">Anggota Komunitas</option>
              <option value="editor">Editor / Kontributor</option>
              <option value="administrator">Super Admin (Administrator)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600">
              Password Awal (min. 6 karakter)
            </label>
            <div className="mt-1 flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type={showAddPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tetapkan password login pengguna"
                  minLength={6}
                  maxLength={128}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 pr-10 text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowAddPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showAddPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showAddPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPassword(generateStrongPassword(12));
                  setShowAddPassword(true);
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Buat Acak
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600">Provinsi</label>
            <input
              type="text"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Provinsi"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600">Nama Puskesmas</label>
            <input
              type="text"
              value={puskesmas}
              onChange={(e) => setPuskesmas(e.target.value)}
              placeholder="Contoh: Puskesmas Kebayoran Baru"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold text-slate-600">
                Kabupaten / Kota
              </label>
              <input
                type="text"
                value={regency}
                onChange={(e) => setRegency(e.target.value)}
                placeholder="Indonesia"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={addingUser}
              className="inline-flex items-center justify-center rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
            >
              {addingUser ? 'Menyimpan...' : 'Tambah'}
            </button>
          </div>
        </form>

        {addError && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {addError}
          </div>
        )}
        {addSuccess && (
          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            {addSuccess}
          </div>
        )}
      </section>

      {/* Users Table */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Manajemen Akun & Hak Akses ({state.users.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500">
                <th className="px-5 py-3 font-semibold">Pengguna</th>
                <th className="px-4 py-3 font-semibold">Puskesmas / Wilayah</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.users.map((usr) => {
                const isSelf = usr.id === currentUser?.id;
                return (
                  <tr key={usr.id}>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-semibold text-slate-900">{usr.name}</p>
                        {isSelf && (
                          <span className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-700">
                            Akun Anda
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{usr.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {usr.puskesmas} · {usr.province}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={usr.role}
                        disabled={isSelf}
                        title={
                          isSelf
                            ? 'Tidak dapat menurunkan role akun Super Admin Anda sendiri'
                            : 'Ubah role pengguna'
                        }
                        onChange={(e) => {
                          void updateUserByAdmin(usr.id, {
                            role: e.target.value as UserProfile['role'],
                          });
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
                      >
                        <option value="administrator">Super Admin</option>
                        <option value="editor">Editor</option>
                        <option value="anggota">Anggota</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isSelf}
                        title={
                          isSelf
                            ? 'Tidak dapat menonaktifkan akun Anda sendiri'
                            : 'Ubah status aktif akun'
                        }
                        onClick={() => {
                          void updateUserByAdmin(usr.id, { active: !usr.active });
                        }}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-70 ${
                          usr.active ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {usr.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openResetModal(usr)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
                          title="Reset Password Pengguna"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Reset Password</span>
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          title={
                            isSelf
                              ? 'Tidak dapat menghapus akun Super Admin yang sedang digunakan'
                              : 'Hapus Akun Pengguna'
                          }
                          onClick={() =>
                            requestConfirm({
                              title: 'Hapus Akun Pengguna?',
                              description: `Akun ${usr.name} (${usr.email}) akan dihapus dari Supabase Authentication dan public.users.`,
                              confirmLabel: 'Hapus',
                              danger: true,
                              onConfirm: () => {
                                void deleteUserByAdmin(usr.id);
                              },
                            })
                          }
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reset Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-password-modal-title"
          onClick={closeResetModal}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="reset-password-modal-title"
                    className="font-display text-sm font-bold text-slate-900"
                  >
                    Reset Password Pengguna
                  </h3>
                  <p className="text-xs text-slate-500">
                    {resetTarget.name} · {resetTarget.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeResetModal}
                disabled={resettingPassword}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Tutup modal reset password"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmResetPassword} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Password Baru (min. 6 karakter)
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showResetPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Masukkan password baru"
                      minLength={6}
                      maxLength={128}
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 pr-10 text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={showResetPassword ? 'Sembunyikan password' : 'Lihat password'}
                    >
                      {showResetPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const generated = generateStrongPassword(12);
                      setNewPassword(generated);
                      setConfirmPassword(generated);
                      setShowResetPassword(true);
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Acak
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Konfirmasi Password Baru
                </label>
                <input
                  type={showResetPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  minLength={6}
                  maxLength={128}
                  autoComplete="new-password"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  required
                />
              </div>

              {resetError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {resetError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeResetModal}
                  disabled={resettingPassword}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={resettingPassword}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {resettingPassword ? 'Menyimpan...' : 'Simpan Password Baru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* General Site Settings */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="font-display text-sm font-bold text-slate-900">
          Pengaturan Umum Website
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Email Kontak Redaksi</label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Tagline Portal</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => updateWebsiteSettings({ contactEmail, tagline })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
          >
            <Save className="h-3.5 w-3.5" />
            Simpan Pengaturan Umum
          </button>
        </div>
      </section>
    </div>
  );
}
