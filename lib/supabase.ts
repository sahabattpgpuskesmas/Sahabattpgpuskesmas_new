import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  DEFAULT_GOOGLE_DRIVE_FOLDER_ID,
  DEFAULT_GOOGLE_DRIVE_FOLDER_URL,
} from './google-drive';

export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

export interface SupabaseRuntimeStatus {
  configured: boolean;
  mode: 'supabase' | 'demo_local';
  supabaseUrl: string | null;
  missingKeys: string[];
  secretKeyWarning?: boolean;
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

function cleanEnvValue(value: string | undefined): string {
  if (!value) return '';
  let trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizeSupabaseUrl(value: string): string {
  const cleaned = cleanEnvValue(value).replace(/\/+$/, '');
  if (!cleaned || cleaned.includes('YOUR_PROJECT_REF')) return '';
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    // Strip accidental /rest/v1 or /rest/v1/ suffix so supabase-js gets the project origin URL
    const cleanPath = parsed.pathname.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return '';
  }
}

function isSecretSupabaseKey(value: string): boolean {
  return cleanEnvValue(value).startsWith('sb_secret_');
}

function isValidPublicSupabaseKey(value: string): boolean {
  const cleaned = cleanEnvValue(value);
  if (!cleaned || cleaned.includes('YOUR_SUPABASE_')) return false;
  // Never allow secret/service-role keys in browser-exposed config
  if (cleaned.startsWith('sb_secret_')) return false;
  return cleaned.length >= 20;
}

/**
 * Reads public Supabase URL and anon/publishable key from environment variables.
 * Never reads or exposes SUPABASE_SERVICE_ROLE_KEY or sb_secret_* keys.
 */
export function readSupabasePublicConfigFromEnv(): SupabasePublicConfig {
  const rawUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    '';
  const rawKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    '';

  const url = normalizeSupabaseUrl(rawUrl);
  const cleanedKey = cleanEnvValue(rawKey);

  return {
    url,
    anonKey: isValidPublicSupabaseKey(cleanedKey) ? cleanedKey : '',
  };
}

let runtimeConfig: SupabasePublicConfig | null = null;
let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

function resolveConfig(override?: Partial<SupabasePublicConfig>): SupabasePublicConfig {
  const envConfig = readSupabasePublicConfigFromEnv();
  const baseUrl = normalizeSupabaseUrl(override?.url || runtimeConfig?.url || envConfig.url);
  const baseKey = cleanEnvValue(override?.anonKey || runtimeConfig?.anonKey || envConfig.anonKey);

  return {
    url: baseUrl,
    anonKey: isValidPublicSupabaseKey(baseKey) ? baseKey : '',
  };
}

export function setSupabaseRuntimeConfig(config?: Partial<SupabasePublicConfig> | null): void {
  if (!config) return;
  const url = normalizeSupabaseUrl(config.url || '');
  const cleanedKey = cleanEnvValue(config.anonKey);
  const next: SupabasePublicConfig = {
    url,
    anonKey: isValidPublicSupabaseKey(cleanedKey) ? cleanedKey : '',
  };
  if (next.url || next.anonKey) {
    const nextSignature = `${next.url}|${next.anonKey}`;
    if (nextSignature !== cachedSignature) {
      cachedClient = null;
      cachedSignature = '';
    }
    runtimeConfig = next;
  }
}

export function getSupabaseRuntimeStatus(
  override?: Partial<SupabasePublicConfig>
): SupabaseRuntimeStatus {
  const { url, anonKey } = resolveConfig(override);
  const rawKey =
    override?.anonKey ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    '';
  const secretKeyWarning = isSecretSupabaseKey(rawKey);
  const missingKeys: string[] = [];
  if (!url) missingKeys.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!anonKey) missingKeys.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');

  const configured = missingKeys.length === 0;

  return {
    configured,
    mode: configured ? 'supabase' : 'demo_local',
    supabaseUrl: configured ? url : null,
    missingKeys,
    secretKeyWarning,
    driveFolderId: DEFAULT_GOOGLE_DRIVE_FOLDER_ID,
    driveFolderUrl: DEFAULT_GOOGLE_DRIVE_FOLDER_URL,
    tables: [...SUPABASE_TABLES],
  };
}

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = resolveConfig();
  if (!url || !anonKey) {
    return null;
  }
  const signature = `${url}|${anonKey}`;
  if (!cachedClient || cachedSignature !== signature) {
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
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: canPersistSession,
        autoRefreshToken: canPersistSession,
        detectSessionInUrl: canPersistSession,
      },
    });
    cachedSignature = signature;
  }
  return cachedClient;
}

