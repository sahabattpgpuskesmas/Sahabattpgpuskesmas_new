export const OFFICIAL_LOGO_PATH =
  '/assets/aistudio/WhatsApp_Image_2026-12-23_at_08.13.14_a7b4e34e.jpeg';

export const OFFICIAL_LOGO_MARK_PATH = '/images/sahabat-tpg-mark-wide.png';
export const OFFICIAL_LOGO_MARK_SQUARE_PATH = '/images/sahabat-tpg-mark.png';
export const OFFICIAL_LOGO_FULL_PATH = '/images/sahabat-tpg-logo-full.png';
export const LEGACY_DONATION_POSTER_PATH =
  '/assets/aistudio/Poster_Pembayaran_QRIS_BRI_Ceria_00d3fdaf.png';
export const DONATION_POSTER_PATH =
  '/assets/aistudio/WhatsApp_Image_2026-12-24_at_06.04.30_93a1dab1.jpeg';

export function resolveQrisPosterUrl(customUrl?: string | null): string {
  const trimmed = customUrl?.trim();
  if (!trimmed || trimmed === LEGACY_DONATION_POSTER_PATH) {
    return DONATION_POSTER_PATH;
  }
  return trimmed;
}

export const OFFICIAL_BANK_INFO = {
  bankName: 'BANK BRI',
  accountHolder: 'ILHAM RUSTING',
  accountNumber: '4901 0100 0308 505',
  accountNumberRaw: '490101000308505',
};

export const OFFICIAL_PROFILE = {
  name: 'Sahabat Tenaga Pelaksana Gizi Puskesmas',
  shortName: 'SAHABAT TPG PUSKESMAS',
  phone: '085397812593',
  whatsappDisplay: '62 853-9781-2593',
  whatsappNumber: '6285397812593',
  whatsappGroupUrl: 'https://chat.whatsapp.com/HfRlwXcASJv0KYZO3YFhOe?s=cl&p=a&iam=2',
  email: 'sahabattpgpuskesmas@gmail.com',
  address: 'Kp. Rawa Bambu, Kel. Kalibaru, Kec. Medan Satria, Kota Bekasi, Prov. Jawa Barat',
  driveFolderId: '1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD',
  driveFolderUrl:
    'https://drive.google.com/drive/folders/1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD?hl=ID',
  youtubeChannelId: 'UCH9UEIcCxDi2EGflmzALVlg',
  youtubeHandle: '@tenagagiziindonesia',
  youtubeUrl: 'https://youtube.com/@tenagagiziindonesia?si=ufK5yA7xbHeLaGhJ',
  instagramHandle: '@sahabattpgpuskesmas',
  instagramUrl:
    'https://www.instagram.com/sahabattpgpuskesmas?utm_source=qr&gwpx=c3RwNXYxaDh0NDFn',
  facebookHandle: '@sahabattpgpuskesmas',
  quote:
    'Melalui kerja cerdas, tepat dan inovatif, maka penguatan layanan gizi di masyarakat dapat dioptimalkan.',
};

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${OFFICIAL_PROFILE.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export const RINGKASAN_SINGKAT =
  'Permasalahan gizi saat ini semakin kompleks, tidak hanya berfokus pada masalah kekurangan gizi pada anak, remaja, dan ibu hamil. Akan tetapi, permasalahan gizi lainnya seperti stunting, obesitas pada anak, masalah gizi mikro, dan berbagai permasalahan gizi lainnya menjadi pekerjaan yang harus diselesaikan oleh tenaga gizi, khususnya mereka yang menjadi garda terdepan di masyarakat, yaitu Tenaga Pelaksana Gizi (TPG) Puskesmas. Kehadiran TPG Puskesmas mendorong lahirnya pelayanan kesehatan yang berkualitas.';

export const VISI_SAHABAT_TPG =
  'Sebagai wadah bagi tenaga gizi puskesmas dalam meningkatkan pelayanan gizi di masyarakat yang berkualitas, bermutu dan inovatif.';

export const MISI_SAHABAT_TPG = [
  'Menemukan dan melaksanakan praktik cerdas pelayanan gizi di masyarakat.',
  'Meningkatkan keterampilan dan kemampuan tenaga gizi puskesmas melalui pelatihan dan sharing informasi.',
  'Meningkatkan kolaborasi lintas sektor dalam upaya penguatan pelayanan gizi.',
];

export interface FocusProgramItem {
  title: string;
  description: string;
  tone: 'teal' | 'emerald' | 'rose' | 'violet' | 'amber' | 'sky';
}

export const FOKUS_KEGIATAN: FocusProgramItem[] = [
  {
    title: 'Intervensi pada Ibu Hamil',
    description:
      'Penguatan layanan gizi pada ibu hamil, pemberian makanan tambahan pada ibu hamil KEK, edukasi gizi pada ibu hamil, dan kegiatan lainnya.',
    tone: 'rose',
  },
  {
    title: 'Intervensi Ibu Menyusui',
    description:
      'Edukasi pentingnya pemberian ASI Eksklusif, penguatan layanan pada kelas ASI, kelompok pendukung ASI, dan kegiatan lainnya.',
    tone: 'teal',
  },
  {
    title: 'Intervensi Ibu Balita',
    description:
      'Penguatan layanan posyandu dan pemantauan pertumbuhan balita, penguatan kelas ibu balita, edukasi MP-ASI, PMT berbasis pangan lokal pada anak bermasalah gizi, serta intervensi balita gizi buruk dan stunting.',
    tone: 'emerald',
  },
  {
    title: 'Intervensi pada Anak Sekolah',
    description:
      'Edukasi gizi pada anak sekolah, pemberian tablet tambah darah pada remaja putri, dan kegiatan lainnya.',
    tone: 'amber',
  },
  {
    title: 'Pasangan Usia Subur, Dewasa & Lansia',
    description:
      'Edukasi gizi pada pasangan usia subur, calon pengantin, usia dewasa, dan lansia terkait permasalahan gizi.',
    tone: 'violet',
  },
  {
    title: 'Pengembangan Lintas Sektor',
    description:
      'Membangun kolaborasi kerja sama lintas sektor melalui kegiatan pendampingan kader, pelatihan kader, advokasi lintas sektor, dan kegiatan lainnya.',
    tone: 'sky',
  },
  {
    title: 'Penguatan Keterampilan Tenaga Kesehatan',
    description:
      'Melakukan pelatihan, orientasi, serta sharing informasi melalui webinar kesehatan, live Instagram, dan kegiatan lainnya yang ditujukan untuk tenaga kesehatan khususnya tenaga gizi.',
    tone: 'teal',
  },
];

export interface PengurusItem {
  name: string;
  role: string;
  initials: string;
  isCoordinator?: boolean;
}

export interface BidangPengurus {
  id: string;
  title: string;
  tone: 'teal' | 'emerald' | 'violet';
  coordinator: PengurusItem;
  members: PengurusItem[];
}

export interface StrukturKepengurusan {
  founder: PengurusItem;
  bendahara: PengurusItem[];
  sekretaris: PengurusItem[];
  bidang: BidangPengurus[];
}

export const STRUKTUR_KEPENGURUSAN: StrukturKepengurusan = {
  founder: {
    name: 'Ilham Rusting, S.Gz., S.H.',
    role: 'Founder',
    initials: 'IR',
  },
  bendahara: [
    {
      name: 'Tengku Dayu Wahyuni',
      role: 'Bendahara',
      initials: 'TD',
    },
  ],
  sekretaris: [
    {
      name: 'M Ainur Rifky, S.Gz',
      role: 'Sekretaris',
      initials: 'AR',
    },
    {
      name: 'Debby Wulan Sari',
      role: 'Sekretaris',
      initials: 'DW',
    },
  ],
  bidang: [
    {
      id: 'kemitraan',
      title: 'Bid. Kemitraan, Diklat dan Ilmiah',
      tone: 'teal',
      coordinator: {
        name: 'Santi',
        role: 'Koordinator',
        initials: 'SA',
        isCoordinator: true,
      },
      members: [
        { name: 'Eka Wulandari, S.Gz', role: 'Anggota', initials: 'EW' },
        { name: 'M Sadly Umasangaji', role: 'Anggota', initials: 'MS' },
        { name: 'Irfa Rofiatul Milla, A.Md.Gz', role: 'Anggota', initials: 'IM' },
        { name: 'Pungki Pramortiyarasi, S.ST', role: 'Anggota', initials: 'PP' },
        { name: 'Cut Riza', role: 'Anggota', initials: 'CR' },
      ],
    },
    {
      id: 'inovasi',
      title: 'Bid. Inovasi dan Pengabdian Masyarakat',
      tone: 'emerald',
      coordinator: {
        name: 'Nugraha Ramadhan',
        role: 'Koordinator',
        initials: 'NR',
        isCoordinator: true,
      },
      members: [
        { name: 'Nandya Akhdianti, S.Gz', role: 'Anggota', initials: 'NA' },
        { name: 'Novia Wahyu Diana, S.Gz', role: 'Anggota', initials: 'NW' },
        { name: 'Budi', role: 'Anggota', initials: 'BU' },
      ],
    },
    {
      id: 'publikasi',
      title: 'Bid. Publikasi dan Media',
      tone: 'violet',
      coordinator: {
        name: 'Setiadi Kusuma, P, A.Md.Gz',
        role: 'Koordinator',
        initials: 'SK',
        isCoordinator: true,
      },
      members: [
        { name: 'Azril Aman, A.Md.Gz', role: 'Anggota', initials: 'AA' },
        { name: 'Afrida Syafriani, A.Md.Gz', role: 'Anggota', initials: 'AS' },
        { name: 'Adib Utama Putra, S.Gz', role: 'Anggota', initials: 'AU' },
      ],
    },
  ],
};

export const STRUKTUR_PENGURUS: PengurusItem[] = [
  STRUKTUR_KEPENGURUSAN.founder,
  ...STRUKTUR_KEPENGURUSAN.bendahara,
  ...STRUKTUR_KEPENGURUSAN.sekretaris,
  ...STRUKTUR_KEPENGURUSAN.bidang.flatMap((b) => [b.coordinator, ...b.members]),
];

export interface YouTubeVideoItem {
  id: string;
  title: string;
  category: string;
  thumbnailUrl: string;
  watchUrl: string;
}

/**
 * Verified public videos from the official YouTube channel:
 * Tenaga Gizi Indonesia (https://www.youtube.com/@tenagagiziindonesia)
 */
export const YOUTUBE_VIDEOS: YouTubeVideoItem[] = [
  {
    id: '0bK6Slgzx04',
    title: 'PENCEGAHAN STUNTING PADA ANAK',
    category: 'Stunting',
    thumbnailUrl: 'https://i.ytimg.com/vi/0bK6Slgzx04/hqdefault.jpg',
    watchUrl: 'https://www.youtube.com/watch?v=0bK6Slgzx04',
  },
  {
    id: 'KZneu_W5feE',
    title: 'PEMANTAUAN PERTUMBUHAN BALITA DI BUKU KIA/KMS',
    category: 'Gizi Balita',
    thumbnailUrl: 'https://i.ytimg.com/vi/KZneu_W5feE/hqdefault.jpg',
    watchUrl: 'https://www.youtube.com/watch?v=KZneu_W5feE',
  },
  {
    id: 'yz5rH2zLyA4',
    title: 'MP ASI ANAK USIA 6-23 BULAN',
    category: 'MPASI',
    thumbnailUrl: 'https://i.ytimg.com/vi/yz5rH2zLyA4/hqdefault.jpg',
    watchUrl: 'https://www.youtube.com/watch?v=yz5rH2zLyA4',
  },
  {
    id: 'YPZAFA3jzx0',
    title: 'MANFAAT MAKAN SAYUR DAN BUAH',
    category: 'Gizi Seimbang',
    thumbnailUrl: 'https://i.ytimg.com/vi/YPZAFA3jzx0/hqdefault.jpg',
    watchUrl: 'https://www.youtube.com/watch?v=YPZAFA3jzx0',
  },
  {
    id: 'm-CYXaVYK5Y',
    title: 'DIALOG INTERAKTIF MENGULAS SEPUTAR REGISTRASI (STR) TENAGA GIZI',
    category: 'Profesi TPG',
    thumbnailUrl: 'https://i.ytimg.com/vi/m-CYXaVYK5Y/hqdefault.jpg',
    watchUrl: 'https://www.youtube.com/watch?v=m-CYXaVYK5Y',
  },
  {
    id: 'RgpyqL_OyYU',
    title: 'ASN BerAKHLAK, bangga melayani bangsa',
    category: 'Inspirasi',
    thumbnailUrl: 'https://i.ytimg.com/vi/RgpyqL_OyYU/hqdefault.jpg',
    watchUrl: 'https://www.youtube.com/watch?v=RgpyqL_OyYU',
  },
];
