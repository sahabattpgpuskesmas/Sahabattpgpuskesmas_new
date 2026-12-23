export type UserRole = 'administrator' | 'editor' | 'anggota' | 'pengunjung';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Exclude<UserRole, 'pengunjung'>;
  puskesmas: string;
  regency: string;
  province: string;
  active: boolean;
  joinedAt: string;
  bio?: string;
}

export type ProgramCategory =
  | 'PMT'
  | 'Stunting'
  | 'Gizi Balita'
  | 'Gizi Remaja'
  | 'Gizi Ibu Hamil & Menyusui'
  | 'Gizi Masyarakat'
  | 'Surveilans Gizi';

export type DocumentType =
  | 'SOP'
  | 'Pedoman'
  | 'Formulir'
  | 'Format Laporan'
  | 'Bahan Presentasi'
  | 'Regulasi'
  | 'Buku Panduan';

export type FileFormat = 'PDF' | 'DOC' | 'XLS' | 'PPT';

export interface NutritionDocument {
  id: string;
  title: string;
  description: string;
  programCategory: ProgramCategory;
  documentType: DocumentType;
  fileFormat: FileFormat;
  fileSize: string;
  uploadDate: string;
  downloadCount: number;
  authorName: string;
  published: boolean;
  fileName: string;
  fileDataUrl?: string;
  driveFileId?: string;
  driveViewUrl?: string;
  driveDownloadUrl?: string;
  previewSections: {
    heading: string;
    points: string[];
  }[];
}

export type ArticleCategory =
  | 'Kegiatan'
  | 'Inovasi'
  | 'Tips & Edukasi'
  | 'Kisah Inspiratif';

export interface NutritionArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: ArticleCategory;
  coverImage?: string;
  coverDriveFileId?: string;
  paletteTheme: 'teal' | 'amber' | 'rose' | 'violet' | 'sky';
  authorName: string;
  authorRole: string;
  publishedAt: string;
  views: number;
  readTimeMinutes: number;
  featured: boolean;
  status: 'published' | 'draft';
  tags: string[];
}

export type MediaCategory =
  | 'Poster'
  | 'Leaflet'
  | 'Infografis'
  | 'Presentasi PPT'
  | 'Video Edukasi'
  | 'Materi Konseling';

export type EducationTopic =
  | 'Gizi Seimbang'
  | 'MPASI'
  | 'Stunting'
  | 'Anemia'
  | 'Gizi Remaja'
  | 'Ibu Hamil dan Menyusui'
  | 'Gizi Balita';

export interface EducationalMedia {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  mediaCategory: MediaCategory;
  topic: EducationTopic;
  fileFormat: 'PNG' | 'PDF' | 'PPTX' | 'MP4';
  fileSize: string;
  uploadDate: string;
  downloads: number;
  imageUrl?: string;
  fileDataUrl?: string;
  driveFileId?: string;
  drivePreviewUrl?: string;
  driveDownloadUrl?: string;
  paletteTheme: 'mint' | 'rose' | 'amber' | 'violet' | 'sky' | 'emerald';
  keyHighlights: string[];
  published: boolean;
}

export type ProductCategory =
  | 'Buku Edukasi'
  | 'Flashcard'
  | 'Poster Cetak'
  | 'Leaflet Cetak'
  | 'Alat Peraga'
  | 'Paket Edukasi'
  | 'E-Katalog';

export interface NutritionProduct {
  id: string;
  title: string;
  description: string;
  category: ProductCategory;
  price: number;
  imageUrl?: string;
  imageDriveFileId?: string;
  paletteTheme: 'teal' | 'amber' | 'rose' | 'violet' | 'sky';
  shopeeUrl: string;
  tokopediaUrl: string;
  ekatalogUrl: string;
  specs: string[];
  inStock: boolean;
  featured: boolean;
}

export type DiscussionCategory =
  | 'Program PMT'
  | 'Pelaporan EPPGBM'
  | 'Konseling Gizi'
  | 'Media Edukasi'
  | 'Inovasi Daerah'
  | 'Stunting & 1000 HPK';

export interface DiscussionTopic {
  id: string;
  title: string;
  body: string;
  category: DiscussionCategory;
  authorId: string;
  authorName: string;
  authorPuskesmas: string;
  province: string;
  createdAt: string;
  likes: number;
  likedByIds: string[];
  savedByIds: string[];
  isBestPractice: boolean;
  impactMetric?: string;
  status: 'active' | 'archived';
}

export interface DiscussionComment {
  id: string;
  topicId: string;
  parentId?: string;
  authorId: string;
  authorName: string;
  authorPuskesmas: string;
  body: string;
  createdAt: string;
}

export type EventType = 'Webinar' | 'Pelatihan' | 'Seminar' | 'Workshop';

export interface CommunityEvent {
  id: string;
  title: string;
  type: EventType;
  date: string;
  time: string;
  speaker: string;
  platform: string;
  quota: number;
  registeredUserIds: string[];
  description: string;
  status: 'upcoming' | 'completed';
}

export interface RegionalNetwork {
  id: string;
  province: string;
  regency: string;
  puskesmasName: string;
  coordinator: string;
  memberCount: number;
  activePrograms: string[];
}

export interface DonationRecord {
  id: string;
  donorName: string;
  amount: number;
  donationDate: string;
  message: string;
  proofFileName?: string;
  proofDataUrl?: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

export interface DonationReport {
  id: string;
  period: string;
  title: string;
  category: string;
  amountUsed: number;
  description: string;
  date: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  targetHref: string;
  type: 'document' | 'article' | 'community' | 'donation' | 'system';
}

export interface WebsiteSettings {
  siteName: string;
  tagline: string;
  googleDriveFolderId?: string;
  googleDriveFolderUrl?: string;
  qrisImageUrl: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  donationNote: string;
  contactEmail: string;
  contactWhatsapp: string;
  totalVisits: number;
}

export interface PortalState {
  users: UserProfile[];
  currentUserId: string | null;
  documents: NutritionDocument[];
  articles: NutritionArticle[];
  educationalMedia: EducationalMedia[];
  products: NutritionProduct[];
  discussions: DiscussionTopic[];
  comments: DiscussionComment[];
  events: CommunityEvent[];
  regionalNetworks: RegionalNetwork[];
  donations: DonationRecord[];
  donationReports: DonationReport[];
  notifications: AppNotification[];
  settings: WebsiteSettings;
}
