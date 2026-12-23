import { getSupabaseClient } from './supabase';
import {
  CommunityEvent,
  DiscussionComment,
  DiscussionTopic,
  DonationRecord,
  DonationReport,
  EducationalMedia,
  NutritionArticle,
  NutritionDocument,
  NutritionProduct,
  PortalState,
  RegionalNetwork,
  WebsiteSettings,
} from './types';

function mapDocFromDb(row: Record<string, unknown>): NutritionDocument {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ''),
    programCategory: row.program_category as NutritionDocument['programCategory'],
    documentType: row.document_type as NutritionDocument['documentType'],
    fileFormat: row.file_format as NutritionDocument['fileFormat'],
    fileSize: String(row.file_size ?? ''),
    uploadDate: String(row.upload_date ?? ''),
    downloadCount: Number(row.download_count ?? 0),
    authorName: String(row.author_name ?? 'Tim Redaksi Gizi Puskesmas'),
    published: Boolean(row.published),
    fileName: String(row.file_name ?? ''),
    driveFileId: row.drive_file_id ? String(row.drive_file_id) : undefined,
    driveViewUrl: row.drive_view_url ? String(row.drive_view_url) : undefined,
    driveDownloadUrl: row.drive_download_url ? String(row.drive_download_url) : undefined,
    previewSections: Array.isArray(row.preview_sections)
      ? (row.preview_sections as NutritionDocument['previewSections'])
      : [],
  };
}

function mapArticleFromDb(row: Record<string, unknown>): NutritionArticle {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt ?? ''),
    content: Array.isArray(row.content) ? row.content.map(String) : [],
    category: row.category as NutritionArticle['category'],
    coverImage: row.cover_image_url ? String(row.cover_image_url) : undefined,
    coverDriveFileId: row.cover_drive_file_id ? String(row.cover_drive_file_id) : undefined,
    paletteTheme: (row.palette_theme as NutritionArticle['paletteTheme']) || 'teal',
    authorName: String(row.author_name ?? 'Redaksi Sahabat TPG'),
    authorRole: String(row.author_role ?? 'TPG Puskesmas'),
    publishedAt: String(row.published_at ?? ''),
    views: Number(row.views ?? 0),
    readTimeMinutes: Number(row.read_time_minutes ?? 4),
    featured: Boolean(row.featured),
    status: (row.status as NutritionArticle['status']) || 'published',
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
  };
}

function mapMediaFromDb(row: Record<string, unknown>): EducationalMedia {
  return {
    id: String(row.id),
    title: String(row.title),
    subtitle: String(row.subtitle ?? ''),
    description: String(row.description ?? ''),
    mediaCategory: row.media_category as EducationalMedia['mediaCategory'],
    topic: row.topic as EducationalMedia['topic'],
    fileFormat: row.file_format as EducationalMedia['fileFormat'],
    fileSize: String(row.file_size ?? ''),
    uploadDate: String(row.upload_date ?? ''),
    downloads: Number(row.downloads ?? 0),
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    driveFileId: row.drive_file_id ? String(row.drive_file_id) : undefined,
    drivePreviewUrl: row.drive_preview_url ? String(row.drive_preview_url) : undefined,
    driveDownloadUrl: row.drive_download_url ? String(row.drive_download_url) : undefined,
    paletteTheme: (row.palette_theme as EducationalMedia['paletteTheme']) || 'mint',
    keyHighlights: Array.isArray(row.key_highlights) ? row.key_highlights.map(String) : [],
    published: Boolean(row.published),
  };
}

function mapProductFromDb(row: Record<string, unknown>): NutritionProduct {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ''),
    category: row.category as NutritionProduct['category'],
    price: Number(row.price ?? 0),
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    imageDriveFileId: row.image_drive_file_id ? String(row.image_drive_file_id) : undefined,
    paletteTheme: (row.palette_theme as NutritionProduct['paletteTheme']) || 'teal',
    shopeeUrl: String(row.shopee_url ?? ''),
    tokopediaUrl: String(row.tokopedia_url ?? ''),
    ekatalogUrl: String(row.ekatalog_url ?? ''),
    specs: Array.isArray(row.specs) ? row.specs.map(String) : [],
    inStock: Boolean(row.in_stock),
    featured: Boolean(row.featured),
  };
}

function mapDiscussionFromDb(row: Record<string, unknown>): DiscussionTopic {
  return {
    id: String(row.id),
    title: String(row.title),
    body: String(row.body ?? ''),
    category: row.category as DiscussionTopic['category'],
    authorId: String(row.author_id ?? ''),
    authorName: String(row.author_name ?? ''),
    authorPuskesmas: String(row.author_puskesmas ?? ''),
    province: String(row.province ?? ''),
    createdAt: String(row.created_at ?? ''),
    likes: Number(row.likes ?? 0),
    likedByIds: Array.isArray(row.liked_by_ids) ? row.liked_by_ids.map(String) : [],
    savedByIds: Array.isArray(row.saved_by_ids) ? row.saved_by_ids.map(String) : [],
    isBestPractice: Boolean(row.is_best_practice),
    impactMetric: row.impact_metric ? String(row.impact_metric) : undefined,
    status: (row.status as DiscussionTopic['status']) || 'active',
  };
}

function mapCommentFromDb(row: Record<string, unknown>): DiscussionComment {
  return {
    id: String(row.id),
    topicId: String(row.topic_id),
    parentId: row.parent_id ? String(row.parent_id) : undefined,
    authorId: String(row.author_id ?? ''),
    authorName: String(row.author_name ?? ''),
    authorPuskesmas: String(row.author_puskesmas ?? ''),
    body: String(row.body ?? ''),
    createdAt: String(row.created_at ?? ''),
  };
}

function mapEventFromDb(row: Record<string, unknown>): CommunityEvent {
  return {
    id: String(row.id),
    title: String(row.title),
    type: row.type as CommunityEvent['type'],
    date: String(row.event_date ?? ''),
    time: String(row.event_time ?? ''),
    speaker: String(row.speaker ?? ''),
    platform: String(row.platform ?? ''),
    quota: Number(row.quota ?? 100),
    registeredUserIds: [],
    description: String(row.description ?? ''),
    status: (row.status as CommunityEvent['status']) || 'upcoming',
  };
}

function mapNetworkFromDb(row: Record<string, unknown>): RegionalNetwork {
  return {
    id: String(row.id),
    province: String(row.province),
    regency: String(row.regency),
    puskesmasName: String(row.puskesmas_name),
    coordinator: String(row.coordinator),
    memberCount: Number(row.member_count ?? 1),
    activePrograms: Array.isArray(row.active_programs) ? row.active_programs.map(String) : [],
  };
}

function mapDonationFromDb(row: Record<string, unknown>): DonationRecord {
  return {
    id: String(row.id),
    donorName: String(row.donor_name),
    amount: Number(row.amount ?? 0),
    donationDate: String(row.donation_date ?? ''),
    message: String(row.message ?? ''),
    proofFileName: row.proof_file_name ? String(row.proof_file_name) : undefined,
    proofDataUrl: row.proof_url ? String(row.proof_url) : undefined,
    status: (row.status as DonationRecord['status']) || 'pending',
    createdAt: String(row.created_at ?? ''),
  };
}

function mapDonationReportFromDb(row: Record<string, unknown>): DonationReport {
  return {
    id: String(row.id),
    period: String(row.period),
    title: String(row.title),
    category: String(row.category),
    amountUsed: Number(row.amount_used ?? 0),
    description: String(row.description ?? ''),
    date: String(row.report_date ?? ''),
  };
}

function mapSettingsFromDb(row: Record<string, unknown>): Partial<WebsiteSettings> {
  return {
    siteName: String(row.site_name ?? 'SAHABAT TENAGA PELAKSANA GIZI'),
    tagline: String(row.tagline ?? ''),
    googleDriveFolderId: String(row.google_drive_folder_id ?? ''),
    googleDriveFolderUrl: String(row.google_drive_folder_url ?? ''),
    qrisImageUrl: String(row.qris_image_url ?? ''),
    bankName: String(row.bank_name ?? ''),
    accountNumber: String(row.account_number ?? ''),
    accountHolder: String(row.account_holder ?? ''),
    donationNote: String(row.donation_note ?? ''),
    contactEmail: String(row.contact_email ?? ''),
    contactWhatsapp: String(row.contact_whatsapp ?? ''),
    totalVisits: Number(row.total_visits ?? 0),
  };
}

/**
 * Fetches live public portal datasets from Supabase when configured.
 * Returns null cleanly when env vars are missing so the app remains usable in local demo mode.
 */
export async function fetchPortalStateFromSupabase(): Promise<Partial<PortalState> | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const [
    docsRes,
    artsRes,
    mediaRes,
    productsRes,
    discRes,
    commentsRes,
    eventsRes,
    networksRes,
    donationsRes,
    reportsRes,
    settingsRes,
  ] = await Promise.all([
    client.from('documents').select('*').order('upload_date', { ascending: false }),
    client.from('articles').select('*').order('published_at', { ascending: false }),
    client.from('educational_media').select('*').order('upload_date', { ascending: false }),
    client.from('products').select('*').order('created_at', { ascending: false }),
    client.from('discussions').select('*').order('created_at', { ascending: false }),
    client.from('comments').select('*').order('created_at', { ascending: true }),
    client.from('events').select('*').order('event_date', { ascending: true }),
    client.from('regional_networks').select('*').order('province', { ascending: true }),
    client.from('donations').select('*').order('donation_date', { ascending: false }),
    client.from('donation_reports').select('*').order('report_date', { ascending: false }),
    client.from('website_settings').select('*').eq('id', 'default').maybeSingle(),
  ]);

  const partial: Partial<PortalState> = {};
  if (docsRes.data && docsRes.data.length > 0) partial.documents = docsRes.data.map(mapDocFromDb);
  if (artsRes.data && artsRes.data.length > 0) partial.articles = artsRes.data.map(mapArticleFromDb);
  if (mediaRes.data && mediaRes.data.length > 0) partial.educationalMedia = mediaRes.data.map(mapMediaFromDb);
  if (productsRes.data && productsRes.data.length > 0) partial.products = productsRes.data.map(mapProductFromDb);
  if (discRes.data && discRes.data.length > 0) partial.discussions = discRes.data.map(mapDiscussionFromDb);
  if (commentsRes.data && commentsRes.data.length > 0) partial.comments = commentsRes.data.map(mapCommentFromDb);
  if (eventsRes.data && eventsRes.data.length > 0) partial.events = eventsRes.data.map(mapEventFromDb);
  if (networksRes.data && networksRes.data.length > 0) partial.regionalNetworks = networksRes.data.map(mapNetworkFromDb);
  if (donationsRes.data && donationsRes.data.length > 0) partial.donations = donationsRes.data.map(mapDonationFromDb);
  if (reportsRes.data && reportsRes.data.length > 0) partial.donationReports = reportsRes.data.map(mapDonationReportFromDb);
  if (settingsRes.data) {
    partial.settings = mapSettingsFromDb(settingsRes.data) as WebsiteSettings;
  }

  return partial;
}

export async function insertDocumentInSupabase(doc: NutritionDocument): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.from('documents').insert({
    title: doc.title,
    description: doc.description,
    program_category: doc.programCategory,
    document_type: doc.documentType,
    file_format: doc.fileFormat,
    file_size: doc.fileSize,
    file_name: doc.fileName,
    drive_file_id: doc.driveFileId || null,
    drive_view_url: doc.driveViewUrl || null,
    drive_download_url: doc.driveDownloadUrl || null,
    preview_sections: doc.previewSections,
    author_name: doc.authorName,
    published: doc.published,
    upload_date: doc.uploadDate,
  });
}

export async function submitDonationInSupabase(record: DonationRecord): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.from('donations').insert({
    donor_name: record.donorName,
    amount: record.amount,
    donation_date: record.donationDate,
    message: record.message,
    proof_file_name: record.proofFileName || null,
    proof_url: record.proofDataUrl || null,
    status: 'pending',
  });
}

export async function recordDocumentDownloadInSupabase(docId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.rpc('increment_document_download', { doc_id: docId });
}

export async function recordArticleViewInSupabase(articleId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.rpc('increment_article_views', { article_id: articleId });
}

export async function recordMediaDownloadInSupabase(mediaId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.rpc('increment_media_download', { media_id: mediaId });
}
