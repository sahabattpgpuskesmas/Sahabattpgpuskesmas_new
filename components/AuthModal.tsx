'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, UserCheck, UserPlus, X } from 'lucide-react';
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
  const {
    state,
    closeAuthModal,
    loginWithEmail,
    loginAsDemoRole,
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

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Mohon isi email dan kata sandi Anda.');
      return;
    }
    const result = loginWithEmail(email);
    if (!result.ok && result.error) {
      setError(result.error);
      return;
    }
    const matched = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (matched && (matched.role === 'administrator' || matched.role === 'editor')) {
      router.push('/admin');
    }
  };

  const handleDemoLogin = (role: 'administrator' | 'editor' | 'anggota') => {
    loginAsDemoRole(role);
    if (role === 'administrator' || role === 'editor') {
      router.push('/admin');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !puskesmas.trim() || !regency.trim() || password.length < 6) {
      setError('Lengkapi seluruh kolom dan pastikan kata sandi minimal 6 karakter.');
      return;
    }
    const result = registerUser({
      name,
      email,
      puskesmas,
      regency,
      province,
    });
    if (!result.ok && result.error) {
      setError(result.error);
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
            <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs text-teal-900">
              <p className="font-semibold">Mode Demonstrasi Lokal Aktif</p>
              <p className="mt-0.5 text-teal-800 leading-relaxed">
                Kredensial Supabase belum dikonfigurasi pada environment. Semua pendaftaran, login, dan perubahan data tetap tersimpan secara lokal di browser untuk pengujian penuh.
              </p>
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
                className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                Masuk Sekarang
              </button>

              {/* Quick Demo Role Switcher */}
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500">
                  Akses Cepat Akun Demonstrasi (Uji Hak Akses Role):
                </p>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('administrator')}
                    className="flex flex-col items-start rounded-xl border border-teal-200 bg-teal-50/60 p-2.5 text-left hover:bg-teal-100/70 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                      <Shield className="h-3.5 w-3.5 text-teal-700" />
                      Administrator
                    </span>
                    <span className="mt-0.5 text-[11px] text-teal-700">Akses penuh CMS</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('editor')}
                    className="flex flex-col items-start rounded-xl border border-violet-200 bg-violet-50/60 p-2.5 text-left hover:bg-violet-100/70 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-violet-900">
                      <UserCheck className="h-3.5 w-3.5 text-violet-700" />
                      Editor
                    </span>
                    <span className="mt-0.5 text-[11px] text-violet-700">Kelola konten gizi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('anggota')}
                    className="flex flex-col items-start rounded-xl border border-amber-200 bg-amber-50/60 p-2.5 text-left hover:bg-amber-100/70 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <UserPlus className="h-3.5 w-3.5 text-amber-700" />
                      Anggota TPG
                    </span>
                    <span className="mt-0.5 text-[11px] text-amber-800">Forum & webinar</span>
                  </button>
                </div>
              </div>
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
                className="mt-1 w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                Daftar & Gabung Komunitas TPG
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
