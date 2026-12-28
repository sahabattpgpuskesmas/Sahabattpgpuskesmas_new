import { getSupabaseClient } from './supabase';
import {
  CommunityEvent,
  DiscussionComment,
  DiscussionTopic,
  DonationRecord,
  DonationReport,
  EducationalMedia,
  MasterItem,
  NutritionArticle,
  NutritionDocument,
  NutritionProduct,
  PortalState,
  RegionalNetwork,
  UserProfile,
  WebsiteSettings,
} from './types';

function mapMasterFromDb(row: Record<string, unknown>): MasterItem {
  return {
    id: String(row.id),
    name: String(row.name),
    description: row.description ? String(row.description) : undefined,
    active: row.active === undefined ? true : Boolean(row.active),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapDocFromDb(row: Record<string, unknown>): NutritionDocument {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ''),
    programCategory: String(row.program_category ?? ''),
    documentType: String(row.document_type ?? ''),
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
    attachmentFileName: row.attachment_file_name ? String(row.attachment_file_name) : undefined,
    attachmentFileType: row.attachment_file_type
      ? (String(row.attachment_file_type) as NutritionArticle['attachmentFileType'])
      : undefined,
    attachmentFileSize: row.attachment_file_size ? String(row.attachment_file_size) : undefined,
    attachmentDriveFileId: row.attachment_drive_file_id ? String(row.attachment_drive_file_id) : undefined,
    attachmentViewUrl: row.attachment_view_url ? String(row.attachment_view_url) : undefined,
    attachmentDownloadUrl: row.attachment_download_url ? String(row.attachment_download_url) : undefined,
    attachmentBlocks: Array.isArray(row.attachment_blocks)
      ? (row.attachment_blocks as NutritionArticle['attachmentBlocks'])
      : undefined,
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
    flyerUrl: row.flyer_url ? String(row.flyer_url) : undefined,
    flyerDriveFileId: row.flyer_drive_file_id ? String(row.flyer_drive_file_id) : undefined,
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
    siteName: String(row.site_name ?? 'SAHABAT TENAGA PELAKSANA GIZI PUSKESMAS'),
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

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

/**
 * Tests connectivity against Supabase PostgreSQL and reports live row counts for core tables.
 */
export async function testSupabaseConnection(): Promise<{
  ok: boolean;
  message: string;
  counts?: Record<string, number>;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      message: 'Variabel NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi.',
    };
  }

  try {
    const [settingsRes, docsRes, catsRes, typesRes, artsRes] = await Promise.all([
      client.from('website_settings').select('id', { count: 'exact', head: true }),
      client.from('documents').select('id', { count: 'exact', head: true }),
      client.from('program_categories').select('id', { count: 'exact', head: true }),
      client.from('document_types').select('id', { count: 'exact', head: true }),
      client.from('articles').select('id', { count: 'exact', head: true }),
    ]);

    const firstError =
      settingsRes.error || docsRes.error || catsRes.error || typesRes.error || artsRes.error;
    if (firstError) {
      return {
        ok: false,
        message: `Terhubung ke server Supabase, namun skema tabel belum lengkap atau ditolak RLS: ${firstError.message}`,
      };
    }

    return {
      ok: true,
      message: 'Koneksi Supabase PostgreSQL aktif dan semua tabel inti siap digunakan.',
      counts: {
        website_settings: settingsRes.count ?? 0,
        program_categories: catsRes.count ?? 0,
        document_types: typesRes.count ?? 0,
        documents: docsRes.count ?? 0,
        articles: artsRes.count ?? 0,
      },
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? `Gagal menghubungi Supabase: ${err.message}`
          : 'Gagal menghubungi Supabase.',
    };
  }
}

/**
 * Fetches live public portal datasets from Supabase when configured.
 * Returns null cleanly when env vars are missing so the app remains usable in local demo mode.
 */
export async function fetchPortalStateFromSupabase(): Promise<Partial<PortalState> | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const [
    catsRes,
    typesRes,
    mediaCatsRes,
    productCatsRes,
    articleCatsRes,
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
    client.from('program_categories').select('*').order('sort_order', { ascending: true }),
    client.from('document_types').select('*').order('sort_order', { ascending: true }),
    client.from('media_categories').select('*').order('sort_order', { ascending: true }),
    client.from('product_categories').select('*').order('sort_order', { ascending: true }),
    client.from('article_categories').select('*').order('sort_order', { ascending: true }),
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
  if (catsRes.data && catsRes.data.length > 0) {
    partial.programCategories = catsRes.data.map(mapMasterFromDb);
  }
  if (typesRes.data && typesRes.data.length > 0) {
    partial.documentTypes = typesRes.data.map(mapMasterFromDb);
  }
  if (mediaCatsRes.data && mediaCatsRes.data.length > 0) {
    partial.mediaCategories = mediaCatsRes.data.map(mapMasterFromDb);
  }
  if (productCatsRes.data && productCatsRes.data.length > 0) {
    partial.productCategories = productCatsRes.data.map(mapMasterFromDb);
  }
  if (articleCatsRes.data && articleCatsRes.data.length > 0) {
    partial.articleCategories = articleCatsRes.data.map(mapMasterFromDb);
  }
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

// ---------- MASTER KATEGORI & MASTER JENIS DOKUMEN / MEDIA / PRODUK / ARTIKEL ----------
export type MasterTableName =
  | 'program_categories'
  | 'document_types'
  | 'media_categories'
  | 'product_categories'
  | 'article_categories';

export async function insertMasterItemInSupabase(
  table: MasterTableName,
  item: Omit<MasterItem, 'id'>
): Promise<MasterItem | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from(table)
    .insert({
      name: item.name,
      description: item.description || '',
      active: item.active,
      sort_order: item.sortOrder,
    })
    .select('*')
    .single();
  if (error || !data) throw error || new Error('Insert master gagal');
  return mapMasterFromDb(data);
}

export async function updateMasterItemInSupabase(
  table: MasterTableName,
  id: string,
  updates: Partial<MasterItem>
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(id)) return;
  const payload: Record<string, unknown> = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.active !== undefined) payload.active = updates.active;
  if (updates.sortOrder !== undefined) payload.sort_order = updates.sortOrder;
  const { error } = await client.from(table).update(payload).eq('id', id);
  if (error) throw error;
}

export async function deleteMasterItemInSupabase(
  table: MasterTableName,
  id: string
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(id)) return;
  const { error } = await client.from(table).delete().eq('id', id);
  if (error) throw error;
}

// ---------- DOCUMENTS ----------
export async function insertDocumentInSupabase(doc: NutritionDocument): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('documents')
    .insert({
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
    })
    .select('id')
    .single();
  if (error) throw error;
  return data ? String(data.id) : null;
}

export async function updateDocumentInSupabase(
  docId: string,
  updates: Partial<NutritionDocument>
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(docId)) return;
  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.programCategory !== undefined) payload.program_category = updates.programCategory;
  if (updates.documentType !== undefined) payload.document_type = updates.documentType;
  if (updates.fileFormat !== undefined) payload.file_format = updates.fileFormat;
  if (updates.fileSize !== undefined) payload.file_size = updates.fileSize;
  if (updates.fileName !== undefined) payload.file_name = updates.fileName;
  if (updates.driveFileId !== undefined) payload.drive_file_id = updates.driveFileId || null;
  if (updates.driveViewUrl !== undefined) payload.drive_view_url = updates.driveViewUrl || null;
  if (updates.driveDownloadUrl !== undefined) payload.drive_download_url = updates.driveDownloadUrl || null;
  if (updates.published !== undefined) payload.published = updates.published;
  if (updates.previewSections !== undefined) payload.preview_sections = updates.previewSections;
  const { error } = await client.from('documents').update(payload).eq('id', docId);
  if (error) throw error;
}

export async function deleteDocumentInSupabase(docId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(docId)) return;
  const { error } = await client.from('documents').delete().eq('id', docId);
  if (error) throw error;
}

// ---------- ARTICLES ----------
export async function insertArticleInSupabase(article: NutritionArticle): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const basePayload: Record<string, unknown> = {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    content: article.content,
    category: article.category,
    cover_image_url: article.coverImage || null,
    cover_drive_file_id: article.coverDriveFileId || null,
    palette_theme: article.paletteTheme,
    author_name: article.authorName,
    author_role: article.authorRole,
    read_time_minutes: article.readTimeMinutes,
    views: article.views,
    featured: article.featured,
    status: article.status,
    tags: article.tags,
    published_at: article.publishedAt,
  };
  const extendedPayload: Record<string, unknown> = {
    ...basePayload,
    attachment_file_name: article.attachmentFileName || null,
    attachment_file_type: article.attachmentFileType || null,
    attachment_file_size: article.attachmentFileSize || null,
    attachment_drive_file_id: article.attachmentDriveFileId || null,
    attachment_view_url: article.attachmentViewUrl || null,
    attachment_download_url: article.attachmentDownloadUrl || null,
    attachment_blocks: article.attachmentBlocks || [],
  };

  let { data, error } = await client.from('articles').insert(extendedPayload).select('id').single();
  if (error && error.message.toLowerCase().includes('attachment_')) {
    const fallback = await client.from('articles').insert(basePayload).select('id').single();
    data = fallback.data;
    error = fallback.error;
  }
  if (error) throw error;
  return data ? String(data.id) : null;
}

export async function updateArticleInSupabase(
  articleId: string,
  updates: Partial<NutritionArticle>
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(articleId)) return;
  const payload: Record<string, unknown> = {};
  if (updates.slug !== undefined) payload.slug = updates.slug;
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.excerpt !== undefined) payload.excerpt = updates.excerpt;
  if (updates.content !== undefined) payload.content = updates.content;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.coverImage !== undefined) payload.cover_image_url = updates.coverImage || null;
  if (updates.coverDriveFileId !== undefined) payload.cover_drive_file_id = updates.coverDriveFileId || null;
  if (updates.authorName !== undefined) payload.author_name = updates.authorName;
  if (updates.authorRole !== undefined) payload.author_role = updates.authorRole;
  if (updates.paletteTheme !== undefined) payload.palette_theme = updates.paletteTheme;
  if (updates.readTimeMinutes !== undefined) payload.read_time_minutes = updates.readTimeMinutes;
  if (updates.featured !== undefined) payload.featured = updates.featured;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.tags !== undefined) payload.tags = updates.tags;
  if (updates.attachmentFileName !== undefined) payload.attachment_file_name = updates.attachmentFileName || null;
  if (updates.attachmentFileType !== undefined) payload.attachment_file_type = updates.attachmentFileType || null;
  if (updates.attachmentFileSize !== undefined) payload.attachment_file_size = updates.attachmentFileSize || null;
  if (updates.attachmentDriveFileId !== undefined) payload.attachment_drive_file_id = updates.attachmentDriveFileId || null;
  if (updates.attachmentViewUrl !== undefined) payload.attachment_view_url = updates.attachmentViewUrl || null;
  if (updates.attachmentDownloadUrl !== undefined) payload.attachment_download_url = updates.attachmentDownloadUrl || null;
  if (updates.attachmentBlocks !== undefined) payload.attachment_blocks = updates.attachmentBlocks || [];

  let { error } = await client.from('articles').update(payload).eq('id', articleId);
  if (error && error.message.toLowerCase().includes('attachment_')) {
    const safePayload = Object.fromEntries(
      Object.entries(payload).filter(([k]) => !k.startsWith('attachment_'))
    );
    if (Object.keys(safePayload).length > 0) {
      const fallback = await client.from('articles').update(safePayload).eq('id', articleId);
      error = fallback.error;
    } else {
      error = null;
    }
  }
  if (error) throw error;
}

export async function deleteArticleInSupabase(articleId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(articleId)) return;
  const { error } = await client.from('articles').delete().eq('id', articleId);
  if (error) throw error;
}

// ---------- EDUCATIONAL MEDIA ----------
export async function insertMediaInSupabase(media: EducationalMedia): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('educational_media')
    .insert({
      title: media.title,
      subtitle: media.subtitle,
      description: media.description,
      media_category: media.mediaCategory,
      topic: media.topic,
      file_format: media.fileFormat,
      file_size: media.fileSize,
      image_url: media.imageUrl || null,
      drive_file_id: media.driveFileId || null,
      drive_preview_url: media.drivePreviewUrl || null,
      drive_download_url: media.driveDownloadUrl || null,
      palette_theme: media.paletteTheme,
      key_highlights: media.keyHighlights,
      downloads: media.downloads,
      published: media.published,
      upload_date: media.uploadDate,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data ? String(data.id) : null;
}

export async function updateMediaInSupabase(
  mediaId: string,
  updates: Partial<EducationalMedia>
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(mediaId)) return;
  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.subtitle !== undefined) payload.subtitle = updates.subtitle;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.mediaCategory !== undefined) payload.media_category = updates.mediaCategory;
  if (updates.topic !== undefined) payload.topic = updates.topic;
  if (updates.fileFormat !== undefined) payload.file_format = updates.fileFormat;
  if (updates.fileSize !== undefined) payload.file_size = updates.fileSize;
  if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl || null;
  if (updates.driveFileId !== undefined) payload.drive_file_id = updates.driveFileId || null;
  if (updates.drivePreviewUrl !== undefined) payload.drive_preview_url = updates.drivePreviewUrl || null;
  if (updates.driveDownloadUrl !== undefined) payload.drive_download_url = updates.driveDownloadUrl || null;
  if (updates.paletteTheme !== undefined) payload.palette_theme = updates.paletteTheme;
  if (updates.keyHighlights !== undefined) payload.key_highlights = updates.keyHighlights;
  if (updates.published !== undefined) payload.published = updates.published;
  const { error } = await client.from('educational_media').update(payload).eq('id', mediaId);
  if (error) throw error;
}

export async function deleteMediaInSupabase(mediaId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(mediaId)) return;
  const { error } = await client.from('educational_media').delete().eq('id', mediaId);
  if (error) throw error;
}

// ---------- PRODUCTS ----------
export async function insertProductInSupabase(product: NutritionProduct): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('products')
    .insert({
      title: product.title,
      description: product.description,
      category: product.category,
      price: product.price,
      image_url: product.imageUrl || null,
      image_drive_file_id: product.imageDriveFileId || null,
      palette_theme: product.paletteTheme,
      shopee_url: product.shopeeUrl,
      tokopedia_url: product.tokopediaUrl,
      ekatalog_url: product.ekatalogUrl,
      specs: product.specs,
      in_stock: product.inStock,
      featured: product.featured,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data ? String(data.id) : null;
}

export async function updateProductInSupabase(
  productId: string,
  updates: Partial<NutritionProduct>
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(productId)) return;
  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.price !== undefined) payload.price = updates.price;
  if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl || null;
  if (updates.imageDriveFileId !== undefined) payload.image_drive_file_id = updates.imageDriveFileId || null;
  if (updates.paletteTheme !== undefined) payload.palette_theme = updates.paletteTheme;
  if (updates.shopeeUrl !== undefined) payload.shopee_url = updates.shopeeUrl;
  if (updates.tokopediaUrl !== undefined) payload.tokopedia_url = updates.tokopediaUrl;
  if (updates.ekatalogUrl !== undefined) payload.ekatalog_url = updates.ekatalogUrl;
  if (updates.specs !== undefined) payload.specs = updates.specs;
  if (updates.inStock !== undefined) payload.in_stock = updates.inStock;
  if (updates.featured !== undefined) payload.featured = updates.featured;
  const { error } = await client.from('products').update(payload).eq('id', productId);
  if (error) throw error;
}

export async function deleteProductInSupabase(productId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(productId)) return;
  const { error } = await client.from('products').delete().eq('id', productId);
  if (error) throw error;
}

// ---------- DISCUSSIONS, COMMENTS & EVENTS ----------
export async function insertDiscussionInSupabase(topic: DiscussionTopic): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('discussions')
    .insert({
      title: topic.title,
      body: topic.body,
      category: topic.category,
      author_id: isUuid(topic.authorId) ? topic.authorId : null,
      author_name: topic.authorName,
      author_puskesmas: topic.authorPuskesmas,
      province: topic.province,
      likes: topic.likes,
      liked_by_ids: topic.likedByIds,
      saved_by_ids: topic.savedByIds,
      is_best_practice: topic.isBestPractice,
      impact_metric: topic.impactMetric || null,
      status: topic.status,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data ? String(data.id) : null;
}

export async function deleteDiscussionInSupabase(topicId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(topicId)) return;
  const { error } = await client.from('discussions').delete().eq('id', topicId);
  if (error) throw error;
}

export async function insertCommentInSupabase(comment: DiscussionComment): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client || !isUuid(comment.topicId)) return null;
  const { data, error } = await client
    .from('comments')
    .insert({
      topic_id: comment.topicId,
      parent_id: comment.parentId && isUuid(comment.parentId) ? comment.parentId : null,
      author_id: isUuid(comment.authorId) ? comment.authorId : null,
      author_name: comment.authorName,
      author_puskesmas: comment.authorPuskesmas,
      body: comment.body,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data ? String(data.id) : null;
}

export async function deleteCommentInSupabase(commentId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(commentId)) return;
  const { error } = await client.from('comments').delete().eq('id', commentId);
  if (error) throw error;
}

export async function insertEventInSupabase(event: CommunityEvent): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const basePayload = {
    title: event.title,
    type: event.type,
    event_date: event.date,
    event_time: event.time,
    speaker: event.speaker,
    platform: event.platform,
    quota: event.quota,
    description: event.description,
    status: event.status,
  };
  const { data, error } = await client
    .from('events')
    .insert({
      ...basePayload,
      flyer_url: event.flyerUrl || null,
      flyer_drive_file_id: event.flyerDriveFileId || null,
    })
    .select('id')
    .single();
  if (error) {
    // Graceful fallback if events flyer columns have not been migrated yet
    const msg = String(error.message || '').toLowerCase();
    if (msg.includes('flyer_url') || msg.includes('flyer_drive_file_id') || msg.includes('column')) {
      const retry = await client.from('events').insert(basePayload).select('id').single();
      if (retry.error) throw retry.error;
      return retry.data ? String(retry.data.id) : null;
    }
    throw error;
  }
  return data ? String(data.id) : null;
}

export async function updateEventInSupabase(
  eventId: string,
  updates: Partial<CommunityEvent>
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(eventId)) return;
  const basePayload: Record<string, unknown> = {};
  if (updates.title !== undefined) basePayload.title = updates.title;
  if (updates.type !== undefined) basePayload.type = updates.type;
  if (updates.date !== undefined) basePayload.event_date = updates.date;
  if (updates.time !== undefined) basePayload.event_time = updates.time;
  if (updates.speaker !== undefined) basePayload.speaker = updates.speaker;
  if (updates.platform !== undefined) basePayload.platform = updates.platform;
  if (updates.quota !== undefined) basePayload.quota = updates.quota;
  if (updates.description !== undefined) basePayload.description = updates.description;
  if (updates.status !== undefined) basePayload.status = updates.status;

  const fullPayload: Record<string, unknown> = { ...basePayload };
  if ('flyerUrl' in updates) fullPayload.flyer_url = updates.flyerUrl || null;
  if ('flyerDriveFileId' in updates) fullPayload.flyer_drive_file_id = updates.flyerDriveFileId || null;

  if (Object.keys(fullPayload).length === 0) return;

  const { error } = await client.from('events').update(fullPayload).eq('id', eventId);
  if (error) {
    const msg = String(error.message || '').toLowerCase();
    if (msg.includes('flyer_url') || msg.includes('flyer_drive_file_id') || msg.includes('column')) {
      if (Object.keys(basePayload).length === 0) return;
      const retry = await client.from('events').update(basePayload).eq('id', eventId);
      if (retry.error) throw retry.error;
      return;
    }
    throw error;
  }
}

export async function deleteEventInSupabase(eventId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(eventId)) return;
  const { error } = await client.from('events').delete().eq('id', eventId);
  if (error) throw error;
}

// ---------- DONATIONS & REPORTS ----------
export async function submitDonationInSupabase(record: DonationRecord): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('donations')
    .insert({
      donor_name: record.donorName,
      amount: record.amount,
      donation_date: record.donationDate,
      message: record.message,
      proof_file_name: record.proofFileName || null,
      proof_url: record.proofDataUrl || null,
      status: 'pending',
    })
    .select('id')
    .single();
  if (error) throw error;
  return data ? String(data.id) : null;
}

export async function updateDonationStatusInSupabase(
  donationId: string,
  status: DonationRecord['status']
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(donationId)) return;
  const { error } = await client.from('donations').update({ status }).eq('id', donationId);
  if (error) throw error;
}

export async function deleteDonationInSupabase(donationId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(donationId)) return;
  const { error } = await client.from('donations').delete().eq('id', donationId);
  if (error) throw error;
}

export async function insertDonationReportInSupabase(
  report: DonationReport
): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('donation_reports')
    .insert({
      period: report.period,
      title: report.title,
      category: report.category,
      amount_used: report.amountUsed,
      description: report.description,
      report_date: report.date,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data ? String(data.id) : null;
}

export async function deleteDonationReportInSupabase(reportId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(reportId)) return;
  const { error } = await client.from('donation_reports').delete().eq('id', reportId);
  if (error) throw error;
}

// ---------- USERS & WEBSITE SETTINGS ----------
export async function updateUserInSupabase(
  userId: string,
  updates: Partial<UserProfile>
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(userId)) return;
  const payload: Record<string, unknown> = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.role !== undefined) payload.role = updates.role;
  if (updates.puskesmas !== undefined) payload.puskesmas = updates.puskesmas;
  if (updates.regency !== undefined) payload.regency = updates.regency;
  if (updates.province !== undefined) payload.province = updates.province;
  if (updates.bio !== undefined) payload.bio = updates.bio;
  if (updates.active !== undefined) payload.active = updates.active;
  const { error } = await client.from('users').update(payload).eq('id', userId);
  if (error) throw error;
}

export async function upsertWebsiteSettingsInSupabase(
  settings: Partial<WebsiteSettings>
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const payload: Record<string, unknown> = { id: 'default' };
  if (settings.siteName !== undefined) payload.site_name = settings.siteName;
  if (settings.tagline !== undefined) payload.tagline = settings.tagline;
  if (settings.googleDriveFolderId !== undefined)
    payload.google_drive_folder_id = settings.googleDriveFolderId;
  if (settings.googleDriveFolderUrl !== undefined)
    payload.google_drive_folder_url = settings.googleDriveFolderUrl;
  if (settings.qrisImageUrl !== undefined) payload.qris_image_url = settings.qrisImageUrl;
  if (settings.bankName !== undefined) payload.bank_name = settings.bankName;
  if (settings.accountNumber !== undefined) payload.account_number = settings.accountNumber;
  if (settings.accountHolder !== undefined) payload.account_holder = settings.accountHolder;
  if (settings.donationNote !== undefined) payload.donation_note = settings.donationNote;
  if (settings.contactEmail !== undefined) payload.contact_email = settings.contactEmail;
  if (settings.contactWhatsapp !== undefined) payload.contact_whatsapp = settings.contactWhatsapp;
  const { error } = await client.from('website_settings').upsert(payload, { onConflict: 'id' });
  if (error) throw error;
}

// ---------- ATOMIC COUNTERS ----------
export async function recordDocumentDownloadInSupabase(docId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(docId)) return;
  await client.rpc('increment_document_download', { doc_id: docId });
}

export async function recordArticleViewInSupabase(articleId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(articleId)) return;
  await client.rpc('increment_article_views', { article_id: articleId });
}

export async function recordMediaDownloadInSupabase(mediaId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !isUuid(mediaId)) return;
  await client.rpc('increment_media_download', { media_id: mediaId });
}

// ---------- SUPABASE AUTH & USER PROFILES ----------
function mapUserFromDb(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    name: String(row.name ?? 'Pengguna'),
    email: String(row.email ?? ''),
    role: (row.role as UserProfile['role']) || 'anggota',
    puskesmas: String(row.puskesmas ?? ''),
    regency: String(row.regency ?? ''),
    province: String(row.province ?? ''),
    bio: row.bio ? String(row.bio) : undefined,
    active: row.active === undefined ? true : Boolean(row.active),
    joinedAt: String(row.joined_at ?? ''),
  };
}

export async function fetchUserProfileFromSupabase(userId: string): Promise<UserProfile | null> {
  const client = getSupabaseClient();
  if (!client || !isUuid(userId)) return null;
  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return mapUserFromDb(data);
}

export async function fetchAllUsersFromSupabase(): Promise<UserProfile[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapUserFromDb);
}

/**
 * Safely calls the locked server RPC bootstrap_first_admin().
 * Only promotes the signed-in user to 'administrator' when zero active admins exist in public.users.
 */
export async function bootstrapFirstAdminInSupabase(): Promise<UserProfile['role'] | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client.rpc('bootstrap_first_admin');
    if (error || typeof data !== 'string') return null;
    if (data === 'administrator' || data === 'editor' || data === 'anggota') {
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

export async function signInWithSupabase(
  email: string,
  password: string
): Promise<{ ok: boolean; profile?: UserProfile; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      error: 'Koneksi Supabase belum aktif. Pastikan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY telah terpasang.',
    };
  }

  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error || !data.user) {
    const msg = error?.message || 'Gagal masuk.';
    if (msg.toLowerCase().includes('invalid login credentials')) {
      return { ok: false, error: 'Email atau kata sandi Supabase salah.' };
    }
    if (msg.toLowerCase().includes('email not confirmed')) {
      return {
        ok: false,
        error: 'Email belum dikonfirmasi. Silakan cek kotak masuk email atau aktifkan akun di Supabase Authentication.',
      };
    }
    return { ok: false, error: msg };
  }

  let profile = await fetchUserProfileFromSupabase(data.user.id);
  if (!profile || profile.role !== 'administrator') {
    const promotedRole = await bootstrapFirstAdminInSupabase();
    if (promotedRole === 'administrator') {
      profile = await fetchUserProfileFromSupabase(data.user.id);
    }
  }
  if (!profile) {
    profile = {
      id: data.user.id,
      name: String(
        (data.user.user_metadata as Record<string, unknown> | undefined)?.name ||
          data.user.email?.split('@')[0] ||
          'Pengguna'
      ),
      email: data.user.email || email.trim().toLowerCase(),
      role: 'anggota',
      puskesmas: String(
        (data.user.user_metadata as Record<string, unknown> | undefined)?.puskesmas || ''
      ),
      regency: String(
        (data.user.user_metadata as Record<string, unknown> | undefined)?.regency || ''
      ),
      province: String(
        (data.user.user_metadata as Record<string, unknown> | undefined)?.province || ''
      ),
      active: true,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
  }

  if (!profile.active) {
    await client.auth.signOut();
    return { ok: false, error: 'Akun Anda sedang dinonaktifkan oleh Administrator.' };
  }

  return { ok: true, profile };
}

export async function signUpWithSupabase(input: {
  name: string;
  email: string;
  password: string;
  puskesmas: string;
  regency: string;
  province: string;
}): Promise<{
  ok: boolean;
  needsEmailConfirmation?: boolean;
  profile?: UserProfile;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      error: 'Koneksi Supabase belum aktif. Pastikan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY telah terpasang.',
    };
  }

  const normalized = input.email.trim().toLowerCase();
  const { data, error } = await client.auth.signUp({
    email: normalized,
    password: input.password,
    options: {
      data: {
        name: input.name.trim(),
        puskesmas: input.puskesmas.trim(),
        regency: input.regency.trim(),
        province: input.province.trim(),
      },
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data.session || !data.user) {
    return { ok: true, needsEmailConfirmation: true };
  }

  const profile = (await fetchUserProfileFromSupabase(data.user.id)) || {
    id: data.user.id,
    name: input.name.trim(),
    email: normalized,
    role: 'anggota',
    puskesmas: input.puskesmas.trim(),
    regency: input.regency.trim(),
    province: input.province.trim(),
    active: true,
    joinedAt: new Date().toISOString().slice(0, 10),
  };

  return { ok: true, profile };
}

export async function signOutFromSupabase(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

// ---------- SUPER ADMIN SERVER API HELPERS (Uses Bearer JWT) ----------
async function getSupabaseBearerToken(): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session?.access_token || null;
}

export async function fetchAdminUsersApiStatus(): Promise<{
  ok: boolean;
  adminApiConfigured: boolean;
  users?: UserProfile[];
  error?: string;
}> {
  const token = await getSupabaseBearerToken();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch('/api/admin/users', {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  const json = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    adminApiConfigured?: boolean;
    users?: UserProfile[];
    error?: string;
  };
  return {
    ok: Boolean(json.ok && res.ok),
    adminApiConfigured: Boolean(json.adminApiConfigured),
    users: Array.isArray(json.users) ? json.users : undefined,
    error: json.error,
  };
}

export async function adminCreateUserViaApi(input: {
  name: string;
  email: string;
  password: string;
  role: UserProfile['role'];
  puskesmas: string;
  regency: string;
  province: string;
}): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
  const token = await getSupabaseBearerToken();
  if (!token) {
    return { ok: false, error: 'Sesi login Super Admin tidak aktif. Silakan masuk ulang.' };
  }
  const res = await fetch('/api/admin/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });
  const json = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    user?: UserProfile;
    error?: string;
  };
  if (!res.ok || !json.ok || !json.user) {
    return { ok: false, error: json.error || 'Gagal menambahkan pengguna ke Supabase.' };
  }
  return { ok: true, user: json.user };
}

export async function adminUpdateUserViaApi(
  userId: string,
  updates: Partial<Pick<UserProfile, 'name' | 'role' | 'puskesmas' | 'regency' | 'province' | 'active'>>
): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
  const token = await getSupabaseBearerToken();
  if (!token) {
    return { ok: false, error: 'Sesi login Super Admin tidak aktif. Silakan masuk ulang.' };
  }
  const res = await fetch('/api/admin/users', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ userId, ...updates }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    user?: UserProfile;
    error?: string;
  };
  if (!res.ok || !json.ok || !json.user) {
    return { ok: false, error: json.error || 'Gagal memperbarui data pengguna.' };
  }
  return { ok: true, user: json.user };
}

export async function adminDeleteUserViaApi(
  userId: string
): Promise<{ ok: boolean; error?: string }> {
  const token = await getSupabaseBearerToken();
  if (!token) {
    return { ok: false, error: 'Sesi login Super Admin tidak aktif. Silakan masuk ulang.' };
  }
  const res = await fetch(`/api/admin/users?userId=${encodeURIComponent(userId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const json = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
  };
  if (!res.ok || !json.ok) {
    return { ok: false, error: json.error || 'Gagal menghapus pengguna dari Supabase.' };
  }
  return { ok: true };
}

export async function adminResetUserPasswordViaApi(
  userId: string,
  newPassword: string
): Promise<{ ok: boolean; message?: string; error?: string }> {
  const token = await getSupabaseBearerToken();
  if (!token) {
    return { ok: false, error: 'Sesi login Super Admin tidak aktif. Silakan masuk ulang.' };
  }
  const res = await fetch('/api/admin/users/reset-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ userId, newPassword }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    message?: string;
    error?: string;
  };
  if (!res.ok || !json.ok) {
    return { ok: false, error: json.error || 'Gagal mereset password pengguna.' };
  }
  return { ok: true, message: json.message };
}


