'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  Download,
  Heart,
  MessageCircle,
  X,
} from 'lucide-react';
import { useAppStore } from './AppStoreProvider';
import {
  buildWhatsAppUrl,
  resolveQrisPosterUrl,
} from '@/lib/brand';

export function DonationDownloadModal() {
  const {
    pendingDownloadDoc,
    pendingDownloadMedia,
    closeDownloadModal,
    confirmFreeDocumentDownload,
    confirmFreeMediaDownload,
    state,
  } = useAppStore();

  const activeItem = pendingDownloadDoc
    ? {
        kind: 'dokumen' as const,
        title: pendingDownloadDoc.title,
        fileFormat: pendingDownloadDoc.fileFormat,
        fileSize: pendingDownloadDoc.fileSize,
        onConfirm: confirmFreeDocumentDownload,
      }
    : pendingDownloadMedia
      ? {
          kind: 'media edukasi' as const,
          title: pendingDownloadMedia.title,
          fileFormat: pendingDownloadMedia.fileFormat,
          fileSize: pendingDownloadMedia.fileSize,
          onConfirm: confirmFreeMediaDownload,
        }
      : null;

  const isOpen = Boolean(pendingDownloadDoc || pendingDownloadMedia);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDownloadModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeDownloadModal]);

  if (!activeItem) return null;

  const posterSrc = resolveQrisPosterUrl(state.settings.qrisImageUrl);

  const waUrl = buildWhatsAppUrl(
    `Assalamu'alaikum Admin Sahabat Tenaga Pelaksana Gizi Puskesmas, saya ingin menyampaikan kesan & saran setelah mengunduh ${activeItem.kind} "${activeItem.title}".`
  );

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Informasi Donasi Sukarela Sebelum Unduh Dokumen"
      onClick={closeDownloadModal}
    >
      <div
        className="relative grid w-full max-w-4xl max-h-[92vh] grid-cols-1 overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeDownloadModal}
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          aria-label="Tutup popup donasi"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Official QRIS Sahabat TPG Puskesmas (Lampiran 2) */}
        <div className="flex items-center justify-center bg-gradient-to-br from-rose-50 via-white to-slate-50 p-4 sm:p-5 md:col-span-5">
          <div className="relative aspect-[1136/1600] w-full max-w-[320px] overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-200/80">
            <Image
              src={posterSrc}
              alt="QRIS Resmi Sahabat TPG Puskesmas — NMID ID1026672686262"
              fill
              sizes="(max-width: 768px) 320px, 360px"
              className="object-contain"
              referrerPolicy="no-referrer"
              priority
            />
          </div>
        </div>

        {/* Right: Voluntary Message & Free Download CTA */}
        <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-7">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-200/80">
              <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" aria-hidden="true" />
              <span>Donasi Sukarela · Download Tetap Gratis</span>
            </div>

            <h2 className="mt-3 font-display text-xl sm:text-2xl font-extrabold leading-snug text-[#0E3B49]">
              Dukung Pengembangan Sahabat TPG Puskesmas
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Anda akan mengunduh {activeItem.kind}{' '}
              <strong className="text-slate-900">&ldquo;{activeItem.title}&rdquo;</strong>{' '}
              ({activeItem.fileFormat} · {activeItem.fileSize}).
            </p>

            <div className="mt-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs sm:text-sm leading-relaxed text-emerald-950">
              <p className="flex items-start gap-2 font-medium">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>
                  Donasi bersifat <strong>sukarela</strong> dan tanpa nominal minimal.{' '}
                  <strong>Walaupun tidak melakukan donasi, {activeItem.kind} tetap dapat diunduh GRATIS.</strong>
                </span>
              </p>
            </div>

            {/* Donation Purpose Allocation */}
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <h3 className="font-display text-xs sm:text-sm font-bold text-[#0E3B49]">
                Donasi Anda Akan Digunakan Untuk
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700">
                {[
                  'Pengembangan dan pemeliharaan website serta keamanan data.',
                  'Penambahan dan pembaruan dokumen gizi Puskesmas secara gratis.',
                  'Pembuatan media edukasi (poster, leaflet, infografis, video) berkualitas.',
                  'Penyelenggaraan kegiatan komunitas Sahabat TPG.',
                  'Webinar, pelatihan, dan peningkatan kapasitas Tenaga Pelaksana Gizi.',
                  'Penguatan jejaring kolaborasi TPG Puskesmas seluruh Indonesia.',
                ].map((purpose) => (
                  <li key={purpose} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600"
                      aria-hidden="true"
                    />
                    <span>{purpose}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Primary Free Download CTA & Secondary Actions */}
          <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={activeItem.onConfirm}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-teal-700 transition-colors"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Lanjutkan Download GRATIS ({activeItem.fileFormat})</span>
            </button>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Kesan Anda?</span>
              </a>
              <Link
                href="/donasi"
                onClick={closeDownloadModal}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Halaman Donasi
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
