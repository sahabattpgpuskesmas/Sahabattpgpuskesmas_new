'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  FolderOpen,
  HeartHandshake,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAppStore } from '@/components/AppStoreProvider';
import { HERO_IMAGE } from '@/lib/seed-data';
import { SafePortalImage } from '@/components/VisualArtwork';

const PILLARS = [
  {
    title: 'Referensi Terstandar & Gratis',
    description:
      'Menghimpun SOP, pedoman, formulir pencatatan, format laporan e-PPGBM, dan regulasi gizi Puskesmas agar mudah diakses dari mana saja.',
    icon: <FileText className="h-6 w-6 text-teal-700" aria-hidden="true" />,
    bg: 'bg-[#E6F7F2]',
  },
  {
    title: 'Edukasi & Media KIE Siap Pakai',
    description:
      'Menyediakan poster, leaflet, infografis, presentasi, dan artikel praktik baik yang relevan dengan kebutuhan konseling di masyarakat.',
    icon: <BookOpen className="h-6 w-6 text-rose-600" aria-hidden="true" />,
    bg: 'bg-[#FCEBF1]',
  },
  {
    title: 'Kolaborasi TPG Nusantara',
    description:
      'Menghubungkan Tenaga Pelaksana Gizi Puskesmas dari wilayah perkotaan hingga kepulauan untuk saling bertukar solusi dan inovasi.',
    icon: <Users className="h-6 w-6 text-violet-700" aria-hidden="true" />,
    bg: 'bg-[#EFEBFD]',
  },
];

export default function TentangPage() {
  const { supabaseStatus, state } = useAppStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-teal-800">Tentang Kami</span>
      </nav>

      {/* Hero */}
      <section className="overflow-hidden rounded-3xl border border-teal-200/70 bg-gradient-to-br from-[#E4F7F4] via-[#F2FBF9] to-white shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="p-6 sm:p-10 lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Profil Portal · Sahabat Tenaga Pelaksana Gizi
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold leading-tight text-[#0E3B49] text-balance">
              Mendampingi Tenaga Gizi Puskesmas Mewujudkan Indonesia Bebas Stunting
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-700">
              Sahabat Tenaga Pelaksana Gizi lahir dari semangat kolaborasi praktisi gizi Puskesmas Indonesia untuk menyediakan satu ruang bersama yang ramah, rapi, dan terpercaya bagi pengelolaan dokumen program, media edukasi KIE, artikel inovasi, serta jejaring komunitas TPG lintas daerah.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dokumen"
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                Jelajahi Dokumen Gizi
              </Link>
              <Link
                href="/komunitas"
                className="rounded-xl border border-teal-200 bg-white px-5 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50 transition-colors"
              >
                Gabung Komunitas TPG
              </Link>
            </div>
          </div>
          <div className="relative min-h-[240px] lg:col-span-5">
            <SafePortalImage
              src={HERO_IMAGE}
              alt="Tenaga Pelaksana Gizi Puskesmas Indonesia"
              palette="teal"
            />
          </div>
        </div>
      </section>

      {/* Vision & Pillars */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {PILLARS.map((p) => (
          <div
            key={p.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${p.bg}`}>
              {p.icon}
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">{p.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.description}</p>
          </div>
        ))}
      </section>

      {/* Supabase Architecture & Google Drive Asset Storage Guide */}
      <section
        id="integrasi"
        className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Database className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                Persiapan Database Supabase & Penyimpanan Google Drive
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {supabaseStatus.configured
                  ? 'Terhubung aktif ke Supabase PostgreSQL dan siap membaca serta menyimpan data portal secara langsung.'
                  : 'Saat ini berjalan dalam Mode Demonstrasi Lokal (Local Persistence) hingga kredensial Supabase diisi pada environment.'}
              </p>
            </div>
          </div>
          <span
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
              supabaseStatus.configured
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {supabaseStatus.configured ? 'Supabase Aktif' : 'Mode Demonstrasi Lokal'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-teal-600" aria-hidden="true" />
              14 Tabel PostgreSQL, RLS & RPC Siap Pakai
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Skema lengkap dengan Row Level Security berbasis peran (<code className="font-mono text-teal-800">administrator</code>, <code className="font-mono text-teal-800">editor</code>, <code className="font-mono text-teal-800">anggota</code>) dan trigger otomatis tersedia di <code className="font-mono text-teal-800">supabase/schema.sql</code> serta data awal di <code className="font-mono text-teal-800">supabase/seed.sql</code>:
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

          <div className="rounded-2xl bg-teal-50/60 p-5 space-y-4">
            <div>
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-teal-950">
                <HeartHandshake className="h-4 w-4 text-teal-700" aria-hidden="true" />
                Langkah Mengaktifkan Supabase Live
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs text-teal-900 leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                  <span>Buka <strong>SQL Editor</strong> di proyek Supabase Anda, lalu jalankan isi file <code className="font-mono">supabase/schema.sql</code>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                  <span>Opsional: jalankan <code className="font-mono">supabase/seed.sql</code> untuk mengisi data awal portal.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                  <span>Isi variabel <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> dan <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> sesuai <code className="font-mono">.env.example</code>.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-teal-200/80 bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <FolderOpen className="h-4 w-4 text-teal-600" />
                  Folder Aset Google Drive
                </span>
                <a
                  href={supabaseStatus.driveFolderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                >
                  Buka Folder
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                ID Folder: <code className="font-mono text-slate-800">{supabaseStatus.driveFolderId}</code>. Unggah dokumen, gambar, atau video ke folder tersebut, atur izin berbagi menjadi <em>&ldquo;Anyone with the link can view&rdquo;</em>, lalu tempelkan tautannya pada form di <Link href="/admin" className="font-semibold text-teal-700 underline">Dashboard Administrator</Link>.
              </p>
            </div>

            <p className="text-xs text-slate-600">
              Kontak Redaksi: <strong>{state.settings.contactEmail}</strong>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
