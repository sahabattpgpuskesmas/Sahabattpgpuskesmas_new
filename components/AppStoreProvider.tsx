'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  ToolkitConfig,
  UserProfile,
  UserRole,
  WebsiteSettings,
} from '@/lib/types';
import { INITIAL_PORTAL_STATE } from '@/lib/seed-data';
import { DEFAULT_TOOLKIT_CONFIG } from '@/lib/toolkit-tools';
import {
  getSupabaseClient,
  getSupabaseRuntimeStatus,
  setSupabaseRuntimeConfig,
  SupabasePublicConfig,
  SupabaseRuntimeStatus,
} from '@/lib/supabase';
import {
  adminCreateUserViaApi,
  adminDeleteUserViaApi,
  adminResetUserPasswordViaApi,
  adminUpdateUserViaApi,
  bootstrapFirstAdminInSupabase,
  deleteArticleInSupabase,
  deleteCommentInSupabase,
  deleteDiscussionInSupabase,
  deleteDocumentInSupabase,
  deleteDonationInSupabase,
  deleteDonationReportInSupabase,
  deleteEventInSupabase,
  deleteMasterItemInSupabase,
  deleteMediaInSupabase,
  deleteProductInSupabase,
  fetchAllUsersFromSupabase,
  fetchPortalStateFromSupabase,
  fetchUserProfileFromSupabase,
  insertArticleInSupabase,
  insertCommentInSupabase,
  insertDiscussionInSupabase,
  insertDocumentInSupabase,
  insertDonationReportInSupabase,
  insertEventInSupabase,
  insertMasterItemInSupabase,
  insertMediaInSupabase,
  insertProductInSupabase,
  recordArticleViewInSupabase,
  recordDocumentDownloadInSupabase,
  recordMediaDownloadInSupabase,
  signInWithSupabase,
  signOutFromSupabase,
  signUpWithSupabase,
  submitDonationInSupabase,
  updateArticleInSupabase,
  updateDocumentInSupabase,
  updateDonationStatusInSupabase,
  updateEventInSupabase,
  updateMasterItemInSupabase,
  updateMediaInSupabase,
  updateProductInSupabase,
  updateUserInSupabase,
  upsertWebsiteSettingsInSupabase,
} from '@/lib/supabase-service';
import { downloadEducationalMedia, downloadNutritionDocument } from '@/lib/download-helper';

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
  pendingDownloadDoc: NutritionDocument | null;
  pendingDownloadMedia: EducationalMedia | null;
  requestDocumentDownload: (doc: NutritionDocument) => void;
  requestMediaDownload: (media: EducationalMedia) => void;
  closeDownloadModal: () => void;
  confirmFreeDocumentDownload: () => void;
  confirmFreeMediaDownload: () => void;
  toasts: ToastItem[];
  notify: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  confirmDialog: ConfirmDialogOptions | null;
  requestConfirm: (options: ConfirmDialogOptions) => void;
  closeConfirm: () => void;

  // Auth actions (Supabase Auth)
  loginWithEmail: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; role?: UserProfile['role']; error?: string }>;
  registerUser: (input: {
    name: string;
    email: string;
    password: string;
    puskesmas: string;
    regency: string;
    province: string;
  }) => Promise<{ ok: boolean; needsEmailConfirmation?: boolean; error?: string }>;
  logout: () => void;
  refreshCurrentUserProfile: () => Promise<UserProfile['role'] | null>;
  updateCurrentUserProfile: (updates: Partial<Pick<UserProfile, 'name' | 'puskesmas' | 'regency' | 'province' | 'bio'>>) => void;

  // Master Data CRUD (Admin)
  addProgramCategory: (input: { name: string; description?: string; active?: boolean }) => void;
  updateProgramCategory: (id: string, updates: Partial<MasterItem>) => void;
  deleteProgramCategory: (id: string) => void;
  addDocumentType: (input: { name: string; description?: string; active?: boolean }) => void;
  updateDocumentType: (id: string, updates: Partial<MasterItem>) => void;
  deleteDocumentType: (id: string) => void;
  addMediaCategory: (input: { name: string; description?: string; active?: boolean }) => void;
  updateMediaCategory: (id: string, updates: Partial<MasterItem>) => void;
  deleteMediaCategory: (id: string) => void;
  addProductCategory: (input: { name: string; description?: string; active?: boolean }) => void;
  updateProductCategory: (id: string, updates: Partial<MasterItem>) => void;
  deleteProductCategory: (id: string) => void;
  addArticleCategory: (input: { name: string; description?: string; active?: boolean }) => void;
  updateArticleCategory: (id: string, updates: Partial<MasterItem>) => void;
  deleteArticleCategory: (id: string) => void;
  refreshFromSupabase: () => Promise<boolean>;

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
  updateEvent: (eventId: string, updates: Partial<CommunityEvent>) => void;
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
  addUserByAdmin: (
    user: Omit<UserProfile, 'id' | 'joinedAt'> & { password: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  updateUserByAdmin: (userId: string, updates: Partial<UserProfile>) => Promise<{ ok: boolean; error?: string }>;
  deleteUserByAdmin: (userId: string) => Promise<{ ok: boolean; error?: string }>;
  resetUserPasswordByAdmin: (
    userId: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;

  // Notifications & Settings
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  updateWebsiteSettings: (updates: Partial<WebsiteSettings>) => void;
  updateToolkitConfig: (config: ToolkitConfig) => void;
  resetToolkitConfig: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function upsertUserProfile(list: UserProfile[], profile: UserProfile): UserProfile[] {
  const exists = list.some((u) => u.id === profile.id);
  if (exists) {
    return list.map((u) => (u.id === profile.id ? profile : u));
  }
  return [profile, ...list];
}

export function AppStoreProvider({
  children,
  initialSupabaseConfig,
}: {
  children: React.ReactNode;
  initialSupabaseConfig?: SupabasePublicConfig;
}) {
  const [state, setState] = useState<PortalState>(INITIAL_PORTAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalSearchInitialQuery, setGlobalSearchInitialQuery] = useState('');
  const [pendingDownloadDoc, setPendingDownloadDoc] = useState<NutritionDocument | null>(null);
  const [pendingDownloadMedia, setPendingDownloadMedia] = useState<EducationalMedia | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogOptions | null>(null);

  const initialUrl = initialSupabaseConfig?.url || '';
  const initialKey = initialSupabaseConfig?.anonKey || '';

  const supabaseStatus = useMemo(
    () =>
      getSupabaseRuntimeStatus(
        initialUrl || initialKey ? { url: initialUrl, anonKey: initialKey } : undefined
      ),
    [initialUrl, initialKey]
  );

  useEffect(() => {
    if (initialUrl || initialKey) {
      setSupabaseRuntimeConfig({ url: initialUrl, anonKey: initialKey });
    }
  }, [initialUrl, initialKey]);

  useEffect(() => {
    const RELOAD_KEY = 'sahabat_tpg_chunk_reload_at';
    const tryReloadOnce = (reason: unknown) => {
      const msg =
        reason instanceof Error
          ? `${reason.name}: ${reason.message}`
          : typeof reason === 'string'
            ? reason
            : '';
      if (!msg.includes('ChunkLoadError') && !msg.includes('Loading chunk')) return;
      try {
        const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || '0');
        if (Date.now() - last < 15000) return;
        window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
      } catch {
        // Ignore storage errors inside restricted iframes
      }
    };

    const onError = (event: ErrorEvent) => tryReloadOnce(event.error || event.message);
    const onRejection = (event: PromiseRejectionEvent) => tryReloadOnce(event.reason);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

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
              currentUserId: supabaseStatus.configured
                ? prev.currentUserId
                : parsed.currentUserId === null || typeof parsed.currentUserId === 'string'
                  ? parsed.currentUserId
                  : prev.currentUserId,
              users: supabaseStatus.configured
                ? prev.users
                : Array.isArray(parsed.users) && parsed.users.length > 0
                  ? parsed.users
                  : prev.users,
              programCategories:
                Array.isArray(parsed.programCategories) && parsed.programCategories.length > 0
                  ? parsed.programCategories
                  : prev.programCategories,
              documentTypes:
                Array.isArray(parsed.documentTypes) && parsed.documentTypes.length > 0
                  ? parsed.documentTypes
                  : prev.documentTypes,
              mediaCategories:
                Array.isArray(parsed.mediaCategories) && parsed.mediaCategories.length > 0
                  ? parsed.mediaCategories
                  : prev.mediaCategories,
              productCategories:
                Array.isArray(parsed.productCategories) && parsed.productCategories.length > 0
                  ? parsed.productCategories
                  : prev.productCategories,
              articleCategories:
                Array.isArray(parsed.articleCategories) && parsed.articleCategories.length > 0
                  ? parsed.articleCategories
                  : prev.articleCategories,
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
              toolkitConfig:
                parsed.toolkitConfig && Array.isArray(parsed.toolkitConfig.categories)
                  ? parsed.toolkitConfig
                  : prev.toolkitConfig || DEFAULT_TOOLKIT_CONFIG,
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
  }, [supabaseStatus.configured]);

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
        // Keep current state cleanly if Supabase tables are empty or unavailable
      });
    return () => {
      cancelled = true;
    };
  }, [supabaseStatus.configured]);

  useEffect(() => {
    if (!supabaseStatus.configured) return;
    const client = getSupabaseClient();
    if (!client) return;
    let cancelled = false;

    const syncSessionUser = async (
      userId: string | null,
      fallbackEmail?: string,
      metadata?: Record<string, unknown>
    ) => {
      try {
        if (!userId) {
          if (!cancelled) {
            setState((prev) => (prev.currentUserId === null ? prev : { ...prev, currentUserId: null }));
          }
          return;
        }

        let fetched = await fetchUserProfileFromSupabase(userId).catch(() => null);
        if (!fetched || fetched.role !== 'administrator') {
          const promotedRole = await bootstrapFirstAdminInSupabase();
          if (promotedRole === 'administrator') {
            fetched = await fetchUserProfileFromSupabase(userId).catch(() => null);
          }
        }
        const profile: UserProfile = fetched || {
          id: userId,
          name: String(metadata?.name || fallbackEmail?.split('@')[0] || 'Pengguna'),
          email: fallbackEmail || '',
          role: 'anggota',
          puskesmas: String(metadata?.puskesmas || ''),
          regency: String(metadata?.regency || ''),
          province: String(metadata?.province || ''),
          active: true,
          joinedAt: new Date().toISOString().slice(0, 10),
        };

        if (cancelled) return;

        if (!profile.active) {
          await client.auth.signOut().catch(() => undefined);
          if (!cancelled) {
            setState((prev) => ({ ...prev, currentUserId: null }));
          }
          return;
        }

        let allUsers: UserProfile[] | null = null;
        if (profile.role === 'administrator') {
          allUsers = await fetchAllUsersFromSupabase().catch(() => null);
        }
        if (cancelled) return;

        setState((prev) => ({
          ...prev,
          currentUserId: profile.id,
          users:
            allUsers && allUsers.length > 0
              ? upsertUserProfile(allUsers, profile)
              : upsertUserProfile(prev.users, profile),
        }));
      } catch {
        if (!cancelled) {
          setState((prev) => ({ ...prev, currentUserId: null }));
        }
      }
    };

    void client.auth
      .getSession()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setState((prev) => (prev.currentUserId === null ? prev : { ...prev, currentUserId: null }));
          return;
        }
        const user = data.session?.user;
        void syncSessionUser(
          user?.id ?? null,
          user?.email,
          user?.user_metadata as Record<string, unknown> | undefined
        );
      })
      .catch(() => {
        if (!cancelled) {
          setState((prev) => (prev.currentUserId === null ? prev : { ...prev, currentUserId: null }));
        }
      });

    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      void syncSessionUser(
        user?.id ?? null,
        user?.email,
        user?.user_metadata as Record<string, unknown> | undefined
      );
    });

    return () => {
      cancelled = true;
      authListener.subscription.unsubscribe();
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

  const requestDocumentDownload = useCallback((doc: NutritionDocument) => {
    setPendingDownloadMedia(null);
    setPendingDownloadDoc(doc);
  }, []);

  const requestMediaDownload = useCallback((media: EducationalMedia) => {
    setPendingDownloadDoc(null);
    setPendingDownloadMedia(media);
  }, []);

  const closeDownloadModal = useCallback(() => {
    setPendingDownloadDoc(null);
    setPendingDownloadMedia(null);
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId && u.active) || null;
  }, [state.users, state.currentUserId]);

  const currentRole: UserRole = currentUser ? currentUser.role : 'pengunjung';
  const isAdmin = currentRole === 'administrator';
  const isEditorOrAdmin = currentRole === 'administrator' || currentRole === 'editor';

  // Auth (Supabase Auth Only)
  const loginWithEmail = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; role?: UserProfile['role']; error?: string }> => {
      const result = await signInWithSupabase(email, password);
      if (!result.ok || !result.profile) {
        return { ok: false, error: result.error || 'Gagal masuk dengan akun Supabase.' };
      }
      const profile = result.profile;
      let allUsers: UserProfile[] | null = null;
      if (profile.role === 'administrator') {
        allUsers = await fetchAllUsersFromSupabase();
      }
      setState((prev) => ({
        ...prev,
        currentUserId: profile.id,
        users:
          allUsers && allUsers.length > 0
            ? upsertUserProfile(allUsers, profile)
            : upsertUserProfile(prev.users, profile),
      }));
      setAuthModalOpen(false);
      const roleLabel =
        profile.role === 'administrator'
          ? 'SUPER ADMIN'
          : profile.role === 'editor'
            ? 'EDITOR'
            : 'ANGGOTA KOMUNITAS';
      notify({
        type: 'success',
        title: `Selamat datang kembali, ${profile.name}`,
        description: `Masuk sebagai ${roleLabel}${profile.puskesmas ? ` (${profile.puskesmas})` : ''}.`,
      });
      return { ok: true, role: profile.role };
    },
    [notify]
  );

  const refreshCurrentUserProfile = useCallback(async (): Promise<UserProfile['role'] | null> => {
    const client = getSupabaseClient();
    if (!client) return null;
    try {
      const { data } = await client.auth.getUser();
      const authUser = data.user;
      if (!authUser) return null;

      let fetched = await fetchUserProfileFromSupabase(authUser.id);
      if (!fetched || fetched.role !== 'administrator') {
        const promotedRole = await bootstrapFirstAdminInSupabase();
        if (promotedRole === 'administrator') {
          fetched = await fetchUserProfileFromSupabase(authUser.id);
        }
      }
      if (!fetched) {
        return null;
      }

      let allUsers: UserProfile[] | null = null;
      if (fetched.role === 'administrator') {
        allUsers = await fetchAllUsersFromSupabase();
      }
      setState((prev) => ({
        ...prev,
        currentUserId: fetched.id,
        users:
          allUsers && allUsers.length > 0
            ? upsertUserProfile(allUsers, fetched)
            : upsertUserProfile(prev.users, fetched),
      }));
      return fetched.role;
    } catch {
      return null;
    }
  }, []);

  const registerUser = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      puskesmas: string;
      regency: string;
      province: string;
    }): Promise<{ ok: boolean; needsEmailConfirmation?: boolean; error?: string }> => {
      const result = await signUpWithSupabase(input);
      if (!result.ok) {
        return { ok: false, error: result.error || 'Pendaftaran gagal.' };
      }
      if (result.needsEmailConfirmation) {
        notify({
          type: 'info',
          title: 'Konfirmasi email diperlukan',
          description: 'Silakan periksa kotak masuk email Anda untuk mengaktifkan akun Supabase.',
        });
        return { ok: true, needsEmailConfirmation: true };
      }
      if (result.profile) {
        const profile = result.profile;
        setState((prev) => ({
          ...prev,
          users: upsertUserProfile(prev.users, profile),
          currentUserId: profile.id,
          notifications: [
            {
              id: makeId('notif'),
              title: 'Selamat Bergabung di Sahabat TPG',
              message: `Akun Anda atas nama ${profile.name} kini aktif sebagai Anggota Komunitas.`,
              createdAt: 'Baru saja',
              read: false,
              targetHref: '/komunitas',
              type: 'system',
            },
            ...prev.notifications,
          ],
        }));
      }
      setAuthModalOpen(false);
      notify({
        type: 'success',
        title: 'Pendaftaran berhasil',
        description: 'Akun Supabase Anda aktif dan dapat digunakan untuk berdiskusi.',
      });
      return { ok: true };
    },
    [notify]
  );

  const logout = useCallback(() => {
    void signOutFromSupabase();
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify({ type: 'info', title: 'Anda telah keluar dari akun.' });
  }, [notify]);

  const updateCurrentUserProfile = useCallback(
    (updates: Partial<Pick<UserProfile, 'name' | 'puskesmas' | 'regency' | 'province' | 'bio'>>) => {
      if (!state.currentUserId) return;
      const userId = state.currentUserId;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
      }));
      if (supabaseStatus.configured) {
        void updateUserInSupabase(userId, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Profil berhasil diperbarui.' });
    },
    [state.currentUserId, supabaseStatus.configured, notify]
  );

  const refreshFromSupabase = useCallback(async () => {
    if (!supabaseStatus.configured) {
      notify({
        type: 'info',
        title: 'Supabase belum dikonfigurasi',
        description: 'Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY terlebih dahulu.',
      });
      return false;
    }
    try {
      const remote = await fetchPortalStateFromSupabase();
      if (!remote) return false;
      setState((prev) => ({
        ...prev,
        ...remote,
        settings: remote.settings ? { ...prev.settings, ...remote.settings } : prev.settings,
      }));
      notify({
        type: 'success',
        title: 'Sinkronisasi Supabase berhasil',
        description: 'Seluruh data portal telah dimuat ulang dari database Supabase.',
      });
      return true;
    } catch {
      notify({
        type: 'error',
        title: 'Gagal memuat data dari Supabase',
        description: 'Pastikan schema.sql sudah dijalankan dan koneksi aktif.',
      });
      return false;
    }
  }, [supabaseStatus.configured, notify]);

  // Master Data: Program Categories & Document Types
  const addProgramCategory = useCallback(
    (input: { name: string; description?: string; active?: boolean }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      if (state.programCategories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
        notify({ type: 'error', title: `Kategori "${trimmed}" sudah ada.` });
        return;
      }
      const tempId = makeId('cat');
      const created: MasterItem = {
        id: tempId,
        name: trimmed,
        description: input.description?.trim() || '',
        active: input.active ?? true,
        sortOrder: state.programCategories.length + 1,
      };
      setState((prev) => ({
        ...prev,
        programCategories: [...prev.programCategories, created],
      }));
      if (supabaseStatus.configured) {
        void insertMasterItemInSupabase('program_categories', created)
          .then((saved) => {
            if (saved) {
              setState((prev) => ({
                ...prev,
                programCategories: prev.programCategories.map((c) =>
                  c.id === tempId ? saved : c
                ),
              }));
            }
          })
          .catch(() => {
            notify({
              type: 'info',
              title: 'Tersimpan lokal (cek izin Supabase RLS)',
              description: 'Pastikan Anda masuk sebagai Administrator Supabase.',
            });
          });
      }
      notify({ type: 'success', title: `Kategori "${trimmed}" ditambahkan.` });
    },
    [state.programCategories, supabaseStatus.configured, notify]
  );

  const updateProgramCategory = useCallback(
    (id: string, updates: Partial<MasterItem>) => {
      setState((prev) => {
        const target = prev.programCategories.find((c) => c.id === id);
        const renamed =
          target && updates.name && updates.name.trim() && updates.name.trim() !== target.name
            ? { oldName: target.name, newName: updates.name.trim() }
            : null;
        return {
          ...prev,
          programCategories: prev.programCategories.map((c) =>
            c.id === id
              ? {
                  ...c,
                  ...updates,
                  name: updates.name !== undefined ? updates.name.trim() : c.name,
                }
              : c
          ),
          documents: renamed
            ? prev.documents.map((d) =>
                d.programCategory === renamed.oldName
                  ? { ...d, programCategory: renamed.newName }
                  : d
              )
            : prev.documents,
        };
      });
      if (supabaseStatus.configured) {
        void updateMasterItemInSupabase('program_categories', id, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Master kategori program diperbarui.' });
    },
    [supabaseStatus.configured, notify]
  );

  const deleteProgramCategory = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        programCategories: prev.programCategories.filter((c) => c.id !== id),
      }));
      if (supabaseStatus.configured) {
        void deleteMasterItemInSupabase('program_categories', id).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Kategori program dihapus.' });
    },
    [supabaseStatus.configured, notify]
  );

  const addDocumentType = useCallback(
    (input: { name: string; description?: string; active?: boolean }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      if (state.documentTypes.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) {
        notify({ type: 'error', title: `Jenis dokumen "${trimmed}" sudah ada.` });
        return;
      }
      const tempId = makeId('dtype');
      const created: MasterItem = {
        id: tempId,
        name: trimmed,
        description: input.description?.trim() || '',
        active: input.active ?? true,
        sortOrder: state.documentTypes.length + 1,
      };
      setState((prev) => ({
        ...prev,
        documentTypes: [...prev.documentTypes, created],
      }));
      if (supabaseStatus.configured) {
        void insertMasterItemInSupabase('document_types', created)
          .then((saved) => {
            if (saved) {
              setState((prev) => ({
                ...prev,
                documentTypes: prev.documentTypes.map((t) => (t.id === tempId ? saved : t)),
              }));
            }
          })
          .catch(() => {
            notify({
              type: 'info',
              title: 'Tersimpan lokal (cek izin Supabase RLS)',
              description: 'Pastikan Anda masuk sebagai Administrator Supabase.',
            });
          });
      }
      notify({ type: 'success', title: `Jenis dokumen "${trimmed}" ditambahkan.` });
    },
    [state.documentTypes, supabaseStatus.configured, notify]
  );

  const updateDocumentType = useCallback(
    (id: string, updates: Partial<MasterItem>) => {
      setState((prev) => {
        const target = prev.documentTypes.find((t) => t.id === id);
        const renamed =
          target && updates.name && updates.name.trim() && updates.name.trim() !== target.name
            ? { oldName: target.name, newName: updates.name.trim() }
            : null;
        return {
          ...prev,
          documentTypes: prev.documentTypes.map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...updates,
                  name: updates.name !== undefined ? updates.name.trim() : t.name,
                }
              : t
          ),
          documents: renamed
            ? prev.documents.map((d) =>
                d.documentType === renamed.oldName
                  ? { ...d, documentType: renamed.newName }
                  : d
              )
            : prev.documents,
        };
      });
      if (supabaseStatus.configured) {
        void updateMasterItemInSupabase('document_types', id, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Master jenis dokumen diperbarui.' });
    },
    [supabaseStatus.configured, notify]
  );

  const deleteDocumentType = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        documentTypes: prev.documentTypes.filter((t) => t.id !== id),
      }));
      if (supabaseStatus.configured) {
        void deleteMasterItemInSupabase('document_types', id).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Jenis dokumen dihapus.' });
    },
    [supabaseStatus.configured, notify]
  );

  // Master Data: Media Categories
  const addMediaCategory = useCallback(
    (input: { name: string; description?: string; active?: boolean }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      if (state.mediaCategories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
        notify({ type: 'error', title: `Kategori media "${trimmed}" sudah ada.` });
        return;
      }
      const tempId = makeId('mcat');
      const created: MasterItem = {
        id: tempId,
        name: trimmed,
        description: input.description?.trim() || '',
        active: input.active ?? true,
        sortOrder: state.mediaCategories.length + 1,
      };
      setState((prev) => ({ ...prev, mediaCategories: [...prev.mediaCategories, created] }));
      if (supabaseStatus.configured) {
        void insertMasterItemInSupabase('media_categories', created)
          .then((saved) => {
            if (saved) {
              setState((prev) => ({
                ...prev,
                mediaCategories: prev.mediaCategories.map((c) => (c.id === tempId ? saved : c)),
              }));
            }
          })
          .catch(() => undefined);
      }
      notify({ type: 'success', title: `Kategori media "${trimmed}" ditambahkan.` });
    },
    [state.mediaCategories, supabaseStatus.configured, notify]
  );

  const updateMediaCategory = useCallback(
    (id: string, updates: Partial<MasterItem>) => {
      setState((prev) => {
        const target = prev.mediaCategories.find((c) => c.id === id);
        const renamed =
          target && updates.name && updates.name.trim() && updates.name.trim() !== target.name
            ? { oldName: target.name, newName: updates.name.trim() }
            : null;
        return {
          ...prev,
          mediaCategories: prev.mediaCategories.map((c) =>
            c.id === id
              ? {
                  ...c,
                  ...updates,
                  name: updates.name !== undefined ? updates.name.trim() : c.name,
                }
              : c
          ),
          educationalMedia: renamed
            ? prev.educationalMedia.map((m) =>
                m.mediaCategory === renamed.oldName ? { ...m, mediaCategory: renamed.newName } : m
              )
            : prev.educationalMedia,
        };
      });
      if (supabaseStatus.configured) {
        void updateMasterItemInSupabase('media_categories', id, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Master kategori media diperbarui.' });
    },
    [supabaseStatus.configured, notify]
  );

  const deleteMediaCategory = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        mediaCategories: prev.mediaCategories.filter((c) => c.id !== id),
      }));
      if (supabaseStatus.configured) {
        void deleteMasterItemInSupabase('media_categories', id).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Kategori media dihapus.' });
    },
    [supabaseStatus.configured, notify]
  );

  // Master Data: Product Categories
  const addProductCategory = useCallback(
    (input: { name: string; description?: string; active?: boolean }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      if (state.productCategories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
        notify({ type: 'error', title: `Kategori produk "${trimmed}" sudah ada.` });
        return;
      }
      const tempId = makeId('pcat');
      const created: MasterItem = {
        id: tempId,
        name: trimmed,
        description: input.description?.trim() || '',
        active: input.active ?? true,
        sortOrder: state.productCategories.length + 1,
      };
      setState((prev) => ({ ...prev, productCategories: [...prev.productCategories, created] }));
      if (supabaseStatus.configured) {
        void insertMasterItemInSupabase('product_categories', created)
          .then((saved) => {
            if (saved) {
              setState((prev) => ({
                ...prev,
                productCategories: prev.productCategories.map((c) => (c.id === tempId ? saved : c)),
              }));
            }
          })
          .catch(() => undefined);
      }
      notify({ type: 'success', title: `Kategori produk "${trimmed}" ditambahkan.` });
    },
    [state.productCategories, supabaseStatus.configured, notify]
  );

  const updateProductCategory = useCallback(
    (id: string, updates: Partial<MasterItem>) => {
      setState((prev) => {
        const target = prev.productCategories.find((c) => c.id === id);
        const renamed =
          target && updates.name && updates.name.trim() && updates.name.trim() !== target.name
            ? { oldName: target.name, newName: updates.name.trim() }
            : null;
        return {
          ...prev,
          productCategories: prev.productCategories.map((c) =>
            c.id === id
              ? {
                  ...c,
                  ...updates,
                  name: updates.name !== undefined ? updates.name.trim() : c.name,
                }
              : c
          ),
          products: renamed
            ? prev.products.map((p) =>
                p.category === renamed.oldName ? { ...p, category: renamed.newName } : p
              )
            : prev.products,
        };
      });
      if (supabaseStatus.configured) {
        void updateMasterItemInSupabase('product_categories', id, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Master kategori produk diperbarui.' });
    },
    [supabaseStatus.configured, notify]
  );

  const deleteProductCategory = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        productCategories: prev.productCategories.filter((c) => c.id !== id),
      }));
      if (supabaseStatus.configured) {
        void deleteMasterItemInSupabase('product_categories', id).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Kategori produk dihapus.' });
    },
    [supabaseStatus.configured, notify]
  );

  // Master Data: Article Categories
  const addArticleCategory = useCallback(
    (input: { name: string; description?: string; active?: boolean }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      if (state.articleCategories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
        notify({ type: 'error', title: `Kategori artikel "${trimmed}" sudah ada.` });
        return;
      }
      const tempId = makeId('acat');
      const created: MasterItem = {
        id: tempId,
        name: trimmed,
        description: input.description?.trim() || '',
        active: input.active ?? true,
        sortOrder: state.articleCategories.length + 1,
      };
      setState((prev) => ({ ...prev, articleCategories: [...prev.articleCategories, created] }));
      if (supabaseStatus.configured) {
        void insertMasterItemInSupabase('article_categories', created)
          .then((saved) => {
            if (saved) {
              setState((prev) => ({
                ...prev,
                articleCategories: prev.articleCategories.map((c) => (c.id === tempId ? saved : c)),
              }));
            }
          })
          .catch(() => undefined);
      }
      notify({ type: 'success', title: `Kategori artikel "${trimmed}" ditambahkan.` });
    },
    [state.articleCategories, supabaseStatus.configured, notify]
  );

  const updateArticleCategory = useCallback(
    (id: string, updates: Partial<MasterItem>) => {
      setState((prev) => {
        const target = prev.articleCategories.find((c) => c.id === id);
        const renamed =
          target && updates.name && updates.name.trim() && updates.name.trim() !== target.name
            ? { oldName: target.name, newName: updates.name.trim() }
            : null;
        return {
          ...prev,
          articleCategories: prev.articleCategories.map((c) =>
            c.id === id
              ? {
                  ...c,
                  ...updates,
                  name: updates.name !== undefined ? updates.name.trim() : c.name,
                }
              : c
          ),
          articles: renamed
            ? prev.articles.map((a) =>
                a.category === renamed.oldName ? { ...a, category: renamed.newName } : a
              )
            : prev.articles,
        };
      });
      if (supabaseStatus.configured) {
        void updateMasterItemInSupabase('article_categories', id, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Master kategori artikel diperbarui.' });
    },
    [supabaseStatus.configured, notify]
  );

  const deleteArticleCategory = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        articleCategories: prev.articleCategories.filter((c) => c.id !== id),
      }));
      if (supabaseStatus.configured) {
        void deleteMasterItemInSupabase('article_categories', id).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Kategori artikel dihapus.' });
    },
    [supabaseStatus.configured, notify]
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

  const confirmFreeDocumentDownload = useCallback(() => {
    if (!pendingDownloadDoc) return;
    const doc = pendingDownloadDoc;
    setPendingDownloadDoc(null);
    downloadNutritionDocument(doc);
    incrementDocumentDownload(doc.id);
    notify({
      type: 'success',
      title: 'Mengunduh dokumen gratis...',
      description: `${doc.title} (${doc.fileFormat})`,
    });
  }, [pendingDownloadDoc, incrementDocumentDownload, notify]);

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
        void insertDocumentInSupabase(created)
          .then((newId) => {
            if (newId) {
              setState((prev) => ({
                ...prev,
                documents: prev.documents.map((d) =>
                  d.id === created.id ? { ...d, id: newId } : d
                ),
              }));
            }
          })
          .catch(() => undefined);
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
      if (supabaseStatus.configured) {
        void updateDocumentInSupabase(docId, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Perubahan dokumen tersimpan.' });
    },
    [notify, supabaseStatus.configured]
  );

  const deleteDocument = useCallback(
    (docId: string) => {
      setState((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== docId),
      }));
      if (supabaseStatus.configured) {
        void deleteDocumentInSupabase(docId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Dokumen telah dihapus.' });
    },
    [notify, supabaseStatus.configured]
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
      if (supabaseStatus.configured) {
        void insertArticleInSupabase(created)
          .then((newId) => {
            if (newId) {
              setState((prev) => ({
                ...prev,
                articles: prev.articles.map((a) =>
                  a.id === created.id ? { ...a, id: newId } : a
                ),
              }));
            }
          })
          .catch(() => undefined);
      }
      notify({
        type: 'success',
        title: created.status === 'published' ? 'Artikel berhasil dipublikasikan.' : 'Draft artikel disimpan.',
      });
    },
    [notify, supabaseStatus.configured]
  );

  const updateArticle = useCallback(
    (articleId: string, updates: Partial<NutritionArticle>) => {
      setState((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => (a.id === articleId ? { ...a, ...updates } : a)),
      }));
      if (supabaseStatus.configured) {
        void updateArticleInSupabase(articleId, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Artikel berhasil diperbarui.' });
    },
    [notify, supabaseStatus.configured]
  );

  const deleteArticle = useCallback(
    (articleId: string) => {
      setState((prev) => ({
        ...prev,
        articles: prev.articles.filter((a) => a.id !== articleId),
      }));
      if (supabaseStatus.configured) {
        void deleteArticleInSupabase(articleId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Artikel telah dihapus.' });
    },
    [notify, supabaseStatus.configured]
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

  const confirmFreeMediaDownload = useCallback(() => {
    if (!pendingDownloadMedia) return;
    const media = pendingDownloadMedia;
    setPendingDownloadMedia(null);
    downloadEducationalMedia(media);
    incrementMediaDownload(media.id);
    notify({
      type: 'success',
      title: 'Mengunduh media edukasi gratis...',
      description: `${media.title} (${media.fileFormat})`,
    });
  }, [pendingDownloadMedia, incrementMediaDownload, notify]);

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
      if (supabaseStatus.configured) {
        void insertMediaInSupabase(created)
          .then((newId) => {
            if (newId) {
              setState((prev) => ({
                ...prev,
                educationalMedia: prev.educationalMedia.map((m) =>
                  m.id === created.id ? { ...m, id: newId } : m
                ),
              }));
            }
          })
          .catch(() => undefined);
      }
      notify({ type: 'success', title: 'Media edukasi berhasil ditambahkan.' });
    },
    [notify, supabaseStatus.configured]
  );

  const updateMedia = useCallback(
    (mediaId: string, updates: Partial<EducationalMedia>) => {
      setState((prev) => ({
        ...prev,
        educationalMedia: prev.educationalMedia.map((m) => (m.id === mediaId ? { ...m, ...updates } : m)),
      }));
      if (supabaseStatus.configured) {
        void updateMediaInSupabase(mediaId, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Media edukasi berhasil diperbarui.' });
    },
    [notify, supabaseStatus.configured]
  );

  const deleteMedia = useCallback(
    (mediaId: string) => {
      setState((prev) => ({
        ...prev,
        educationalMedia: prev.educationalMedia.filter((m) => m.id !== mediaId),
      }));
      if (supabaseStatus.configured) {
        void deleteMediaInSupabase(mediaId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Media edukasi telah dihapus.' });
    },
    [notify, supabaseStatus.configured]
  );

  // Products
  const addProduct = useCallback(
    (product: Omit<NutritionProduct, 'id'>) => {
      const created: NutritionProduct = { ...product, id: makeId('prd') };
      setState((prev) => ({
        ...prev,
        products: [created, ...prev.products],
      }));
      if (supabaseStatus.configured) {
        void insertProductInSupabase(created)
          .then((newId) => {
            if (newId) {
              setState((prev) => ({
                ...prev,
                products: prev.products.map((p) =>
                  p.id === created.id ? { ...p, id: newId } : p
                ),
              }));
            }
          })
          .catch(() => undefined);
      }
      notify({ type: 'success', title: 'Produk baru berhasil ditambahkan ke katalog.' });
    },
    [notify, supabaseStatus.configured]
  );

  const updateProduct = useCallback(
    (productId: string, updates: Partial<NutritionProduct>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, ...updates } : p)),
      }));
      if (supabaseStatus.configured) {
        void updateProductInSupabase(productId, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Data produk & tautan pembelian berhasil diperbarui.' });
    },
    [notify, supabaseStatus.configured]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      }));
      if (supabaseStatus.configured) {
        void deleteProductInSupabase(productId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Produk telah dihapus dari katalog.' });
    },
    [notify, supabaseStatus.configured]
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
      if (supabaseStatus.configured) {
        void insertDiscussionInSupabase(created).catch(() => undefined);
      }
      notify({
        type: 'success',
        title: topic.isBestPractice ? 'Praktik baik berhasil dibagikan!' : 'Topik diskusi berhasil dibuat!',
      });
      return true;
    },
    [currentUser, openAuthModal, notify, supabaseStatus.configured]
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
      if (supabaseStatus.configured) {
        void deleteDiscussionInSupabase(topicId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Topik diskusi telah dihapus.' });
    },
    [notify, supabaseStatus.configured]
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
      if (supabaseStatus.configured) {
        void insertCommentInSupabase(created).catch(() => undefined);
      }
      notify({ type: 'success', title: parentId ? 'Balasan komentar terkirim.' : 'Komentar berhasil ditambahkan.' });
      return true;
    },
    [currentUser, openAuthModal, notify, supabaseStatus.configured]
  );

  const deleteComment = useCallback(
    (commentId: string) => {
      setState((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId && c.parentId !== commentId),
      }));
      if (supabaseStatus.configured) {
        void deleteCommentInSupabase(commentId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Komentar telah dihapus.' });
    },
    [notify, supabaseStatus.configured]
  );

  const addEvent = useCallback(
    (event: Omit<CommunityEvent, 'id' | 'registeredUserIds'>) => {
      const created: CommunityEvent = { ...event, id: makeId('evt'), registeredUserIds: [] };
      setState((prev) => ({
        ...prev,
        events: [created, ...prev.events],
      }));
      if (supabaseStatus.configured) {
        void insertEventInSupabase(created).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Agenda kegiatan berhasil dipublikasikan.' });
    },
    [notify, supabaseStatus.configured]
  );

  const updateEvent = useCallback(
    (eventId: string, updates: Partial<CommunityEvent>) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? { ...e, ...updates } : e)),
      }));
      if (supabaseStatus.configured) {
        void updateEventInSupabase(eventId, updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Agenda kegiatan berhasil diperbarui.' });
    },
    [notify, supabaseStatus.configured]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== eventId),
      }));
      if (supabaseStatus.configured) {
        void deleteEventInSupabase(eventId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Agenda kegiatan dihapus.' });
    },
    [notify, supabaseStatus.configured]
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
      if (supabaseStatus.configured) {
        void updateDonationStatusInSupabase(donationId, status).catch(() => undefined);
      }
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
    [notify, supabaseStatus.configured]
  );

  const deleteDonation = useCallback(
    (donationId: string) => {
      setState((prev) => ({
        ...prev,
        donations: prev.donations.filter((d) => d.id !== donationId),
      }));
      if (supabaseStatus.configured) {
        void deleteDonationInSupabase(donationId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Catatan donasi dihapus.' });
    },
    [notify, supabaseStatus.configured]
  );

  const addDonationReport = useCallback(
    (report: Omit<DonationReport, 'id'>) => {
      const created: DonationReport = { ...report, id: makeId('rep') };
      setState((prev) => ({
        ...prev,
        donationReports: [created, ...prev.donationReports],
      }));
      if (supabaseStatus.configured) {
        void insertDonationReportInSupabase(created).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Laporan penggunaan donasi berhasil dipublikasikan.' });
    },
    [notify, supabaseStatus.configured]
  );

  const deleteDonationReport = useCallback(
    (reportId: string) => {
      setState((prev) => ({
        ...prev,
        donationReports: prev.donationReports.filter((r) => r.id !== reportId),
      }));
      if (supabaseStatus.configured) {
        void deleteDonationReportInSupabase(reportId).catch(() => undefined);
      }
      notify({ type: 'info', title: 'Laporan penggunaan donasi dihapus.' });
    },
    [notify, supabaseStatus.configured]
  );

  // Users Admin (Synced with Supabase Auth + public.users via secure server API)
  const addUserByAdmin = useCallback(
    async (
      user: Omit<UserProfile, 'id' | 'joinedAt'> & { password: string }
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!supabaseStatus.configured) {
        const msg = 'Koneksi Supabase belum aktif.';
        notify({ type: 'error', title: msg });
        return { ok: false, error: msg };
      }

      const result = await adminCreateUserViaApi({
        name: user.name,
        email: user.email,
        password: user.password,
        role: user.role,
        puskesmas: user.puskesmas,
        regency: user.regency,
        province: user.province,
      });

      if (!result.ok || !result.user) {
        const errorMsg = result.error || 'Gagal menambahkan pengguna ke Supabase.';
        notify({ type: 'error', title: 'Gagal Tambah Pengguna', description: errorMsg });
        return { ok: false, error: errorMsg };
      }

      const created = result.user;
      setState((prev) => ({
        ...prev,
        users: upsertUserProfile(prev.users, created),
      }));
      notify({
        type: 'success',
        title: `Pengguna ${created.name} berhasil ditambahkan.`,
        description: 'Akun & password tersimpan di Supabase Authentication dan public.users.',
      });
      return { ok: true };
    },
    [notify, supabaseStatus.configured]
  );

  const updateUserByAdmin = useCallback(
    async (
      userId: string,
      updates: Partial<UserProfile>
    ): Promise<{ ok: boolean; error?: string }> => {
      if (supabaseStatus.configured) {
        const apiRes = await adminUpdateUserViaApi(userId, updates);
        if (apiRes.ok && apiRes.user) {
          setState((prev) => ({
            ...prev,
            users: prev.users.map((u) => (u.id === userId ? apiRes.user! : u)),
          }));
          notify({ type: 'success', title: 'Data pengguna berhasil diperbarui di Supabase.' });
          return { ok: true };
        }
        // Fallback to direct RLS update when service role key is not yet configured
        try {
          await updateUserInSupabase(userId, updates);
          setState((prev) => ({
            ...prev,
            users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
          }));
          notify({ type: 'success', title: 'Data pengguna berhasil diperbarui.' });
          return { ok: true };
        } catch (err) {
          const msg =
            apiRes.error ||
            (err instanceof Error ? err.message : 'Gagal memperbarui data pengguna.');
          notify({ type: 'error', title: 'Gagal Memperbarui Pengguna', description: msg });
          return { ok: false, error: msg };
        }
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
      }));
      notify({ type: 'success', title: 'Data pengguna berhasil diperbarui.' });
      return { ok: true };
    },
    [notify, supabaseStatus.configured]
  );

  const deleteUserByAdmin = useCallback(
    async (userId: string): Promise<{ ok: boolean; error?: string }> => {
      if (supabaseStatus.configured) {
        const res = await adminDeleteUserViaApi(userId);
        if (!res.ok) {
          const msg = res.error || 'Gagal menghapus pengguna dari Supabase.';
          notify({ type: 'error', title: 'Gagal Hapus Pengguna', description: msg });
          return { ok: false, error: msg };
        }
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
        currentUserId: prev.currentUserId === userId ? null : prev.currentUserId,
      }));
      notify({ type: 'info', title: 'Akun pengguna berhasil dihapus dari Supabase.' });
      return { ok: true };
    },
    [notify, supabaseStatus.configured]
  );

  const resetUserPasswordByAdmin = useCallback(
    async (
      userId: string,
      newPassword: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const res = await adminResetUserPasswordViaApi(userId, newPassword);
      if (!res.ok) {
        const msg = res.error || 'Gagal mereset password pengguna.';
        notify({ type: 'error', title: 'Reset Password Gagal', description: msg });
        return { ok: false, error: msg };
      }
      notify({
        type: 'success',
        title: 'Password berhasil direset!',
        description: res.message || 'Password baru langsung aktif di Supabase Authentication.',
      });
      return { ok: true };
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
      if (supabaseStatus.configured) {
        void upsertWebsiteSettingsInSupabase(updates).catch(() => undefined);
      }
      notify({ type: 'success', title: 'Pengaturan website & kanal pembayaran berhasil disimpan.' });
    },
    [notify, supabaseStatus.configured]
  );

  const updateToolkitConfig = useCallback(
    (config: ToolkitConfig) => {
      setState((prev) => ({
        ...prev,
        toolkitConfig: config,
      }));
      notify({ type: 'success', title: 'Pengaturan Toolkit berhasil disimpan.' });
    },
    [notify]
  );

  const resetToolkitConfig = useCallback(() => {
    setState((prev) => ({
      ...prev,
      toolkitConfig: DEFAULT_TOOLKIT_CONFIG,
    }));
    notify({ type: 'info', title: 'Toolkit dikembalikan ke pengaturan bawaan.' });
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
    pendingDownloadDoc,
    pendingDownloadMedia,
    requestDocumentDownload,
    requestMediaDownload,
    closeDownloadModal,
    confirmFreeDocumentDownload,
    confirmFreeMediaDownload,
    toasts,
    notify,
    dismissToast,
    confirmDialog,
    requestConfirm,
    closeConfirm,
    loginWithEmail,
    registerUser,
    logout,
    refreshCurrentUserProfile,
    updateCurrentUserProfile,
    addProgramCategory,
    updateProgramCategory,
    deleteProgramCategory,
    addDocumentType,
    updateDocumentType,
    deleteDocumentType,
    addMediaCategory,
    updateMediaCategory,
    deleteMediaCategory,
    addProductCategory,
    updateProductCategory,
    deleteProductCategory,
    addArticleCategory,
    updateArticleCategory,
    deleteArticleCategory,
    refreshFromSupabase,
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
    updateEvent,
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
    resetUserPasswordByAdmin,
    markNotificationRead,
    markAllNotificationsRead,
    updateWebsiteSettings,
    updateToolkitConfig,
    resetToolkitConfig,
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
