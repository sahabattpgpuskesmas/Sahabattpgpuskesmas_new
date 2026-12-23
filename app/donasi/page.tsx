'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Copy,
  FileBarChart,
  Heart,
  Landmark,
  QrCode,
  Settings,
  Upload,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { DONATION_POSTER_PATH, OFFICIAL_BANK_INFO } from '@/lib/brand';
import { formatCurrencyIDR, formatDateID } from '@/lib/download-helper';

const DONATION_PURPOSES = [
  'Pengembangan dan pemeliharaan website serta keamanan data.',
  'Penambahan dan pembaruan dokumen gizi Puskesmas secara gratis.',
  'Pembuatan media edukasi (poster, leaflet, infografis, video) berkualitas.',
  'Penyelenggaraan kegiatan komunitas Sahabat TPG.',
  'Webinar, pelatihan, dan peningkatan kapasitas Tenaga Pelaksana Gizi.',
  'Penguatan jejaring kolaborasi TPG Puskesmas seluruh Indonesia.',
];

export default function DonasiPage() {
  const { state, isAdmin, submitDonationConfirmation, notify } = useAppStore();

  const [donorName, setDonorName] = useState('');
  const [amount, setAmount] = useState('');
  const [donationDate, setDonationDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [message, setMessage] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [proofDataUrl, setProofDataUrl] = useState('');
  const [formError, setFormError] = useState('');

  const verifiedDonations = useMemo(
    () => state.donations.filter((d) => d.status === 'verified'),
    [state.donations]
  );

  const totalVerifiedAmount = useMemo(
    () => verifiedDonations.reduce((sum, d) => sum + d.amount, 0),
    [verifiedDonations]
  );

  const totalUsedAmount = useMemo(
    () => state.donationReports.reduce((sum, r) => sum + r.amountUsed, 0),
    [state.donationReports]
  );

  const posterSrc = state.settings.qrisImageUrl?.trim() || DONATION_POSTER_PATH;
  const bankName = state.settings.bankName?.trim() || OFFICIAL_BANK_INFO.bankName;
  const accountNumber =
    state.settings.accountNumber?.trim() || OFFICIAL_BANK_INFO.accountNumber;
  const accountHolder =
    state.settings.accountHolder?.trim() || OFFICIAL_BANK_INFO.accountHolder;

  const hasOfficialAccount = Boolean(bankName && accountNumber);
  const hasOfficialQris = Boolean(posterSrc);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      notify({
        type: 'success',
        title: 'Nomor rekening berhasil disalin!',
        description: `${bankName} — ${accountNumber}`,
      });
    } catch {
      notify({ type: 'info', title: `Nomor Rekening: ${accountNumber}` });
    }
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setFormError('Ukuran file bukti transfer maksimal 3 MB.');
      return;
    }
    setFormError('');
    setProofFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProofDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const numericAmount = Number(amount.replace(/[^0-9]/g, ''));
    if (!donorName.trim()) {
      setFormError('Mohon masukkan nama donatur atau inisial Anda.');
      return;
    }
    if (!numericAmount || numericAmount < 1000) {
      setFormError('Mohon masukkan nominal donasi yang valid.');
      return;
    }
    submitDonationConfirmation({
      donorName,
      amount: numericAmount,
      donationDate,
      message,
      proofFileName: proofFileName || undefined,
      proofDataUrl: proofDataUrl || undefined,
    });
    setDonorName('');
    setAmount('');
    setMessage('');
    setProofFileName('');
    setProofDataUrl('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Donasi Pengembangan</span>
      </nav>

      {/* Hero Banner */}
      <section className="rounded-3xl border border-rose-200/70 bg-gradient-to-r from-[#FCEEF3] via-[#FFF8FA] to-[#E6F7F3] p-6 sm:p-9">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0E3B49]">
              Donasi Pengembangan Sahabat Tenaga Pelaksana Gizi
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
              Dukung keberlanjutan website dan komunitas Sahabat Tenaga Pelaksana Gizi secara sukarela.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                href="/admin?tab=donations"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Settings className="h-4 w-4" />
                Atur QRIS & Rekening Resmi
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Main 2-Column Section: Payment Info + Purposes & Confirmation Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: QRIS & Official Bank Account */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Kanal Donasi Resmi (QRIS & Rekening)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Informasi pembayaran dikelola langsung oleh Administrator terverifikasi.
            </p>

            {/* QRIS Area */}
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-teal-200/80 bg-[#F4FBF9] p-6 text-center">
              {hasOfficialQris ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={posterSrc}
                    alt="QRIS & BANK BRI Donasi Resmi Sahabat Tenaga Pelaksana Gizi Puskesmas"
                    className="max-h-96 w-auto rounded-xl bg-white p-1.5 shadow-xs"
                  />
                  <p className="mt-3 text-xs font-semibold text-teal-900">
                    Scan QRIS / Transfer Rekening Resmi untuk Donasi Sukarela
                  </p>
                </>
              ) : (
                <>
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-xs ring-1 ring-teal-200">
                    <QrCode className="h-9 w-9" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-slate-800">
                    QRIS Resmi Belum Diunggah Administrator
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-600">
                    Demi keamanan dan keaslian transaksi, sistem tidak menampilkan QRIS tiruan. Administrator dapat mengunggah gambar QRIS resmi melalui Dashboard Admin.
                  </p>
                  <Link
                    href="/admin?tab=donations"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Konfigurasi QRIS di Dashboard Admin
                  </Link>
                </>
              )}
            </div>

            {/* Bank Account Info */}
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                <Landmark className="h-4 w-4 text-teal-600" aria-hidden="true" />
                <span>Transfer Rekening Bank</span>
              </div>

              {hasOfficialAccount ? (
                <div className="mt-3 space-y-2">
                  <p className="text-sm font-bold text-slate-900">{bankName}</p>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                    <span className="font-mono text-base font-bold tracking-wider text-teal-900 tabular-nums">
                      {accountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-600 hover:text-white transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin Nomor Rekening</span>
                    </button>
                  </div>
                  {accountHolder && (
                    <p className="text-xs text-slate-600">
                      Atas nama: <strong className="text-slate-800">{accountHolder}</strong>
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-2.5 space-y-2">
                  <p className="text-xs leading-relaxed text-slate-600">
                    Nomor rekening donasi resmi belum diatur oleh Administrator. Sistem tidak menampilkan nomor rekening palsu.
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin Nomor Rekening</span>
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 rounded-2xl bg-rose-50/80 p-4 text-xs leading-relaxed text-rose-900">
              {state.settings.donationNote}
            </div>
          </section>
        </div>

        {/* Right: Purposes & Confirmation Form */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Donasi Anda Akan Digunakan Untuk
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DONATION_PURPOSES.map((purpose, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl bg-teal-50/50 p-3 text-xs sm:text-sm text-slate-700 leading-relaxed"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                  <span>{purpose}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Donation Confirmation Form */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Formulir Konfirmasi Donasi
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Kirim konfirmasi agar dukungan Anda tercatat pada laporan transparansi Sahabat TPG.
            </p>

            {formError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Nama Donatur (boleh inisial / Hamba Allah)
                  </label>
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Contoh: Sahabat TPG Kab. Bandung"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Nominal Donasi (Rp)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Contoh: 50000"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums focus:border-teal-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Tanggal Donasi</label>
                  <input
                    type="date"
                    value={donationDate}
                    onChange={(e) => setDonationDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Upload Bukti Transfer (Gambar/PDF, maks. 3 MB)
                  </label>
                  <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/40 px-3.5 py-2.5 text-xs font-semibold text-teal-800 hover:bg-teal-50">
                    <Upload className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {proofFileName || 'Pilih file bukti transfer...'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleProofUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Pesan Dukungan / Doa (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tulis harapan atau dukungan untuk pengembangan Sahabat Tenaga Pelaksana Gizi..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                <Heart className="h-4 w-4" />
                <span>Kirim Konfirmasi Donasi</span>
              </button>
            </form>
          </section>
        </div>
      </div>

      {/* Transparency Report & Thank You Wall */}
      <section id="transparansi" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Laporan Penggunaan Donasi */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FileBarChart className="h-5 w-5 text-teal-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Transparansi & Laporan Penggunaan Donasi
              </h2>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-teal-50/70 p-4">
              <p className="text-xs text-slate-600">Total Donasi Terverifikasi</p>
              <p className="mt-1 font-display text-lg font-extrabold text-teal-800 tabular-nums">
                {formatCurrencyIDR(totalVerifiedAmount)}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50/70 p-4">
              <p className="text-xs text-slate-600">Total Alokasi Terpakai</p>
              <p className="mt-1 font-display text-lg font-extrabold text-amber-800 tabular-nums">
                {formatCurrencyIDR(totalUsedAmount)}
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50/70 p-4">
              <p className="text-xs text-slate-600">Saldo Pengembangan</p>
              <p className="mt-1 font-display text-lg font-extrabold text-emerald-800 tabular-nums">
                {formatCurrencyIDR(Math.max(0, totalVerifiedAmount - totalUsedAmount))}
              </p>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Periode</th>
                  <th className="py-2.5 pr-3 font-semibold">Alokasi Penggunaan</th>
                  <th className="py-2.5 text-right font-semibold">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.donationReports.map((rep) => (
                  <tr key={rep.id}>
                    <td className="py-3 pr-3 text-xs font-medium text-slate-500 whitespace-nowrap">
                      {rep.period}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-900">{rep.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{rep.description}</p>
                    </td>
                    <td className="py-3 text-right font-mono font-bold text-slate-800 tabular-nums whitespace-nowrap">
                      {formatCurrencyIDR(rep.amountUsed)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Ucapan Terima Kasih */}
        <div className="rounded-3xl border border-rose-200/70 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-rose-500" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Ucapan Terima Kasih
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Apresiasi tulus untuk seluruh Sahabat TPG dan donatur yang telah berpartisipasi.
          </p>

          <div className="mt-4 space-y-3">
            {verifiedDonations.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                Belum ada donasi terverifikasi yang ditampilkan.
              </p>
            ) : (
              verifiedDonations.map((don) => (
                <div key={don.id} className="rounded-2xl bg-rose-50/50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-slate-900">
                      {don.donorName}
                    </span>
                    <span className="font-mono text-xs font-bold text-teal-800 tabular-nums">
                      {formatCurrencyIDR(don.amount)}
                    </span>
                  </div>
                  {don.message && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      &ldquo;{don.message}&rdquo;
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-slate-400">{formatDateID(don.donationDate)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
