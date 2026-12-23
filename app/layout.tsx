import type { Metadata } from 'next';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/poppins/latin-800.css';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { readSupabasePublicConfigFromEnv } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const SITE_URL = process.env.APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: '/images/sahabat-tpg-mark.png',
    apple: '/images/sahabat-tpg-mark.png',
  },
  title: {
    default: 'Sahabat Tenaga Pelaksana Gizi Puskesmas – Pusat Referensi TPG',
    template: '%s | Sahabat Tenaga Pelaksana Gizi Puskesmas',
  },
  description:
    'Pusat Referensi, Edukasi, Inovasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia. Akses dokumen SOP gizi gratis, artikel inovasi, media edukasi KIE, katalog alat peraga, dan komunitas TPG.',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Sahabat Tenaga Pelaksana Gizi Puskesmas',
    title: 'Sahabat Tenaga Pelaksana Gizi Puskesmas – Pusat Referensi TPG',
    description:
      'Akses dokumen SOP gizi gratis, inovasi gizi Puskesmas, media edukasi KIE, artikel, katalog produk, dan komunitas Tenaga Pelaksana Gizi Puskesmas Indonesia.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sahabat Tenaga Pelaksana Gizi Puskesmas',
    description:
      'Pusat Referensi, Edukasi, Inovasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia.',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Sahabat Tenaga Pelaksana Gizi',
  description:
    'Pusat Referensi, Edukasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia.',
  url: SITE_URL,
  inLanguage: 'id-ID',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const supabaseConfig = readSupabasePublicConfigFromEnv();
  return (
    <html lang="id">
      <body className="font-sans antialiased text-slate-900 bg-[#F7FBFA]" suppressHydrationWarning>
        <AppShell supabaseConfig={supabaseConfig}>{children}</AppShell>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
