import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Poppins } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/AppShell';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

const SITE_URL = process.env.APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Sahabat Tenaga Pelaksana Gizi – Pusat Referensi TPG Puskesmas',
    template: '%s | Sahabat Tenaga Pelaksana Gizi',
  },
  description:
    'Pusat Referensi, Edukasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia. Akses dokumen SOP gizi gratis, artikel inovasi, media edukasi KIE, katalog alat peraga, dan komunitas TPG.',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Sahabat Tenaga Pelaksana Gizi',
    title: 'Sahabat Tenaga Pelaksana Gizi – Pusat Referensi TPG Puskesmas',
    description:
      'Akses dokumen SOP gizi gratis, media edukasi KIE, artikel inovasi, katalog produk, dan komunitas Tenaga Pelaksana Gizi Puskesmas Indonesia.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sahabat Tenaga Pelaksana Gizi',
    description:
      'Pusat Referensi, Edukasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia.',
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
  return (
    <html lang="id" className={`${plusJakarta.variable} ${poppins.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased text-slate-900 bg-[#F7FBFA]" suppressHydrationWarning>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
