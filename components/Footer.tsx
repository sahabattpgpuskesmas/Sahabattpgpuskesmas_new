'use client';

import React from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Heart,
  Instagram,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAppStore } from './AppStoreProvider';
import { OFFICIAL_PROFILE } from '@/lib/brand';

export function Footer() {
  const { state, supabaseStatus } = useAppStore();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <BrandLogo />
            <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
              {state.settings.tagline}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={OFFICIAL_PROFILE.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                aria-label="YouTube Tenaga Gizi Indonesia"
              >
                <Youtube className="h-3.5 w-3.5" aria-hidden="true" />
                <span>YouTube</span>
                <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
              </a>
              <a
                href={OFFICIAL_PROFILE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-700 hover:bg-pink-100 transition-colors"
                aria-label="Instagram Sahabat TPG Puskesmas"
              >
                <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Instagram</span>
                <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
              </a>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
              <span>
                {supabaseStatus.configured
                  ? 'Supabase Aktif · Aset Google Drive Terintegrasi'
                  : 'Mode Demonstrasi Lokal · Siap Integrasi Supabase'}
              </span>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Layanan Utama</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/dokumen" className="hover:text-teal-700 transition-colors">
                  Dokumen Gizi Gratis
                </Link>
              </li>
              <li>
                <Link href="/artikel" className="hover:text-teal-700 transition-colors">
                  Artikel & Insight Gizi
                </Link>
              </li>
              <li>
                <Link href="/media-edukasi" className="hover:text-teal-700 transition-colors">
                  Media Edukasi & KIE
                </Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-teal-700 transition-colors">
                  Produk & Media Cetak
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Kolaborasi</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/komunitas" className="hover:text-teal-700 transition-colors">
                  Komunitas Sahabat TPG
                </Link>
              </li>
              <li>
                <Link href="/donasi" className="hover:text-teal-700 transition-colors">
                  Donasi Pengembangan
                </Link>
              </li>
              <li>
                <Link href="/tentang" className="hover:text-teal-700 transition-colors">
                  Tentang Kami & Visi Misi
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-teal-700 transition-colors">
                  Dashboard Administrator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Hubungi Redaksi</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                <a
                  href={`https://wa.me/62${OFFICIAL_PROFILE.phone.replace(/^0/, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-teal-700 transition-colors tabular-nums"
                >
                  {OFFICIAL_PROFILE.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${state.settings.contactEmail || OFFICIAL_PROFILE.email}`}
                  className="hover:text-teal-700 transition-colors break-all"
                >
                  {state.settings.contactEmail || OFFICIAL_PROFILE.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                <span>{OFFICIAL_PROFILE.address}</span>
              </li>
              <li className="pt-2">
                <Link
                  href="/donasi"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition-colors"
                >
                  <Heart className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                  Dukung Pengembangan Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Sahabat Tenaga Pelaksana Gizi. Seluruh hak cipta dilindungi.</p>
          <p>Dirancang untuk mendukung pelayanan gizi Puskesmas Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
