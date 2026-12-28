'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  BookOpen,
  ChevronDown,
  FileText,
  Home,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAppStore } from './AppStoreProvider';

interface NavMenuItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  subItems?: { label: string; href: string }[];
}

const NAV_ITEMS: NavMenuItem[] = [
  { label: 'Beranda', href: '/', icon: <Home className="h-4 w-4" aria-hidden="true" /> },
  {
    label: 'Dokumen Gizi',
    href: '/dokumen',
    icon: <FileText className="h-4 w-4" aria-hidden="true" />,
    subItems: [
      { label: 'Semua Dokumen Gizi', href: '/dokumen' },
      { label: 'SOP & Pedoman Program', href: '/dokumen?type=SOP' },
      { label: 'Formulir & Format EPPGBM', href: '/dokumen?type=Formulir' },
      { label: 'Program PMT & Stunting', href: '/dokumen?program=PMT' },
    ],
  },
  {
    label: 'Artikel',
    href: '/artikel',
    icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
    subItems: [
      { label: 'Semua Artikel & Insight', href: '/artikel' },
      { label: 'Inovasi Program Gizi', href: '/artikel?cat=Inovasi' },
      { label: 'Tips & Edukasi', href: '/artikel?cat=Tips+%26+Edukasi' },
      { label: 'Kisah Inspiratif TPG', href: '/artikel?cat=Kisah+Inspiratif' },
    ],
  },
  {
    label: 'Media Edukasi',
    href: '/media-edukasi',
    icon: <ImageIcon className="h-4 w-4" aria-hidden="true" />,
    subItems: [
      { label: 'Semua Media KIE', href: '/media-edukasi' },
      { label: 'Poster & Infografis', href: '/media-edukasi?cat=Poster' },
      { label: 'Leaflet Siap Cetak', href: '/media-edukasi?cat=Leaflet' },
      { label: 'Presentasi & Video', href: '/media-edukasi?cat=Video+Edukasi' },
    ],
  },
  {
    label: 'Toolkit',
    href: '/toolkit',
    icon: <Wrench className="h-4 w-4" aria-hidden="true" />,
    subItems: [
      { label: 'Semua Toolkit Program Gizi', href: '/toolkit' },
      { label: 'Kalkulator Gizi', href: '/toolkit?tab=kalkulator' },
      { label: 'Template & Format', href: '/toolkit?tab=template' },
      { label: 'Perencanaan Program', href: '/toolkit?tab=perencanaan' },
      { label: 'Monitoring & Evaluasi', href: '/toolkit?tab=monev' },
      { label: 'Generator Dokumen', href: '/toolkit?tab=generator' },
      { label: 'Bank Tools Lainnya', href: '/toolkit?tab=bank' },
    ],
  },
  {
    label: 'Produk',
    href: '/produk',
    icon: <ShoppingCart className="h-4 w-4" aria-hidden="true" />,
    subItems: [
      { label: 'Semua Produk & Media Cetak', href: '/produk' },
      { label: 'Alat Peraga & Flipchart', href: '/produk?cat=Alat+Peraga' },
      { label: 'Flashcard & Buku Edukasi', href: '/produk?cat=Flashcard' },
      { label: 'Paket Pengadaan E-Katalog', href: '/produk?cat=Paket+Edukasi' },
    ],
  },
  { label: 'Inovasi', href: '/inovasi', icon: <Lightbulb className="h-4 w-4" aria-hidden="true" /> },
  { label: 'Komunitas', href: '/komunitas', icon: <Users className="h-4 w-4" aria-hidden="true" /> },
  { label: 'Tentang Kami', href: '/tentang', icon: <Info className="h-4 w-4" aria-hidden="true" /> },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    currentUser,
    isEditorOrAdmin,
    openAuthModal,
    openGlobalSearch,
    logout,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const logoClickCountRef = useRef(0);
  const logoClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logoNavTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (logoClickTimerRef.current) clearTimeout(logoClickTimerRef.current);
      if (logoNavTimerRef.current) clearTimeout(logoNavTimerRef.current);
    };
  }, []);

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    logoClickCountRef.current += 1;

    if (logoClickTimerRef.current) clearTimeout(logoClickTimerRef.current);
    if (logoNavTimerRef.current) clearTimeout(logoNavTimerRef.current);

    if (logoClickCountRef.current >= 3) {
      logoClickCountRef.current = 0;
      if (isEditorOrAdmin || currentUser) {
        router.push('/admin');
      } else {
        openAuthModal('login');
      }
      return;
    }

    logoClickTimerRef.current = setTimeout(() => {
      logoClickCountRef.current = 0;
    }, 1200);

    if (logoClickCountRef.current === 1) {
      logoNavTimerRef.current = setTimeout(() => {
        if (logoClickCountRef.current === 1 && pathname !== '/') {
          router.push('/');
        }
      }, 380);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      setMobileOpen(false);
      setNotifOpen(false);
      setProfileOpen(false);
      setOpenDropdown(null);
    });
  }, [pathname]);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const isNavActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md"
    >
      {/* Top Tier: Brand, Tagline, Search, Notifications, Auth/Profile */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3.5 py-2.5 sm:px-6 sm:py-3 lg:px-8">
        <div className="flex items-center gap-4 min-w-0 flex-1 sm:flex-initial">
          <Link href="/" onClick={handleLogoClick} className="focus:outline-none select-none min-w-0 block">
            <BrandLogo />
          </Link>
          <div className="hidden xl:flex items-center gap-4 border-l border-slate-200 pl-4 shrink-0">
            <p className="max-w-xs text-xs font-medium leading-snug text-slate-600">
              Pusat Referensi, Edukasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Global Search Trigger */}
          <button
            type="button"
            onClick={() => openGlobalSearch('')}
            className="flex h-9 w-9 md:h-10 md:w-auto items-center justify-center md:justify-start gap-2 rounded-xl border border-slate-200 bg-slate-50/80 md:px-3 text-xs font-medium text-slate-600 hover:border-teal-300 hover:bg-teal-50/50 hover:text-teal-800 transition-colors whitespace-nowrap"
            aria-label="Buka pencarian global"
          >
            <Search className="h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Cari cepat...</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-700 transition-colors"
              aria-label="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span className="text-sm font-bold text-slate-900">Notifikasi</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      Tandai semua dibaca
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {state.notifications.length === 0 ? (
                    <p className="p-6 text-center text-xs text-slate-500">Belum ada notifikasi.</p>
                  ) : (
                    state.notifications.slice(0, 6).map((item) => (
                      <Link
                        key={item.id}
                        href={item.targetHref}
                        onClick={() => {
                          markNotificationRead(item.id);
                          setNotifOpen(false);
                        }}
                        className={`block px-4 py-3 hover:bg-slate-50 transition-colors ${
                          item.read ? 'bg-white' : 'bg-teal-50/40'
                        }`}
                      >
                        <p className="text-xs font-bold text-slate-900">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{item.message}</p>
                        <p className="mt-1 text-[11px] text-slate-400">{item.createdAt}</p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown (Hidden when logged out; triggered via triple-click on logo) */}
          {currentUser && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex h-10 items-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-3 text-xs font-semibold text-teal-900 hover:bg-teal-100/70 transition-colors whitespace-nowrap shrink-0"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-600 text-[11px] font-bold text-white">
                  {currentUser.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[130px] truncate">{currentUser.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                    <p className="truncate text-sm font-bold text-slate-900">{currentUser.name}</p>
                    <p className="truncate text-xs text-slate-500">{currentUser.puskesmas}</p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                      Role: {currentUser.role === 'administrator' ? 'Super Admin' : currentUser.role}
                    </p>
                  </div>
                  <div className="p-2 space-y-1">
                    {isEditorOrAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-teal-800 bg-teal-50/60 hover:bg-teal-100/70 transition-colors"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        {currentUser.role === 'administrator' ? 'Dashboard Super Admin' : 'Dashboard Editor'}
                      </Link>
                    )}
                    <Link
                      href="/komunitas"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <Users className="h-4 w-4 text-slate-500" />
                      Komunitas & Aktivitas Saya
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Keluar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Second Tier: Desktop Horizontal Menu (Matches Reference Image 1-3) */}
      <nav
        aria-label="Navigasi Utama"
        className="hidden lg:block border-t border-slate-100 bg-white"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-0.5 xl:gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              const hasSub = Boolean(item.subItems && item.subItems.length > 0);
              const isOpen = openDropdown === item.label;

              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => hasSub && setOpenDropdown(item.label)}
                  onMouseLeave={() => hasSub && setOpenDropdown(null)}
                >
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      className={`inline-flex items-center gap-1 xl:gap-1.5 rounded-xl px-1.5 xl:px-2.5 py-2 text-xs xl:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-teal-50 hover:text-teal-800'
                      }`}
                    >
                      <span className="hidden xl:inline-flex">{item.icon}</span>
                      <span>{item.label}</span>
                      {hasSub && (
                        <ChevronDown
                          className={`h-3 w-3 xl:h-3.5 xl:w-3.5 transition-transform ${
                            active ? 'text-teal-100' : 'text-slate-400'
                          } ${isOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </div>

                  {hasSub && isOpen && (
                    <div className="absolute left-0 top-full pt-1.5 z-50">
                      <div className="w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                        {item.subItems?.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className="block rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800 transition-colors"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {isEditorOrAdmin && (
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 xl:px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                pathname.startsWith('/admin')
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Admin</span>
              <span className="hidden xl:inline">Dashboard</span>
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden max-h-[80vh] overflow-y-auto">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active ? 'bg-teal-600 text-white' : 'text-slate-700 hover:bg-teal-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {currentUser && (
              <div className="pt-3 mt-3 border-t border-slate-100 space-y-2">
                {isEditorOrAdmin && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-3 rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard Administrator
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar ({currentUser.name})
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
