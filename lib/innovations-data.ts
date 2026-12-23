import {
  ARTICLE_DERMAGA_IMAGE,
  ARTICLE_PMT_IMAGE,
  ARTICLE_POSYANDU_IMAGE,
  HERO_IMAGE,
  MEDIA_PIRINGKU_IMAGE,
  PRODUCT_FLIPCHART_IMAGE,
} from './seed-data';

export type InnovationCategory =
  | 'Monitoring Gizi'
  | 'PMT Lokal'
  | 'Lintas Sektor'
  | 'Media KIE'
  | 'Alat Peraga'
  | 'Pemberdayaan Kader';

export interface InnovationShowcaseItem {
  id: string;
  title: string;
  category: InnovationCategory;
  shortSummary: string;
  thumbnailUrl: string;
  impactHighlight: string;
  challenge: string;
  solution: string;
  features: string[];
  whatsappPrompt: string;
}

export const INNOVATION_ITEMS: InnovationShowcaseItem[] = [
  {
    id: 'inv-dermaga-gizi',
    title: 'DERMAGA GIZI (Deteksi & Monitoring Aktif Balita)',
    category: 'Monitoring Gizi',
    shortSummary:
      'Model pemantauan terpadu berbasis kader dan pelaporan cepat untuk menekan angka drop-out kunjungan balita gizi kurang.',
    thumbnailUrl: ARTICLE_DERMAGA_IMAGE,
    impactHighlight: 'Kepatuhan kunjungan ulang meningkat dari 54% menjadi 86%',
    challenge:
      'Akses geografis dan keterbatasan jadwal kunjungan membuat pemantauan balita gizi kurang maupun ibu hamil KEK sering terputus setelah sesi konseling pertama.',
    solution:
      'Menggabungkan kartu pantau visual, jadwal kunjungan rumah bersama kader, serta koordinasi cepat dua arah melalui grup WhatsApp Puskesmas.',
    features: [
      'Kartu pantau berat badan ramah orang tua',
      'Alur tindak lanjut berjenjang TPG–Bidan–Dokter',
      'Template pelaporan cepat mingguan dari kader',
    ],
    whatsappPrompt:
      'Halo Sahabat Tenaga Pelaksana Gizi Puskesmas, saya tertarik berkonsultasi mengenai inovasi DERMAGA GIZI.',
  },
  {
    id: 'inv-dapur-pmt',
    title: 'Dapur PMT Pangan Lokal Ceria',
    category: 'PMT Lokal',
    shortSummary:
      'Inovasi siklus menu 10 hari berbasis protein hewani lokal yang ekonomis, higienis, dan disukai balita sasaran.',
    thumbnailUrl: ARTICLE_PMT_IMAGE,
    impactHighlight: 'Daya terima menu balita mencapai lebih dari 90%',
    challenge:
      'Tim dapur PMT sering menghadapi kendala kebosanan menu, fluktuasi harga bahan lokal, serta kesulitan menyusun standar porsi sesuai umur balita.',
    solution:
      'Paket siklus menu praktis memanfaatkan ikan, telur, ayam, dan hati ayam yang mudah diolah menjadi variasi ramah anak lengkap dengan panduan tekstur.',
    features: [
      'Siklus menu 10 hari lengkap dengan takaran URT',
      'Panduan penyesuaian tekstur MPASI & balita',
      'Sesi demo masak edukatif bersama orang tua',
    ],
    whatsappPrompt:
      'Halo Sahabat Tenaga Pelaksana Gizi Puskesmas, saya ingin info lebih lanjut tentang inovasi Dapur PMT Pangan Lokal Ceria.',
  },
  {
    id: 'inv-konvergensi-desa',
    title: 'Peta Konvergensi Stunting Lintas Sektor',
    category: 'Lintas Sektor',
    shortSummary:
      'Pendekatan visual pemetaan sasaran berisiko stunting untuk memudahkan advokasi Rembuk Stunting bersama pemerintah desa dan kader.',
    thumbnailUrl: ARTICLE_POSYANDU_IMAGE,
    impactHighlight: 'Mempercepat sinergi intervensi spesifik & sensitif desa',
    challenge:
      'Data hasil e-PPGBM sering terasa teknis bagi pemangku kepentingan non-kesehatan sehingga arah dukungan lintas sektor kurang tepat sasaran.',
    solution:
      'Menyajikan ringkasan data berbasis wilayah secara visual dan komunikatif sehingga desa, PKK, KUA, dan kader memahami prioritas bersama.',
    features: [
      'Format paparan Rembuk Stunting siap pakai',
      'Checklist peran lintas sektor per indikator',
      'Evaluasi triwulanan berbasis capaian lapangan',
    ],
    whatsappPrompt:
      'Halo Sahabat Tenaga Pelaksana Gizi Puskesmas, saya tertarik dengan inovasi Peta Konvergensi Stunting Lintas Sektor.',
  },
  {
    id: 'inv-kie-digital',
    title: 'Paket KIE Visual Isi Piringku & 1000 HPK',
    category: 'Media KIE',
    shortSummary:
      'Koleksi poster, leaflet, dan infografis konseling bergaya modern agar pesan gizi seimbang mudah dipahami masyarakat.',
    thumbnailUrl: MEDIA_PIRINGKU_IMAGE,
    impactHighlight: 'Memudahkan penyuluhan di poli gizi, Posyandu & sekolah',
    challenge:
      'Materi edukasi teks panjang kurang menarik perhatian pengunjung ruang tunggu dan ibu balita saat kegiatan Posyandu.',
    solution:
      'Desain visual ringkas berbasis pesan kunci Kementerian Kesehatan yang siap cetak A3 maupun dibagikan secara digital via WhatsApp.',
    features: [
      'File resolusi tinggi siap cetak & digital',
      'Dapat disesuaikan dengan identitas Puskesmas',
      'Bahasa sederhana yang akrab untuk keluarga',
    ],
    whatsappPrompt:
      'Halo Sahabat Tenaga Pelaksana Gizi Puskesmas, saya ingin bertanya terkait inovasi Paket KIE Visual Isi Piringku & 1000 HPK.',
  },
  {
    id: 'inv-flipchart-konseling',
    title: 'Flipchart & Alat Peraga Konseling Interaktif',
    category: 'Alat Peraga',
    shortSummary:
      'Media lembar balik meja dan flashcard porsi makan untuk meningkatkan efektivitas komunikasi dua arah saat konseling gizi.',
    thumbnailUrl: PRODUCT_FLIPCHART_IMAGE,
    impactHighlight: 'Mendukung sesi konseling cepat di dalam & luar gedung',
    challenge:
      'Menjelaskan porsi ideal makanan dan tekstur MPASI hanya secara lisan membuat orang tua sulit membayangkan takaran nyata di rumah.',
    solution:
      'Alat bantu visual kokoh dan praktis dibawa saat kunjungan lapangan, kelas ibu hamil, serta layanan konseling rawat jalan.',
    features: [
      'Ilustrasi berwarna dengan laminasi tahan air',
      'Ringkas dan mudah dibawa untuk layanan luar gedung',
      'Tersedia untuk kolaborasi dan pengadaan Puskesmas',
    ],
    whatsappPrompt:
      'Halo Sahabat Tenaga Pelaksana Gizi Puskesmas, saya tertarik dengan inovasi Flipchart & Alat Peraga Konseling Interaktif.',
  },
  {
    id: 'inv-jejaring-tpg',
    title: 'Jejaring Pelatihan & Sharing TPG Puskesmas',
    category: 'Pemberdayaan Kader',
    shortSummary:
      'Program kolaborasi penguatan kapasitas Tenaga Pelaksana Gizi dan kader melalui webinar, pendampingan teknis, dan diskusi lintas daerah.',
    thumbnailUrl: HERO_IMAGE,
    impactHighlight: 'Wadah berbagi praktik baik TPG di berbagai provinsi',
    challenge:
      'Banyak inovasi lapangan yang efektif belum terdokumentasi dan belum terhubung ke rekan sejawat di wilayah kerja lain.',
    solution:
      'Forum berbagi pengalaman praktis, kelas orientasi daring, serta konsultasi langsung penyusunan program dan media edukasi.',
    features: [
      'Diskusi kasus gizi dan pelaporan e-PPGBM',
      'Sharing pengalaman implementasi lintas Puskesmas',
      'Pendampingan pembuatan inovasi & media KIE',
    ],
    whatsappPrompt:
      'Halo Sahabat Tenaga Pelaksana Gizi Puskesmas, saya ingin berkolaborasi dalam program Jejaring Pelatihan & Sharing TPG.',
  },
];
