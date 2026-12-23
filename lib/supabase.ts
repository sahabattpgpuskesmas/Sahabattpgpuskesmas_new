import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  DEFAULT_GOOGLE_DRIVE_FOLDER_ID,
  DEFAULT_GOOGLE_DRIVE_FOLDER_URL,
} from './google-drive';

export interface SupabaseRuntimeStatus {
  configured: boolean;
  mode: 'supabase' | 'demo_local';
  supabaseUrl: string | null;
  missingKeys: string[];
  driveFolderId: string;
  driveFolderUrl: string;
  tables: string[];
}

export const SUPABASE_TABLES = [
  'users',
  'program_categories',
  'document_types',
  'documents',
  'articles',
  'educational_media',
  'products',
  'discussions',
  'comments',
  'events',
  'event_registrations',
  'regional_networks',
  'donations',
  'donation_reports',
  'notifications',
  'website_settings',
] as const;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

let cachedClient: SupabaseClient | null = null;

export function getSupabaseRuntimeStatus(): SupabaseRuntimeStatus {
  const missingKeys: string[] = [];
  if (!supabaseUrl.trim()) missingKeys.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!supabaseAnonKey.trim()) missingKeys.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');

  const configured = missingKeys.length === 0;

  return {
    configured,
    mode: configured ? 'supabase' : 'demo_local',
    supabaseUrl: configured ? supabaseUrl : null,
    missingKeys,
    driveFolderId: DEFAULT_GOOGLE_DRIVE_FOLDER_ID,
    driveFolderUrl: DEFAULT_GOOGLE_DRIVE_FOLDER_URL,
    tables: [...SUPABASE_TABLES],
  };
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl.trim() || !supabaseAnonKey.trim()) {
    return null;
  }
  if (!cachedClient) {
    let canPersistSession = true;
    if (typeof window !== 'undefined') {
      try {
        const testKey = '__sb_storage_test__';
        window.localStorage.setItem(testKey, '1');
        window.localStorage.removeItem(testKey);
      } catch {
        canPersistSession = false;
      }
    }
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: canPersistSession,
        autoRefreshToken: canPersistSession,
        detectSessionInUrl: canPersistSession,
      },
    });
  }
  return cachedClient;
}
