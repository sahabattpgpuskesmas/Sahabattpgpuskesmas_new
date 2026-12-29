'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Copy,
  Database,
  Download,
  Eye,
  FileText,
  Heart,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  MessageSquare,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Users,
  Wrench,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import {
  AdminArticlesTab,
  AdminDocumentsTab,
  AdminMediaTab,
  AdminProductsTab,
} from '@/components/admin/AdminContentTabs';
import {
  AdminCommunityTab,
  AdminDonationsTab,
  AdminUsersSettingsTab,
} from '@/components/admin/AdminOperationsTabs';
import {
  AdminAppManagementTab,
  AdminMasterDataTab,
} from '@/components/admin/AdminSystemTabs';
import { AdminToolkitTab } from '@/components/admin/AdminToolkitTab';
import { formatCurrencyIDR } from '@/lib/download-helper';

type AdminTab =
  | 'overview'
  | 'documents'
  | 'articles'
  | 'media'
  | 'toolkit'
  | 'products'
  | 'community'
  | 'donations'
  | 'master'
  | 'app'
  | 'users';

function AdminDashboardContent() {
  const {
    state,
    currentUser,
    isAdmin,
    isEditorOrAdmin,
    supabaseStatus,
    openAuthModal,
    logout,
    refreshCurrentUserProfile,
    notify,
  } = useAppStore();
  const [checkingRole, setCheckingRole] = useState(false);

  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get('tab') as AdminTab | null;
  const validInitialTab: AdminTab =
    initialTabParam &&
    [
      'overview',
      'documents',
      'articles',
      'media',
      'toolkit',
      'products',
      'community',
      'donations',
      'master',
      'app',
      'users',
    ].includes(initialTabParam)
      ? initialTabParam
      : 'overview';
  const [activeTab, setActiveTab] = useState<AdminTab>(validInitialTab);

  const metrics = useMemo(() => {
    const totalDownloads =
      state.documents.reduce((sum, d) => sum + d.downloadCount, 0) +
      state.educationalMedia.reduce((sum, m) => sum + m.downloads, 0);
    const totalDonations = state.donations
      .filter((d) => d.status === 'verified')
      .reduce((sum, d) => sum + d.amount, 0);
    const pendingDonations = state.donations.filter((d) => d.status === 'pending').length;

    return {
      totalUsers: state.users.length,
      totalDocs: state.documents.length,
      totalArticles: state.articles.length,
      totalMedia: state.educationalMedia.length,
      totalProducts: state.products.length,
      totalDiscussions: state.discussions.length,
      totalDownloads,
      totalVisits: state.settings.totalVisits,
      totalDonations,
      pendingDonations,
    };
  }, [state]);

  // Role protection gate
  if (!isEditorOrAdmin) {
    const emailForSql = (currentUser?.email || 'EMAIL_ADMIN_ANDA').replace(/'/g, "''");
    const promoteAdminSql = `insert into public.users (id, name, email, role, active)
select id, coalesce(raw_user_meta_data->>'name', split_part(email, '@', 1)), email, 'administrator', true
from auth.users
where lower(email) = lower('${emailForSql}')
on conflict (id) do update set role = 'administrator', active = true;`;

    const handleCopySql = async () => {
      try {
        await navigator.clipboard.writeText(promoteAdminSql);
        notify({
          type: 'success',
          title: 'Perintah SQL berhasil disalin!',
          description: 'Tempel dan jalankan di Supabase Dashboard → SQL Editor.',
        });
      } catch {
        notify({
          type: 'info',
          title: 'Salin perintah SQL secara manual dari kotak di bawah.',
        });
      }
    };

    const handleRecheckRole = async () => {
      setCheckingRole(true);
      try {
        const updatedRole = await refreshCurrentUserProfile();
        if (updatedRole === 'administrator' || updatedRole === 'editor') {
          notify({
            type: 'success',
            title: updatedRole === 'administrator' ? 'Akses Super Admin Aktif!' : 'Akses Editor Aktif!',
            description: 'Dashboard Pengelolaan sekarang siap digunakan.',
          });
        } else {
          notify({
            type: 'info',
            title: 'Akun masih berstatus anggota.',
            description: 'Jalankan SQL aktivasi Super Admin di Supabase SQL Editor lalu klik tombol cek ulang lagi.',
          });
        }
      } finally {
        setCheckingRole(false);
      }
    };

    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
            {currentUser ? (
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            ) : (
              <Lock className="h-7 w-7" aria-hidden="true" />
            )}
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
            {currentUser
              ? 'Aktifkan Hak Akses Super Admin'
              : 'Akses Terbatas Dashboard Super Admin'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {currentUser ? (
              <>
                Anda saat ini masuk sebagai <strong>{currentUser.email}</strong> dengan peran{' '}
                <strong className="uppercase">{currentUser.role}</strong>. Secara bawaan, akun baru dari Supabase
                Authentication diberi peran <em>anggota</em> sampai ditetapkan sebagai{' '}
                <strong>Super Admin (administrator)</strong>.
              </>
            ) : (
              <>
                Halaman pengelolaan konten dan statistik ini hanya dapat diakses oleh akun dengan peran{' '}
                <strong>Super Admin (Administrator)</strong> atau <strong>Editor</strong>.
              </>
            )}
          </p>

          {currentUser ? (
            <div className="mt-6 space-y-4 text-left">
              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-slate-100">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-700">
                  <span className="font-mono text-xs font-semibold text-teal-300">
                    SQL Aktivasi Super Admin (Jalankan di Supabase SQL Editor)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition-colors"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin SQL</span>
                  </button>
                </div>
                <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-200">
                  {promoteAdminSql}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRecheckRole}
                  disabled={checkingRole}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors"
                >
                  <RefreshCw className={`h-4 w-4 ${checkingRole ? 'animate-spin' : ''}`} />
                  <span>{checkingRole ? 'Memeriksa...' : 'Cek Ulang Status Super Admin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Keluar & Ganti Akun</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-teal-200 bg-teal-50/60 p-5 text-center text-xs text-teal-900">
              <p className="font-bold">Masuk Menggunakan Akun Supabase</p>
              <p className="mt-1 text-teal-800 leading-relaxed">
                Silakan masuk menggunakan email dan kata sandi Super Admin yang terdaftar di Supabase Authentication.
              </p>
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700 transition-colors"
                >
                  <Lock className="h-4 w-4" />
                  Masuk dengan Akun Supabase
                </button>
              </div>
            </div>
          )}

          <div className="mt-6">
            <Link href="/" className="text-xs font-semibold text-teal-700 hover:underline">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const menuItems: { id: AdminTab; label: string; icon: React.ReactNode; adminOnly?: boolean; badge?: number }[] = [
    { id: 'overview', label: 'Ringkasan Statistik', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'documents', label: 'Manajemen Dokumen', icon: <FileText className="h-4 w-4" /> },
    { id: 'articles', label: 'Manajemen Artikel', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'media', label: 'Media Edukasi', icon: <ImageIcon className="h-4 w-4" /> },
    { id: 'toolkit', label: 'Manajemen Toolkit', icon: <Wrench className="h-4 w-4" />, adminOnly: true },
    { id: 'products', label: 'Manajemen Produk', icon: <ShoppingCart className="h-4 w-4" />, adminOnly: true },
    { id: 'community', label: 'Manajemen Komunitas', icon: <MessageSquare className="h-4 w-4" />, adminOnly: true },
    {
      id: 'donations',
      label: 'Donasi & QRIS',
      icon: <Heart className="h-4 w-4" />,
      adminOnly: true,
      badge: metrics.pendingDonations,
    },
    { id: 'master', label: 'Master Kategori & Jenis', icon: <Layers className="h-4 w-4" />, adminOnly: true },
    { id: 'app', label: 'Pengelolaan Aplikasi', icon: <Database className="h-4 w-4" />, adminOnly: true },
    { id: 'users', label: 'Pengguna & Pengaturan', icon: <Settings className="h-4 w-4" />, adminOnly: true },
  ];

  const visibleMenu = menuItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Top Breadcrumb & Role Info */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-teal-700">
              Beranda
            </Link>
            <span>/</span>
            <span className="font-semibold text-teal-800">Dashboard Administrator</span>
          </nav>
          <h1 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-slate-900">
            Panel Pengelolaan Sahabat Tenaga Pelaksana Gizi Puskesmas
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-900">{currentUser?.name}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
              {currentUser?.role === 'administrator' ? 'SUPER ADMIN' : currentUser?.role} · {supabaseStatus.configured ? 'Supabase Live' : 'Supabase Belum Terhubung'}
            </p>
          </div>
        </div>
      </div>

      {/* Workspace Grid: Left Sidebar + Right Main Viewport */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <aside className="rounded-2xl border border-slate-200 bg-white p-3 lg:col-span-3">
          <nav className="space-y-1">
            {visibleMenu.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold transition-colors ${
                  activeTab === item.id
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-teal-50 hover:text-teal-800'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      activeTab === item.id ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>

          {!isAdmin && (
            <div className="mt-4 rounded-xl bg-violet-50 p-3 text-[11px] leading-relaxed text-violet-900">
              Anda masuk sebagai <strong>Editor</strong>. Menu Produk, Komunitas, Donasi, dan Pengguna hanya dapat dikelola oleh Administrator.
            </div>
          )}
        </aside>

        <div className="lg:col-span-9">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 9 KPI Statistics Grid */}
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  { label: 'Total Pengguna', value: metrics.totalUsers.toLocaleString('id-ID'), icon: <Users className="h-5 w-5 text-teal-600" />, bg: 'bg-teal-50' },
                  { label: 'Total Dokumen', value: metrics.totalDocs.toLocaleString('id-ID'), icon: <FileText className="h-5 w-5 text-emerald-600" />, bg: 'bg-emerald-50' },
                  { label: 'Total Artikel', value: metrics.totalArticles.toLocaleString('id-ID'), icon: <BookOpen className="h-5 w-5 text-rose-600" />, bg: 'bg-rose-50' },
                  { label: 'Total Media Edukasi', value: metrics.totalMedia.toLocaleString('id-ID'), icon: <ImageIcon className="h-5 w-5 text-violet-600" />, bg: 'bg-violet-50' },
                  { label: 'Total Produk', value: metrics.totalProducts.toLocaleString('id-ID'), icon: <ShoppingCart className="h-5 w-5 text-amber-600" />, bg: 'bg-amber-50' },
                  { label: 'Total Diskusi', value: metrics.totalDiscussions.toLocaleString('id-ID'), icon: <MessageSquare className="h-5 w-5 text-sky-600" />, bg: 'bg-sky-50' },
                  { label: 'Total Download', value: metrics.totalDownloads.toLocaleString('id-ID'), icon: <Download className="h-5 w-5 text-teal-700" />, bg: 'bg-teal-50' },
                  { label: 'Total Kunjungan', value: metrics.totalVisits.toLocaleString('id-ID'), icon: <Eye className="h-5 w-5 text-indigo-600" />, bg: 'bg-indigo-50' },
                  { label: 'Total Donasi Terverifikasi', value: formatCurrencyIDR(metrics.totalDonations), icon: <Heart className="h-5 w-5 text-pink-600" />, bg: 'bg-pink-50' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                      <p className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                      {stat.icon}
                    </div>
                  </div>
                ))}
              </section>

              {/* Quick Actions */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Aksi Cepat Pengelola Konten
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('documents')}
                    className="rounded-xl border border-slate-200 p-4 text-left hover:border-teal-300 hover:bg-teal-50/40 transition-colors"
                  >
                    <p className="text-sm font-bold text-slate-900">Upload Dokumen</p>
                    <p className="mt-1 text-xs text-slate-500">Tambah SOP, formulir, atau format EPPGBM</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('articles')}
                    className="rounded-xl border border-slate-200 p-4 text-left hover:border-teal-300 hover:bg-teal-50/40 transition-colors"
                  >
                    <p className="text-sm font-bold text-slate-900">Tulis Artikel</p>
                    <p className="mt-1 text-xs text-slate-500">Publikasikan inovasi & insight gizi</p>
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('donations')}
                      className="rounded-xl border border-slate-200 p-4 text-left hover:border-teal-300 hover:bg-teal-50/40 transition-colors"
                    >
                      <p className="text-sm font-bold text-slate-900">Atur QRIS & Donasi</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {metrics.pendingDonations} donasi menunggu verifikasi
                      </p>
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="rounded-xl border border-slate-200 p-4 text-left hover:border-teal-300 hover:bg-teal-50/40 transition-colors"
                    >
                      <p className="text-sm font-bold text-slate-900">Kelola Tautan Produk</p>
                      <p className="mt-1 text-xs text-slate-500">Perbarui link Shopee & E-Katalog</p>
                    </button>
                  )}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'documents' && <AdminDocumentsTab />}
          {activeTab === 'articles' && <AdminArticlesTab onOpenMaster={() => setActiveTab('master')} />}
          {activeTab === 'media' && <AdminMediaTab onOpenMaster={() => setActiveTab('master')} />}
          {activeTab === 'toolkit' && isAdmin && <AdminToolkitTab />}
          {activeTab === 'products' && isAdmin && <AdminProductsTab onOpenMaster={() => setActiveTab('master')} />}
          {activeTab === 'community' && isAdmin && <AdminCommunityTab />}
          {activeTab === 'donations' && isAdmin && <AdminDonationsTab />}
          {activeTab === 'master' && isAdmin && <AdminMasterDataTab />}
          {activeTab === 'app' && isAdmin && <AdminAppManagementTab />}
          {activeTab === 'users' && isAdmin && <AdminUsersSettingsTab />}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-8 text-sm text-slate-500">Memuat Dashboard Administrator...</div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
