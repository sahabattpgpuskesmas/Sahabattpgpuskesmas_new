'use client';

import React, { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { AppStoreProvider } from './AppStoreProvider';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { GlobalSearchModal } from './GlobalSearchModal';
import { AuthModal } from './AuthModal';
import { DonationDownloadModal } from './DonationDownloadModal';
import { PortalOverlays } from './PortalOverlays';
import type { SupabasePublicConfig } from '@/lib/supabase';

const CHUNK_RELOAD_KEY = 'sahabat_tpg_chunk_reload_at';

function isChunkLoadError(err: unknown): boolean {
  if (!err) return false;
  if (typeof err === 'string') {
    return /ChunkLoadError|Loading chunk .+ failed|Failed to fetch dynamically imported module/i.test(
      err
    );
  }
  if (typeof err === 'object') {
    const name = 'name' in err ? String(err.name ?? '') : '';
    const message = 'message' in err ? String(err.message ?? '') : '';
    return (
      name === 'ChunkLoadError' ||
      /ChunkLoadError|Loading chunk .+ failed|Failed to fetch dynamically imported module/i.test(
        message
      )
    );
  }
  return false;
}

function trySingleChunkReload() {
  try {
    const last = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
    const now = Date.now();
    if (now - last > 30000) {
      window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
      window.location.reload();
    }
  } catch {
    // Ignore storage access errors in restricted iframes
  }
}

export function AppShell({
  children,
  supabaseConfig,
}: {
  children: React.ReactNode;
  supabaseConfig?: SupabasePublicConfig;
}) {
  useEffect(() => {
    const handleWindowError = (event: ErrorEvent) => {
      if (isChunkLoadError(event.error) || isChunkLoadError(event.message)) {
        trySingleChunkReload();
      }
    };
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadError(event.reason)) {
        trySingleChunkReload();
      }
    };
    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => {
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppStoreProvider initialSupabaseConfig={supabaseConfig}>
        <div className="flex min-h-screen flex-col bg-[#F7FBFA] text-slate-900">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <GlobalSearchModal />
        <AuthModal />
        <DonationDownloadModal />
        <PortalOverlays />
      </AppStoreProvider>
    </MotionConfig>
  );
}
