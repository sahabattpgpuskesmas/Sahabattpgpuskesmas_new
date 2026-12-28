'use client';

import React, { useEffect } from 'react';
import { RotateCcw, RefreshCw } from 'lucide-react';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError =
    error?.name === 'ChunkLoadError' ||
    /ChunkLoadError|Loading chunk .+ failed|Failed to fetch dynamically imported module/i.test(
      error?.message || ''
    );

  useEffect(() => {
    console.error('Portal runtime error:', error);
    if (isChunkError) {
      try {
        const key = 'sahabat_tpg_chunk_reload_at';
        const last = Number(window.sessionStorage.getItem(key) || '0');
        const now = Date.now();
        if (now - last > 30000) {
          window.sessionStorage.setItem(key, String(now));
          window.location.reload();
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, [error, isChunkError]);

  const handleRetry = () => {
    if (isChunkError) {
      window.location.reload();
      return;
    }
    reset();
  };

  const handleResetCache = () => {
    try {
      window.localStorage.removeItem('sahabat_tpg_portal_state_v1');
      window.sessionStorage.removeItem('sahabat_tpg_chunk_reload_at');
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <div className="rounded-3xl border border-teal-200 bg-white p-8 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold text-[#0E3B49]">
          Halaman mengalami kendala
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Terjadi gangguan saat memuat tampilan portal Sahabat Tenaga Pelaksana Gizi. Silakan muat ulang halaman atau bersihkan data cache lokal browser.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
          <button
            type="button"
            onClick={handleResetCache}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Cache & Muat Ulang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
