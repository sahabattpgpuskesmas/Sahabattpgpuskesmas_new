import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import { readSupabasePublicConfigFromEnv } from './supabase';

export type AllowedUserRole = 'administrator' | 'editor' | 'anggota';

export const ALLOWED_USER_ROLES: readonly AllowedUserRole[] = [
  'administrator',
  'editor',
  'anggota',
];

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isAllowedRole(value: unknown): value is AllowedUserRole {
  return typeof value === 'string' && (ALLOWED_USER_ROLES as readonly string[]).includes(value);
}

function cleanSecretValue(value: string | undefined): string {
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

export function getSupabaseAdminClient(): SupabaseClient | null {
  if (typeof window !== 'undefined') {
    throw new Error('getSupabaseAdminClient hanya boleh dipanggil di sisi server.');
  }

  const { url } = readSupabasePublicConfigFromEnv();
  const serviceRoleKey = cleanSecretValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!url || !serviceRoleKey) {
    return null;
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function isSupabaseAdminConfigured(): boolean {
  const { url } = readSupabasePublicConfigFromEnv();
  const serviceRoleKey = cleanSecretValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return Boolean(url && serviceRoleKey);
}

export type AdminAuthResult =
  | {
      ok: true;
      adminClient: SupabaseClient;
      callerId: string;
      callerEmail: string;
    }
  | {
      ok: false;
      status: number;
      error: string;
      code?: 'NOT_CONFIGURED' | 'UNAUTHORIZED' | 'FORBIDDEN';
    };

/**
 * Verifies that the incoming HTTP request carries a valid Supabase Auth Bearer JWT
 * belonging to an active user whose role in public.users is 'administrator'.
 */
export async function requireSuperAdmin(req: NextRequest): Promise<AdminAuthResult> {
  const adminClient = getSupabaseAdminClient();
  if (!adminClient) {
    return {
      ok: false,
      status: 503,
      code: 'NOT_CONFIGURED',
      error:
        'Fitur kelola password membutuhkan SUPABASE_SERVICE_ROLE_KEY pada panel Secrets server proyek ini.',
    };
  }

  const authHeader = req.headers.get('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();

  if (!token) {
    return {
      ok: false,
      status: 401,
      code: 'UNAUTHORIZED',
      error: 'Sesi login tidak ditemukan. Silakan masuk kembali sebagai Super Admin.',
    };
  }

  const { data: userData, error: userError } = await adminClient.auth.getUser(token);
  if (userError || !userData?.user) {
    return {
      ok: false,
      status: 401,
      code: 'UNAUTHORIZED',
      error: 'Token sesi tidak valid atau sudah kedaluwarsa. Silakan login ulang.',
    };
  }

  const callerId = userData.user.id;
  const { data: profile, error: profileError } = await adminClient
    .from('users')
    .select('id, role, active, email')
    .eq('id', callerId)
    .maybeSingle();

  if (profileError || !profile || !profile.active || profile.role !== 'administrator') {
    return {
      ok: false,
      status: 403,
      code: 'FORBIDDEN',
      error: 'Hanya Super Admin aktif yang diizinkan mengelola akun dan password pengguna.',
    };
  }

  return {
    ok: true,
    adminClient,
    callerId,
    callerEmail: String(profile.email || userData.user.email || ''),
  };
}

export function mapDbUserToProfile(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name ?? 'Pengguna'),
    email: String(row.email ?? ''),
    role: (isAllowedRole(row.role) ? row.role : 'anggota') as AllowedUserRole,
    puskesmas: String(row.puskesmas ?? ''),
    regency: String(row.regency ?? ''),
    province: String(row.province ?? ''),
    bio: row.bio ? String(row.bio) : undefined,
    active: row.active === undefined ? true : Boolean(row.active),
    joinedAt: String(row.joined_at ?? new Date().toISOString().slice(0, 10)),
  };
}
