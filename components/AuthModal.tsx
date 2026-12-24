'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { useAppStore } from './AppStoreProvider';
import { BrandLogo } from './BrandLogo';

const PROVINCES = [
  'DKI Jakarta',
  'Jawa Barat',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur',
  'Banten',
  'Sumatera Utara',
  'Sumatera Barat',
  'Sulawesi Selatan',
  'Kalimantan Timur',
  'Nusa Tenggara Timur',
  'Bali',
  'Papua',
];

export function AuthModal() {
  const { authModalOpen, authModalTab } = useAppStore();
  if (!authModalOpen) return null;
  return <AuthModalInner key={authModalTab} initialTab={authModalTab} />;
}

function AuthModalInner({ initialTab }: { initialTab: 'login' | 'register' }) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    closeAuthModal,
    loginWithEmail,
    registerUser,
    supabaseStatus,
  } = useAppStore();

  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [puskesmas, setPuskesmas] = useState('');
  const [regency, setRegency] = useState('');
  const [province, setProvince] = useState('DKI Jakarta');
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    if (!email.trim() || !password.trim()) {
      setError('Mohon isi email dan kata sandi Anda.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await loginWithEmail(email, password);
      if (!result.ok) {
        setError(result.error || 'Gagal masuk. Periksa email dan kata sandi Anda.');
        return;
      }
      if (result.role === 'administrator' || result.role === 'editor') {
        router.push('/admin');
      } else if (result.role === 'anggota' && !pathname.startsWith('/komunitas')) {
        router.push('/admin');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    if (!name.trim() || !email.trim() || !puskesmas.trim() || !regency.trim() || password.length < 6) {
      setError('Lengkapi seluruh kolom dan pastikan kata sandi minimal 6 karakter.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await registerUser({
        name,
        email,
        password,
        puskesmas,
        regency,
        province,
      });
      if (!result.ok) {
        setError(result.error || 'Pendaftaran gagal.');
        return;
      }
      if (result.needsEmailConfirmation) {
        setInfoMessage(
          'Pendaftaran berhasil! Silakan periksa kotak masuk email Anda untuk konfirmasi akun sebelum masuk.'
        );
        setPassword('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Autentikasi Sahabat Tenaga Pelaksana Gizi"
      onClick={closeAuthModal}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <BrandLogo />
          <button
            type="button"
            onClick={closeAuthModal}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Tutup jendela masuk"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Segmented Tab Switcher */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                tab === 'login' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                tab === 'register' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daftar Anggota
            </button>
          </div>

          {!supabaseStatus.configured && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <p className="font-semibold">
                {supabaseStatus.secretKeyWarning
                  ? 'Gunakan Publishable / Anon Key (Bukan Secret Key)'
                  : 'Koneksi Supabase Belum Terkonfigurasi'}
              </p>
              <p className="mt-0.5 text-amber-800 leading-relaxed">
                {supabaseStatus.secretKeyWarning ? (
                  <>
                    Demi keamanan database, kunci berawalan{' '}
                    <code className="font-mono">sb_secret_</code> ditolak di browser. Ganti nilai{' '}
                    <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> dengan{' '}
                    <strong>Publishable key</strong> (<code className="font-mono">sb_publishable_...</code>) atau{' '}
                    <strong>anon public key</strong> (<code className="font-mono">eyJ...</code>) dari{' '}
                    <strong>Supabase → Project Settings → API Keys</strong>.
                  </>
                ) : (
                  <>
                    Pasang <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> dan{' '}
                    <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> pada panel{' '}
                    <strong>Secrets</strong> proyek (gunakan <strong>Publishable / anon public key</strong>, bukan{' '}
                    <code className="font-mono">sb_secret_</code>), lalu muat ulang halaman.
                  </>
                )}
              </p>
            </div>
          )}

          {infoMessage && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              {infoMessage}
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Email Terdaftar</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@puskesmas.id"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Kata Sandi</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting || !supabaseStatus.configured}
                className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Memverifikasi...' : 'Masuk ke Dashboard Super Admin'}
              </button>
              <p className="text-center text-[11px] leading-relaxed text-slate-500">
                Terhubung langsung ke Supabase Authentication. Akun pertama otomatis ditetapkan sebagai{' '}
                <strong className="text-slate-700">Super Admin</strong> (
                <code className="font-mono text-slate-700">role = administrator</code> pada{' '}
                <code className="font-mono text-slate-700">public.users</code>) jika skema terbaru telah dijalankan.
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Rina Sari, S.Gz"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rina@puskesmas.id"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Kata Sandi</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 karakter"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Nama Puskesmas / Instansi</label>
                <input
                  type="text"
                  value={puskesmas}
                  onChange={(e) => setPuskesmas(e.target.value)}
                  placeholder="Contoh: Puskesmas Kecamatan Gambir"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Kabupaten / Kota</label>
                  <input
                    type="text"
                    value={regency}
                    onChange={(e) => setRegency(e.target.value)}
                    placeholder="Contoh: Jakarta Pusat"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Provinsi</label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  >
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting || !supabaseStatus.configured}
                className="mt-1 w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Mendaftarkan Akun...' : 'Daftar & Gabung Komunitas TPG'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
