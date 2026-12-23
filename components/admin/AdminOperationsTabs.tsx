'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { EventType, UserProfile } from '@/lib/types';
import { formatCurrencyIDR, formatDateID } from '@/lib/download-helper';

// ============================================================
// E. MANAJEMEN KOMUNITAS (DISKUSI, KOMENTAR, EVENT)
// ============================================================
export function AdminCommunityTab() {
  const { state, deleteDiscussion, deleteComment, addEvent, deleteEvent, requestConfirm } =
    useAppStore();

  const [evtTitle, setEvtTitle] = useState('');
  const [evtType, setEvtType] = useState<EventType>('Webinar');
  const [evtDate, setEvtDate] = useState('2027-02-05');
  const [evtTime, setEvtTime] = useState('09.00 – 11.30 WIB');
  const [evtSpeaker, setEvtSpeaker] = useState('');
  const [evtPlatform, setEvtPlatform] = useState('Zoom Meeting');
  const [evtQuota, setEvtQuota] = useState('200');
  const [evtDesc, setEvtDesc] = useState('');

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim() || !evtSpeaker.trim()) return;
    addEvent({
      title: evtTitle.trim(),
      type: evtType,
      date: evtDate,
      time: evtTime,
      speaker: evtSpeaker.trim(),
      platform: evtPlatform.trim(),
      quota: Math.max(10, Number(evtQuota) || 100),
      description: evtDesc.trim() || 'Kegiatan pengembangan kapasitas Tenaga Pelaksana Gizi.',
      status: 'upcoming',
    });
    setEvtTitle('');
    setEvtSpeaker('');
    setEvtDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Add Event */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-bold text-slate-900">
          Tambah Event, Webinar & Pelatihan Komunitas
        </h2>
        <form onSubmit={handleAddEvent} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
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
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">Deskripsi Singkat</label>
            <textarea
              rows={2}
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Publikasikan Kegiatan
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
          {state.events.map((evt) => (
            <div key={evt.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900">{evt.title}</p>
                <p className="text-xs text-slate-500">
                  {evt.type} · {formatDateID(evt.date)} · {evt.registeredUserIds.length} pendaftar akun
                </p>
              </div>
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
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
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
export function AdminUsersSettingsTab() {
  const {
    state,
    addUserByAdmin,
    updateUserByAdmin,
    deleteUserByAdmin,
    updateWebsiteSettings,
    resetDemoData,
    requestConfirm,
  } = useAppStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserProfile['role']>('anggota');
  const [puskesmas, setPuskesmas] = useState('');
  const [province, setProvince] = useState('DKI Jakarta');

  const [contactEmail, setContactEmail] = useState(state.settings.contactEmail);
  const [tagline, setTagline] = useState(state.settings.tagline);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addUserByAdmin({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      puskesmas: puskesmas.trim() || 'Puskesmas Indonesia',
      regency: 'Indonesia',
      province,
      active: true,
    });
    setName('');
    setEmail('');
    setPuskesmas('');
  };

  return (
    <div className="space-y-6">
      {/* Add User */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-teal-600" />
          <h2 className="font-display text-base font-bold text-slate-900">
            Tambah Pengguna Baru
          </h2>
        </div>
        <form onSubmit={handleAddUser} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Lengkap & Gelar"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            required
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            required
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserProfile['role'])}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="anggota">Anggota Komunitas</option>
            <option value="editor">Editor / Kontributor</option>
            <option value="administrator">Administrator</option>
          </select>
          <input
            type="text"
            value={puskesmas}
            onChange={(e) => setPuskesmas(e.target.value)}
            placeholder="Nama Puskesmas"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm md:col-span-2"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Provinsi"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 whitespace-nowrap"
            >
              Tambah
            </button>
          </div>
        </form>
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
              {state.users.map((usr) => (
                <tr key={usr.id}>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-900">{usr.name}</p>
                    <p className="text-xs text-slate-500">{usr.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {usr.puskesmas} · {usr.province}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={usr.role}
                      onChange={(e) =>
                        updateUserByAdmin(usr.id, { role: e.target.value as UserProfile['role'] })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                    >
                      <option value="administrator">Administrator</option>
                      <option value="editor">Editor</option>
                      <option value="anggota">Anggota</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => updateUserByAdmin(usr.id, { active: !usr.active })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        usr.active ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {usr.active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Hapus Akun Pengguna?',
                          description: `Akun ${usr.name} (${usr.email}) akan dihapus.`,
                          confirmLabel: 'Hapus',
                          danger: true,
                          onConfirm: () => deleteUserByAdmin(usr.id),
                        })
                      }
                      className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* General Site Settings & Reset Demo */}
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
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() =>
              requestConfirm({
                title: 'Reset Data Demonstrasi?',
                description:
                  'Semua perubahan lokal yang dibuat selama sesi pengujian akan dikembalikan ke data awal.',
                confirmLabel: 'Reset Data',
                danger: true,
                onConfirm: resetDemoData,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Data Demonstrasi
          </button>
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
