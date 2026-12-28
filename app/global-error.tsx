'use client';

import React from 'react';

export default function GlobalError({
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

  const handleReset = () => {
    try {
      window.localStorage.removeItem('sahabat_tpg_portal_state_v1');
      window.sessionStorage.removeItem('sahabat_tpg_chunk_reload_at');
    } catch {
      // Ignore storage errors
    }
    if (isChunkError) {
      window.location.reload();
      return;
    }
    reset();
  };

  return (
    <html lang="id">
      <body className="bg-[#F7FBFA] font-sans text-slate-900">
        <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
          <div className="rounded-3xl border border-teal-200 bg-white p-8 shadow-sm">
            <h1 className="text-xl font-bold text-[#0E3B49]">
              Gagal memuat portal Sahabat TPG
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Terjadi kendala pada browser saat memuat halaman. Tekan tombol di bawah untuk memuat ulang.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-6 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
