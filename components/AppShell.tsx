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

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AppStoreProvider>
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
