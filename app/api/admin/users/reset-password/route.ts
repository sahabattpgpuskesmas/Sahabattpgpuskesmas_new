import { NextRequest, NextResponse } from 'next/server';
import { isValidUuid, requireSuperAdmin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, error: auth.error },
      { status: auth.status }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Format data tidak valid.' }, { status: 400 });
  }

  const userId = typeof body.userId === 'string' ? body.userId.trim() : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!isValidUuid(userId)) {
    return NextResponse.json({ ok: false, error: 'ID pengguna tidak valid.' }, { status: 400 });
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    return NextResponse.json(
      { ok: false, error: 'Password baru minimal 6 karakter (maks. 128 karakter).' },
      { status: 400 }
    );
  }

  const { error } = await auth.adminClient.auth.admin.updateUserById(userId, {
    password: newPassword,
  });

  if (error) {
    return NextResponse.json(
      { ok: false, error: `Gagal mereset password pengguna: ${error.message}` },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: 'Password pengguna berhasil diperbarui di Supabase Authentication.',
  });
}
