'use client';

import React from 'react';
import { MotionConfig } from 'motion/react';
import { AppStoreProvider } from './AppStoreProvider';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { GlobalSearchModal } from './GlobalSearchModal';
import { AuthModal } from './AuthModal';
import { DonationDownloadModal } from './DonationDownloadModal';
import { PortalOverlays } from './PortalOverlays';
import type { SupabasePublicConfig } from '@/lib/supabase';

export function AppShell({
  children,
  supabaseConfig,
}: {
  children: React.ReactNode;
  supabaseConfig?: SupabasePublicConfig;
}) {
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
