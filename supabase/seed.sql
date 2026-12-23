-- =====================================================================
-- SAHABAT TENAGA PELAKSANA GIZI — SEED DATA AWAL SUPABASE
-- Jalankan setelah supabase/schema.sql berhasil dieksekusi di SQL Editor.
-- Catatan: QRIS & nomor rekening sengaja dikosongkan agar tidak memakai
-- data pembayaran palsu. Atur melalui Dashboard Admin > Donasi & QRIS.
-- =====================================================================

-- 1. Website Settings (Folder Google Drive Anda sudah terpasang)
insert into public.website_settings (
  id,
  site_name,
  tagline,
  google_drive_folder_id,
  google_drive_folder_url,
  qris_image_url,
  bank_name,
  account_number,
  account_holder,
  contact_email
) values (
  'default',
  'SAHABAT TENAGA PELAKSANA GIZI',
  'Pusat Referensi, Edukasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia.',
  '1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD',
  'https://drive.google.com/drive/folders/1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD?usp=sharing',
  '',
  '',
  '',
  '',
  'kontak@sahabattpg.id'
) on conflict (id) do update set
  google_drive_folder_id = excluded.google_drive_folder_id,
  google_drive_folder_url = excluded.google_drive_folder_url;

-- 2. Contoh Dokumen Gizi (isi drive_file_id setelah file diunggah ke Google Drive)
insert into public.documents (title, description, program_category, document_type, file_format, file_size, file_name, author_name, download_count, published, preview_sections)
values
  (
    'SOP Penyelenggaraan Pemberian Makanan Tambahan (PMT) Berbahan Pangan Lokal di Puskesmas',
    'Standar Operasional Prosedur lengkap perencanaan menu, pengolahan higienis, distribusi harian, serta pemantauan berat badan sasaran balita gizi kurang dan ibu hamil KEK.',
    'PMT',
    'SOP',
    'PDF',
    '1,2 MB',
    'SOP-Penyelenggaraan-PMT-Lokal-Puskesmas.pdf',
    'Tim Redaksi Gizi Puskesmas',
    2340,
    true,
    '[{"heading":"1. Tujuan & Ruang Lingkup","points":["Menjadi acuan baku bagi TPG dan kader Posyandu dalam menyelenggarakan PMT berbahan pangan lokal."]}]'::jsonb
  ),
  (
    'Formulir Pemantauan Status Gizi Balita (e-PPGBM)',
    'Formulir pencatatan antropometri bulanan (BB/U, PB/U atau TB/U, BB/TB, LiLA) dan tindak lanjut konseling.',
    'Surveilans Gizi',
    'Formulir',
    'DOC',
    '560 KB',
    'Formulir-Pemantauan-Status-Gizi-Balita-EPPGBM.docx',
    'Tim Redaksi Gizi Puskesmas',
    1876,
    true,
    '[{"heading":"Identitas Sasaran","points":["NIK, Nama Balita, Tanggal Lahir, Jenis Kelamin, Nama Posyandu."]}]'::jsonb
  ),
  (
    'Rekapitulasi Cakupan Intervensi Gizi Bulanan',
    'Template rekap indikator kinerja program gizi Puskesmas: D/S, N/D, ASI Eksklusif, Vitamin A, TTD Remaja Putri, dan PMT.',
    'Gizi Masyarakat',
    'Format Laporan',
    'XLS',
    '320 KB',
    'Rekapitulasi-Cakupan-Intervensi-Gizi-Bulanan.xlsx',
    'Tim Redaksi Gizi Puskesmas',
    1245,
    true,
    '[{"heading":"Indikator Utama","points":["Persentase D/S, N/D, ASI Eksklusif, Vitamin A, dan TTD Ibu Hamil."]}]'::jsonb
  ),
  (
    'Pedoman Konseling Gizi di Puskesmas',
    'Buku pedoman praktis teknik konseling gizi berbasis pendekatan 4 langkah untuk layanan rawat jalan dan Posyandu.',
    'Gizi Balita',
    'Pedoman',
    'PDF',
    '2,4 MB',
    'Pedoman-Konseling-Gizi-Puskesmas.pdf',
    'Tim Redaksi Gizi Puskesmas',
    3104,
    true,
    '[{"heading":"Prinsip Konseling","points":["Mendengarkan aktif dan gunakan alat bantu visual Isi Piringku."]}]'::jsonb
  );

-- 3. Contoh Artikel Gizi
insert into public.articles (slug, title, excerpt, content, category, palette_theme, author_name, author_role, read_time_minutes, views, featured, status, tags)
values
  (
    'inovasi-dermaga-gizi-monitoring-balita-kepulauan',
    'Inovasi DERMAGA GIZI: Monitoring Balita Bermasalah Gizi di Wilayah Kepulauan',
    'Pendekatan pemantauan terintegrasi berbasis kader pulau dan logistik pangan laut lokal meningkatkan kepatuhan kunjungan ulang balita gizi kurang hingga 86%.',
    '["Tantangan geografis di wilayah kepulauan menuntut adaptasi pemantauan gizi yang berkesinambungan.","Program DERMAGA GIZI memadukan jadwal kunjungan rumah kader pulau, kartu pantau bergambar, dan pemanfaatan ikan segar lokal."]'::jsonb,
    'Inovasi',
    'teal',
    'Nadia Putri Rahmawati, S.Gz',
    'TPG Puskesmas Kepulauan Seribu Selatan',
    5,
    2456,
    true,
    'published',
    array['Inovasi', 'Kepulauan', 'Stunting']
  ),
  (
    'tips-menu-pmt-lokal-bergizi-murah-mudah-dibuat',
    'Tips Menu PMT Lokal Bergizi, Murah, dan Mudah Dibuat',
    'Panduan menyusun siklus menu PMT berbahan pangan lokal tinggi protein hewani yang disukai balita dan higienis.',
    '["Prinsip utama penyusunan menu PMT lokal adalah mengutamakan protein hewani beragam dan terjangkau seperti telur, ikan kembung, ayam, dan hati ayam."]'::jsonb,
    'Tips & Edukasi',
    'amber',
    'Siti Aminah Lestari, S.Tr.Gz',
    'TPG Puskesmas Bekasi Timur',
    4,
    1987,
    false,
    'published',
    array['PMT Lokal', 'Protein Hewani']
  );

-- 4. Contoh Media Edukasi
insert into public.educational_media (title, subtitle, description, media_category, topic, file_format, file_size, palette_theme, key_highlights, downloads, published)
values
  (
    'Poster Gizi Seimbang Isi Piringku',
    'Format Cetak A3 Resolusi Tinggi',
    'Poster edukasi visual proporsi makan sekali santap sesuai pedoman gizi seimbang.',
    'Poster',
    'Gizi Seimbang',
    'PNG',
    '3,2 MB',
    'mint',
    array['50% piring sayur dan buah', '50% piring makanan pokok dan lauk berprotein'],
    1842,
    true
  ),
  (
    'Leaflet MPASI 6–24 Bulan',
    'Panduan Tekstur, Frekuensi & Porsi',
    'Leaflet lipat tiga siap cetak untuk orang tua bayi usia 6–24 bulan.',
    'Leaflet',
    'MPASI',
    'PDF',
    '4,1 MB',
    'amber',
    array['Usia 6–8 bulan: bubur kental lumat', 'Usia 9–11 bulan: cincang halus/kasar', 'Usia 12–24 bulan: makanan keluarga'],
    2105,
    true
  );

-- 5. Contoh Jejaring Daerah
insert into public.regional_networks (province, regency, puskesmas_name, coordinator, member_count, active_programs)
values
  ('DKI Jakarta', 'Kab. Kepulauan Seribu', 'Puskesmas Kepulauan Seribu Selatan', 'Nadia Putri Rahmawati, S.Gz', 48, array['DERMAGA GIZI', 'PMT Pangan Laut Lokal']),
  ('Jawa Barat', 'Kota Bekasi', 'Puskesmas Bekasi Timur', 'Siti Aminah Lestari, S.Tr.Gz', 164, array['Konseling PMBA', 'Validasi e-PPGBM']),
  ('DI Yogyakarta', 'Kab. Sleman', 'Puskesmas Sleman Kota', 'Rizky Pratama Putra, AMG', 118, array['Rembuk Stunting Desa']);

-- 6. Contoh Event Komunitas
insert into public.events (title, type, event_date, event_time, speaker, platform, quota, description, status)
values
  (
    'Webinar Nasional: Optimalisasi DERMAGA GIZI & Surveilans Balita',
    'Webinar',
    '2026-12-28',
    '09.00 – 11.30 WIB',
    'Nadia Putri Rahmawati, S.Gz',
    'Zoom Meeting',
    300,
    'Berbagi pengalaman praktis pemantauan tindak lanjut balita bermasalah gizi di wilayah geografis menantang.',
    'upcoming'
  );
