'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  UserProfile,
  UserRole,
  WebsiteSettings,
} from '@/lib/types';
import { INITIAL_PORTAL_STATE } from '@/lib/seed-data';
import { getSupabaseRuntimeStatus, SupabaseRuntimeStatus } from '@/lib/supabase';
import {
  fetchPortalStateFromSupabase,
  insertDocumentInSupabase,
  recordArticleViewInSupabase,
  recordDocumentDownloadInSupabase,
  recordMediaDownloadInSupabase,
  submitDonationInSupabase,
} from '@/lib/supabase-service';

const STORAGE_KEY = 'sahabat_tpg_portal_state_v1';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface ConfirmDialogOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

interface AppStoreContextValue {
  state: PortalState;
  hydrated: boolean;
  supabaseStatus: SupabaseRuntimeStatus;
  currentUser: UserProfile | null;
  currentRole: UserRole;
  isAdmin: boolean;
  isEditorOrAdmin: boolean;
  authModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  globalSearchOpen: boolean;
  globalSearchInitialQuery: string;
  openGlobalSearch: (initialQuery?: string) => void;
  closeGlobalSearch: () => void;
  toasts: ToastItem[];
  notify: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  confirmDialog: ConfirmDialogOptions | null;
  requestConfirm: (options: ConfirmDialogOptions) => void;
  closeConfirm: () => void;

  // Auth actions
  loginWithEmail: (email: string) => { ok: boolean; error?: string };
  loginAsDemoRole: (role: 'administrator' | 'editor' | 'anggota') => void;
  registerUser: (input: {
    name: string;
    email: string;
    puskesmas: string;
    regency: string;
    province: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  updateCurrentUserProfile: (updates: Partial<Pick<UserProfile, 'name' | 'puskesmas' | 'regency' | 'province' | 'bio'>>) => void;

  // Documents CRUD & interactions
  incrementDocumentDownload: (docId: string) => void;
  addDocument: (doc: Omit<NutritionDocument, 'id' | 'downloadCount' | 'uploadDate'>) => void;
  updateDocument: (docId: string, updates: Partial<NutritionDocument>) => void;
  deleteDocument: (docId: string) => void;

  // Articles CRUD & interactions
  incrementArticleViews: (articleId: string) => void;
  addArticle: (article: Omit<NutritionArticle, 'id' | 'views' | 'publishedAt'>) => void;
  updateArticle: (articleId: string, updates: Partial<NutritionArticle>) => void;
  deleteArticle: (articleId: string) => void;

  // Educational Media CRUD & interactions
  incrementMediaDownload: (mediaId: string) => void;
  addMedia: (media: Omit<EducationalMedia, 'id' | 'downloads' | 'uploadDate'>) => void;
  updateMedia: (mediaId: string, updates: Partial<EducationalMedia>) => void;
  deleteMedia: (mediaId: string) => void;

  // Products CRUD
  addProduct: (product: Omit<NutritionProduct, 'id'>) => void;
  updateProduct: (productId: string, updates: Partial<NutritionProduct>) => void;
  deleteProduct: (productId: string) => void;

  // Community CRUD & interactions
  addDiscussion: (topic: {
    title: string;
    body: string;
    category: DiscussionTopic['category'];
    isBestPractice: boolean;
    impactMetric?: string;
  }) => boolean;
  toggleLikeDiscussion: (topicId: string) => void;
  toggleSaveDiscussion: (topicId: string) => void;
  deleteDiscussion: (topicId: string) => void;
  addComment: (topicId: string, body: string, parentId?: string) => boolean;
  deleteComment: (commentId: string) => void;
  addEvent: (event: Omit<CommunityEvent, 'id' | 'registeredUserIds'>) => void;
  deleteEvent: (eventId: string) => void;
  toggleEventRegistration: (eventId: string) => boolean;

  // Donations & Reports
  submitDonationConfirmation: (record: {
    donorName: string;
    amount: number;
    donationDate: string;
    message: string;
    proofFileName?: string;
    proofDataUrl?: string;
  }) => void;
  updateDonationStatus: (donationId: string, status: DonationRecord['status']) => void;
  deleteDonation: (donationId: string) => void;
  addDonationReport: (report: Omit<DonationReport, 'id'>) => void;
  deleteDonationReport: (reportId: string) => void;

  // Users management (Admin)
  addUserByAdmin: (user: Omit<UserProfile, 'id' | 'joinedAt'>) => void;
  updateUserByAdmin: (userId: string, updates: Partial<UserProfile>) => void;
  deleteUserByAdmin: (userId: string) => void;

  // Notifications & Settings
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  updateWebsiteSettings: (updates: Partial<WebsiteSettings>) => void;
  resetDemoData: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalSearchInitialQuery, setGlobalSearchInitialQuery] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogOptions | null>(null);

  const supabaseStatus = useMemo(() => getSupabaseRuntimeStatus(), []);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<PortalState> | null;
          if (parsed && typeof parsed === 'object') {
            setState((prev) => ({
              ...prev,
              currentUserId:
                parsed.currentUserId === null || typeof parsed.currentUserId === 'string'
                  ? parsed.currentUserId
                  : prev.currentUserId,
              users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : prev.users,
              documents: Array.isArray(parsed.documents) ? parsed.documents : prev.documents,
              articles: Array.isArray(parsed.articles) ? parsed.articles : prev.articles,
              educationalMedia: Array.isArray(parsed.educationalMedia)
                ? parsed.educationalMedia
                : prev.educationalMedia,
              products: Array.isArray(parsed.products) ? parsed.products : prev.products,
              discussions: Array.isArray(parsed.discussions) ? parsed.discussions : prev.discussions,
              comments: Array.isArray(parsed.comments) ? parsed.comments : prev.comments,
              events: Array.isArray(parsed.events) ? parsed.events : prev.events,
              regionalNetworks: Array.isArray(parsed.regionalNetworks)
                ? parsed.regionalNetworks
                : prev.regionalNetworks,
              donations: Array.isArray(parsed.donations) ? parsed.donations : prev.donations,
              donationReports: Array.isArray(parsed.donationReports)
                ? parsed.donationReports
                : prev.donationReports,
              notifications: Array.isArray(parsed.notifications)
                ? parsed.notifications
                : prev.notifications,
              settings: {
                ...prev.settings,
                ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
                totalVisits:
                  (typeof parsed.settings?.totalVisits === 'number'
                    ? parsed.settings.totalVisits
                    : prev.settings.totalVisits) + 1,
              },
            }));
          }
        }
      } catch {
        // Fallback safely to initial seed data if localStorage is unavailable or corrupted
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Ignore storage removal errors
        }
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!supabaseStatus.configured) return;
    let cancelled = false;
    fetchPortalStateFromSupabase()
      .then((remote) => {
        if (cancelled || !remote) return;
        setState((prev) => ({
          ...prev,
          ...remote,
          settings: remote.settings ? { ...prev.settings, ...remote.settings } : prev.settings,
        }));
      })
      .catch(() => {
        // Keep local fallback state cleanly if Supabase tables are not ready yet
      });
    return () => {
      cancelled = true;
    };
  }, [supabaseStatus.configured]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded gracefully
    }
  }, [state, hydrated]);

  const notify = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = makeId('toast');
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const requestConfirm = useCallback((options: ConfirmDialogOptions) => {
    setConfirmDialog(options);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  const openAuthModal = useCallback((tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const openGlobalSearch = useCallback((initialQuery = '') => {
    setGlobalSearchInitialQuery(initialQuery);
    setGlobalSearchOpen(true);
  }, []);

  const closeGlobalSearch = useCallback(() => {
    setGlobalSearchOpen(false);
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId && u.active) || null;
  }, [state.users, state.currentUserId]);

  const currentRole: UserRole = currentUser ? currentUser.role : 'pengunjung';
  const isAdmin = currentRole === 'administrator';
  const isEditorOrAdmin = currentRole === 'administrator' || currentRole === 'editor';

  // Auth
  const loginWithEmail = useCallback(
    (email: string) => {
      const normalized = email.trim().toLowerCase();
      const found = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return { ok: false, error: 'Email belum terdaftar. Silakan daftar akun baru atau pilih akun demo.' };
      }
      if (!found.active) {
        return { ok: false, error: 'Akun Anda sedang dinonaktifkan oleh Administrator.' };
      }
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      setAuthModalOpen(false);
      notify({
        type: 'success',
        title: `Selamat datang kembali, ${found.name}`,
        description: `Masuk sebagai ${found.role.toUpperCase()} (${found.puskesmas}).`,
      });
      return { ok: true };
    },
    [state.users, notify]
  );

  const loginAsDemoRole = useCallback(
    (role: 'administrator' | 'editor' | 'anggota') => {
      const found = state.users.find((u) => u.role === role && u.active);
      if (!found) return;
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      setAuthModalOpen(false);
      notify({
        type: 'success',
        title: `Masuk sebagai ${found.name}`,
        description: `Hak akses aktif: ${role === 'administrator' ? 'Administrator' : role === 'editor' ? 'Editor / Kontributor' : 'Anggota Komunitas'}.`,
      });
    },
    [state.users, notify]
  );

  const registerUser = useCallback(
    (input: { name: string; email: string; puskesmas: string; regency: string; province: string }) => {
      const normalized = input.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'Email sudah digunakan. Silakan masuk menggunakan akun tersebut.' };
      }
      const newUser: UserProfile = {
        id: makeId('usr'),
        name: input.name.trim(),
        email: normalized,
        role: 'anggota',
        puskesmas: input.puskesmas.trim(),
        regency: input.regency.trim(),
        province: input.province.trim(),
        active: true,
        joinedAt: new Date().toISOString().slice(0, 10),
        bio: 'Anggota baru komunitas Sahabat Tenaga Pelaksana Gizi.',
      };
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
        notifications: [
          {
            id: makeId('notif'),
            title: 'Selamat Bergabung di Sahabat TPG',
            message: `Akun Anda atas nama ${newUser.name} kini aktif sebagai Anggota Komunitas.`,
            createdAt: 'Baru saja',
            read: false,
            targetHref: '/komunitas',
            type: 'system',
          },
          ...prev.notifications,
        ],
      }));
      setAuthModalOpen(false);
      notify({
        type: 'success',
        title: 'Pendaftaran berhasil',
        description: 'Anda sekarang dapat membuat diskusi, berkomentar, dan mendaftar webinar.',
      });
      return { ok: true };
    },
    [state.users, notify]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify({ type: 'info', title: 'Anda telah keluar dari akun.' });
  }, [notify]);

  const updateCurrentUserProfile = useCallback(
    (updates: Partial<Pick<UserProfile, 'name' | 'puskesmas' | 'regency' | 'province' | 'bio'>>) => {
      if (!state.currentUserId) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...updates } : u)),
      }));
      notify({ type: 'success', title: 'Profil berhasil diperbarui.' });
    },
    [state.currentUserId, notify]
  );

  // Documents
  const incrementDocumentDownload = useCallback(
    (docId: string) => {
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === docId ? { ...d, downloadCount: d.downloadCount + 1 } : d
        ),
      }));
      if (supabaseStatus.configured) {
        void recordDocumentDownloadInSupabase(docId).catch(() => undefined);
      }
    },
    [supabaseStatus.configured]
  );

  const addDocument = useCallback(
    (doc: Omit<NutritionDocument, 'id' | 'downloadCount' | 'uploadDate'>) => {
      const created: NutritionDocument = {
        ...doc,
        id: makeId('doc'),
        downloadCount: 0,
        uploadDate: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        documents: [created, ...prev.documents],
        notifications: [
          {
            id: makeId('notif'),
            title: 'Dokumen Gizi Ditambahkan',
            message: created.title,
            createdAt: 'Baru saja',
            read: false,
            targetHref: '/dokumen',
            type: 'document',
          },
          ...prev.notifications,
        ],
      }));
      if (supabaseStatus.configured) {
        void insertDocumentInSupabase(created).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Dokumen berhasil disimpan.' });
    },
    [notify, supabaseStatus.configured]
  );

  const updateDocument = useCallback(
    (docId: string, updates: Partial<NutritionDocument>) => {
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) => (d.id === docId ? { ...d, ...updates } : d)),
      }));
      notify({ type: 'success', title: 'Perubahan dokumen tersimpan.' });
    },
    [notify]
  );

  const deleteDocument = useCallback(
    (docId: string) => {
      setState((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== docId),
      }));
      notify({ type: 'info', title: 'Dokumen telah dihapus.' });
    },
    [notify]
  );

  // Articles
  const incrementArticleViews = useCallback(
    (articleId: string) => {
      setState((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => (a.id === articleId ? { ...a, views: a.views + 1 } : a)),
      }));
      if (supabaseStatus.configured) {
        void recordArticleViewInSupabase(articleId).catch(() => undefined);
      }
    },
    [supabaseStatus.configured]
  );

  const addArticle = useCallback(
    (article: Omit<NutritionArticle, 'id' | 'views' | 'publishedAt'>) => {
      const created: NutritionArticle = {
        ...article,
        id: makeId('art'),
        views: 1,
        publishedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        articles: [created, ...prev.articles],
      }));
      notify({
        type: 'success',
        title: created.status === 'published' ? 'Artikel berhasil dipublikasikan.' : 'Draft artikel disimpan.',
      });
    },
    [notify]
  );

  const updateArticle = useCallback(
    (articleId: string, updates: Partial<NutritionArticle>) => {
      setState((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => (a.id === articleId ? { ...a, ...updates } : a)),
      }));
      notify({ type: 'success', title: 'Artikel berhasil diperbarui.' });
    },
    [notify]
  );

  const deleteArticle = useCallback(
    (articleId: string) => {
      setState((prev) => ({
        ...prev,
        articles: prev.articles.filter((a) => a.id !== articleId),
      }));
      notify({ type: 'info', title: 'Artikel telah dihapus.' });
    },
    [notify]
  );

  // Educational Media
  const incrementMediaDownload = useCallback(
    (mediaId: string) => {
      setState((prev) => ({
        ...prev,
        educationalMedia: prev.educationalMedia.map((m) =>
          m.id === mediaId ? { ...m, downloads: m.downloads + 1 } : m
        ),
      }));
      if (supabaseStatus.configured) {
        void recordMediaDownloadInSupabase(mediaId).catch(() => undefined);
      }
    },
    [supabaseStatus.configured]
  );

  const addMedia = useCallback(
    (media: Omit<EducationalMedia, 'id' | 'downloads' | 'uploadDate'>) => {
      const created: EducationalMedia = {
        ...media,
        id: makeId('med'),
        downloads: 0,
        uploadDate: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        educationalMedia: [created, ...prev.educationalMedia],
      }));
      notify({ type: 'success', title: 'Media edukasi berhasil ditambahkan.' });
    },
    [notify]
  );

  const updateMedia = useCallback(
    (mediaId: string, updates: Partial<EducationalMedia>) => {
      setState((prev) => ({
        ...prev,
        educationalMedia: prev.educationalMedia.map((m) => (m.id === mediaId ? { ...m, ...updates } : m)),
      }));
      notify({ type: 'success', title: 'Media edukasi berhasil diperbarui.' });
    },
    [notify]
  );

  const deleteMedia = useCallback(
    (mediaId: string) => {
      setState((prev) => ({
        ...prev,
        educationalMedia: prev.educationalMedia.filter((m) => m.id !== mediaId),
      }));
      notify({ type: 'info', title: 'Media edukasi telah dihapus.' });
    },
    [notify]
  );

  // Products
  const addProduct = useCallback(
    (product: Omit<NutritionProduct, 'id'>) => {
      const created: NutritionProduct = { ...product, id: makeId('prd') };
      setState((prev) => ({
        ...prev,
        products: [created, ...prev.products],
      }));
      notify({ type: 'success', title: 'Produk baru berhasil ditambahkan ke katalog.' });
    },
    [notify]
  );

  const updateProduct = useCallback(
    (productId: string, updates: Partial<NutritionProduct>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, ...updates } : p)),
      }));
      notify({ type: 'success', title: 'Data produk & tautan pembelian berhasil diperbarui.' });
    },
    [notify]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      }));
      notify({ type: 'info', title: 'Produk telah dihapus dari katalog.' });
    },
    [notify]
  );

  // Community
  const addDiscussion = useCallback(
    (topic: {
      title: string;
      body: string;
      category: DiscussionTopic['category'];
      isBestPractice: boolean;
      impactMetric?: string;
    }) => {
      if (!currentUser) {
        openAuthModal('login');
        notify({ type: 'info', title: 'Silakan masuk terlebih dahulu untuk membuat topik diskusi.' });
        return false;
      }
      const created: DiscussionTopic = {
        id: makeId('disc'),
        title: topic.title.trim(),
        body: topic.body.trim(),
        category: topic.category,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorPuskesmas: currentUser.puskesmas,
        province: currentUser.province,
        createdAt: new Date().toISOString(),
        likes: 1,
        likedByIds: [currentUser.id],
        savedByIds: [],
        isBestPractice: topic.isBestPractice,
        impactMetric: topic.impactMetric?.trim() || undefined,
        status: 'active',
      };
      setState((prev) => ({
        ...prev,
        discussions: [created, ...prev.discussions],
      }));
      notify({
        type: 'success',
        title: topic.isBestPractice ? 'Praktik baik berhasil dibagikan!' : 'Topik diskusi berhasil dibuat!',
      });
      return true;
    },
    [currentUser, openAuthModal, notify]
  );

  const toggleLikeDiscussion = useCallback(
    (topicId: string) => {
      const actorId = currentUser?.id || 'guest-browser';
      setState((prev) => ({
        ...prev,
        discussions: prev.discussions.map((d) => {
          if (d.id !== topicId) return d;
          const alreadyLiked = d.likedByIds.includes(actorId);
          return {
            ...d,
            likes: alreadyLiked ? Math.max(0, d.likes - 1) : d.likes + 1,
            likedByIds: alreadyLiked
              ? d.likedByIds.filter((id) => id !== actorId)
              : [...d.likedByIds, actorId],
          };
        }),
      }));
    },
    [currentUser]
  );

  const toggleSaveDiscussion = useCallback(
    (topicId: string) => {
      const actorId = currentUser?.id || 'guest-browser';
      setState((prev) => ({
        ...prev,
        discussions: prev.discussions.map((d) => {
          if (d.id !== topicId) return d;
          const alreadySaved = d.savedByIds.includes(actorId);
          return {
            ...d,
            savedByIds: alreadySaved
              ? d.savedByIds.filter((id) => id !== actorId)
              : [...d.savedByIds, actorId],
          };
        }),
      }));
      notify({ type: 'info', title: 'Status simpan diskusi diperbarui.' });
    },
    [currentUser, notify]
  );

  const deleteDiscussion = useCallback(
    (topicId: string) => {
      setState((prev) => ({
        ...prev,
        discussions: prev.discussions.filter((d) => d.id !== topicId),
        comments: prev.comments.filter((c) => c.topicId !== topicId),
      }));
      notify({ type: 'info', title: 'Topik diskusi telah dihapus.' });
    },
    [notify]
  );

  const addComment = useCallback(
    (topicId: string, body: string, parentId?: string) => {
      if (!currentUser) {
        openAuthModal('login');
        notify({ type: 'info', title: 'Masuk sebagai anggota untuk mengirim komentar atau balasan.' });
        return false;
      }
      const created: DiscussionComment = {
        id: makeId('cmt'),
        topicId,
        parentId,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorPuskesmas: currentUser.puskesmas,
        body: body.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        comments: [...prev.comments, created],
      }));
      notify({ type: 'success', title: parentId ? 'Balasan komentar terkirim.' : 'Komentar berhasil ditambahkan.' });
      return true;
    },
    [currentUser, openAuthModal, notify]
  );

  const deleteComment = useCallback(
    (commentId: string) => {
      setState((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId && c.parentId !== commentId),
      }));
      notify({ type: 'info', title: 'Komentar telah dihapus.' });
    },
    [notify]
  );

  const addEvent = useCallback(
    (event: Omit<CommunityEvent, 'id' | 'registeredUserIds'>) => {
      const created: CommunityEvent = { ...event, id: makeId('evt'), registeredUserIds: [] };
      setState((prev) => ({
        ...prev,
        events: [created, ...prev.events],
      }));
      notify({ type: 'success', title: 'Agenda kegiatan berhasil dipublikasikan.' });
    },
    [notify]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== eventId),
      }));
      notify({ type: 'info', title: 'Agenda kegiatan dihapus.' });
    },
    [notify]
  );

  const toggleEventRegistration = useCallback(
    (eventId: string) => {
      if (!currentUser) {
        openAuthModal('login');
        notify({ type: 'info', title: 'Silakan masuk terlebih dahulu untuk mendaftar kegiatan.' });
        return false;
      }
      let registeredNow = false;
      setState((prev) => ({
        ...prev,
        events: prev.events.map((evt) => {
          if (evt.id !== eventId) return evt;
          const exists = evt.registeredUserIds.includes(currentUser.id);
          registeredNow = !exists;
          return {
            ...evt,
            registeredUserIds: exists
              ? evt.registeredUserIds.filter((id) => id !== currentUser.id)
              : [...evt.registeredUserIds, currentUser.id],
          };
        }),
      }));
      notify({
        type: 'success',
        title: registeredNow ? 'Berhasil mendaftar kegiatan!' : 'Pendaftaran kegiatan dibatalkan.',
      });
      return true;
    },
    [currentUser, openAuthModal, notify]
  );

  // Donations
  const submitDonationConfirmation = useCallback(
    (record: {
      donorName: string;
      amount: number;
      donationDate: string;
      message: string;
      proofFileName?: string;
      proofDataUrl?: string;
    }) => {
      const created: DonationRecord = {
        id: makeId('don'),
        donorName: record.donorName.trim(),
        amount: record.amount,
        donationDate: record.donationDate,
        message: record.message.trim(),
        proofFileName: record.proofFileName,
        proofDataUrl: record.proofDataUrl,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        donations: [created, ...prev.donations],
        notifications: [
          {
            id: makeId('notif'),
            title: 'Konfirmasi Donasi Baru',
            message: `${created.donorName} mengirimkan konfirmasi donasi sebesar Rp ${created.amount.toLocaleString('id-ID')}.`,
            createdAt: 'Baru saja',
            read: false,
            targetHref: '/admin',
            type: 'donation',
          },
          ...prev.notifications,
        ],
      }));
      if (supabaseStatus.configured) {
        void submitDonationInSupabase(created).catch(() => undefined);
      }
      notify({
        type: 'success',
        title: 'Konfirmasi donasi diterima',
        description: 'Terima kasih atas dukungan Anda! Tim Administrator akan segera memverifikasi bukti transfer.',
      });
    },
    [notify, supabaseStatus.configured]
  );

  const updateDonationStatus = useCallback(
    (donationId: string, status: DonationRecord['status']) => {
      setState((prev) => ({
        ...prev,
        donations: prev.donations.map((d) => (d.id === donationId ? { ...d, status } : d)),
      }));
      notify({
        type: status === 'verified' ? 'success' : 'info',
        title:
          status === 'verified'
            ? 'Donasi telah diverifikasi & tampil di papan transparansi.'
            : status === 'rejected'
              ? 'Status donasi ditandai ditolak.'
              : 'Status donasi dikembalikan ke menunggu.',
      });
    },
    [notify]
  );

  const deleteDonation = useCallback(
    (donationId: string) => {
      setState((prev) => ({
        ...prev,
        donations: prev.donations.filter((d) => d.id !== donationId),
      }));
      notify({ type: 'info', title: 'Catatan donasi dihapus.' });
    },
    [notify]
  );

  const addDonationReport = useCallback(
    (report: Omit<DonationReport, 'id'>) => {
      const created: DonationReport = { ...report, id: makeId('rep') };
      setState((prev) => ({
        ...prev,
        donationReports: [created, ...prev.donationReports],
      }));
      notify({ type: 'success', title: 'Laporan penggunaan donasi berhasil dipublikasikan.' });
    },
    [notify]
  );

  const deleteDonationReport = useCallback(
    (reportId: string) => {
      setState((prev) => ({
        ...prev,
        donationReports: prev.donationReports.filter((r) => r.id !== reportId),
      }));
      notify({ type: 'info', title: 'Laporan penggunaan donasi dihapus.' });
    },
    [notify]
  );

  // Users Admin
  const addUserByAdmin = useCallback(
    (user: Omit<UserProfile, 'id' | 'joinedAt'>) => {
      const created: UserProfile = {
        ...user,
        id: makeId('usr'),
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        users: [created, ...prev.users],
      }));
      notify({ type: 'success', title: `Pengguna ${created.name} berhasil ditambahkan.` });
    },
    [notify]
  );

  const updateUserByAdmin = useCallback(
    (userId: string, updates: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
      }));
      notify({ type: 'success', title: 'Data pengguna berhasil diperbarui.' });
    },
    [notify]
  );

  const deleteUserByAdmin = useCallback(
    (userId: string) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
        currentUserId: prev.currentUserId === userId ? null : prev.currentUserId,
      }));
      notify({ type: 'info', title: 'Akun pengguna dihapus.' });
    },
    [notify]
  );

  // Notifications & Settings
  const markNotificationRead = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updateWebsiteSettings = useCallback(
    (updates: Partial<WebsiteSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      notify({ type: 'success', title: 'Pengaturan website & kanal pembayaran berhasil disimpan.' });
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_PORTAL_STATE);
    notify({ type: 'info', title: 'Data demonstrasi dikembalikan ke kondisi awal.' });
  }, [notify]);

  const value: AppStoreContextValue = {
    state,
    hydrated,
    supabaseStatus,
    currentUser,
    currentRole,
    isAdmin,
    isEditorOrAdmin,
    authModalOpen,
    authModalTab,
    openAuthModal,
    closeAuthModal,
    globalSearchOpen,
    globalSearchInitialQuery,
    openGlobalSearch,
    closeGlobalSearch,
    toasts,
    notify,
    dismissToast,
    confirmDialog,
    requestConfirm,
    closeConfirm,
    loginWithEmail,
    loginAsDemoRole,
    registerUser,
    logout,
    updateCurrentUserProfile,
    incrementDocumentDownload,
    addDocument,
    updateDocument,
    deleteDocument,
    incrementArticleViews,
    addArticle,
    updateArticle,
    deleteArticle,
    incrementMediaDownload,
    addMedia,
    updateMedia,
    deleteMedia,
    addProduct,
    updateProduct,
    deleteProduct,
    addDiscussion,
    toggleLikeDiscussion,
    toggleSaveDiscussion,
    deleteDiscussion,
    addComment,
    deleteComment,
    addEvent,
    deleteEvent,
    toggleEventRegistration,
    submitDonationConfirmation,
    updateDonationStatus,
    deleteDonation,
    addDonationReport,
    deleteDonationReport,
    addUserByAdmin,
    updateUserByAdmin,
    deleteUserByAdmin,
    markNotificationRead,
    markAllNotificationsRead,
    updateWebsiteSettings,
    resetDemoData,
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
