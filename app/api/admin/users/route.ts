import { NextRequest, NextResponse } from 'next/server';
import {
  isAllowedRole,
  isSupabaseAdminConfigured,
  isValidEmail,
  isValidUuid,
  mapDbUserToProfile,
  requireSuperAdmin,
} from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const configured = isSupabaseAdminConfigured();
  if (!configured) {
    return NextResponse.json({
      ok: true,
      adminApiConfigured: false,
      users: [],
    });
  }

  const auth = await requireSuperAdmin(req);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, adminApiConfigured: true, code: auth.code, error: auth.error },
      { status: auth.status }
    );
  }

  const { data, error } = await auth.adminClient
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { ok: false, error: `Gagal memuat daftar pengguna: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    adminApiConfigured: true,
    users: (data || []).map((row) => mapDbUserToProfile(row as Record<string, unknown>)),
  });
}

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

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const role = isAllowedRole(body.role) ? body.role : 'anggota';
  const puskesmas = typeof body.puskesmas === 'string' ? body.puskesmas.trim() : '';
  const regency = typeof body.regency === 'string' ? body.regency.trim() : 'Indonesia';
  const province = typeof body.province === 'string' ? body.province.trim() : 'DKI Jakarta';

  if (!name || name.length > 120) {
    return NextResponse.json(
      { ok: false, error: 'Nama lengkap wajib diisi (maks. 120 karakter).' },
      { status: 400 }
    );
  }
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { ok: false, error: 'Alamat email tidak valid.' },
      { status: 400 }
    );
  }
  if (password.length < 6 || password.length > 128) {
    return NextResponse.json(
      { ok: false, error: 'Password wajib diisi minimal 6 karakter.' },
      { status: 400 }
    );
  }

  // 1. Create Supabase Auth account with confirmed email and requested password
  const { data: createdAuth, error: createAuthError } = await auth.adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      name,
      puskesmas: puskesmas || 'Puskesmas Indonesia',
      regency,
      province,
    },
    app_metadata: {
      role,
    },
  });

  if (createAuthError || !createdAuth?.user) {
    const msg = createAuthError?.message || 'Gagal membuat akun login Supabase.';
    const friendly = msg.toLowerCase().includes('already')
      ? 'Email tersebut sudah terdaftar di Supabase Authentication.'
      : msg;
    return NextResponse.json({ ok: false, error: friendly }, { status: 400 });
  }

  const newUserId = createdAuth.user.id;
  const today = new Date().toISOString().slice(0, 10);

  // 2. Upsert public.users profile with exact role and institutional metadata
  const { data: savedProfile, error: upsertError } = await auth.adminClient
    .from('users')
    .upsert(
      {
        id: newUserId,
        name,
        email,
        role,
        puskesmas: puskesmas || 'Puskesmas Indonesia',
        regency,
        province,
        active: true,
        joined_at: today,
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  if (upsertError || !savedProfile) {
    // Roll back auth user to prevent orphan login without profile
    await auth.adminClient.auth.admin.deleteUser(newUserId).catch(() => undefined);
    return NextResponse.json(
      {
        ok: false,
        error: `Gagal menyimpan profil ke tabel public.users: ${upsertError?.message || 'unknown'}`,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      user: mapDbUserToProfile(savedProfile as Record<string, unknown>),
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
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
  if (!isValidUuid(userId)) {
    return NextResponse.json({ ok: false, error: 'ID pengguna tidak valid.' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.name === 'string' && body.name.trim()) updates.name = body.name.trim();
  if (typeof body.puskesmas === 'string') updates.puskesmas = body.puskesmas.trim();
  if (typeof body.regency === 'string') updates.regency = body.regency.trim();
  if (typeof body.province === 'string') updates.province = body.province.trim();
  if (typeof body.active === 'boolean') {
    if (userId === auth.callerId && body.active === false) {
      return NextResponse.json(
        { ok: false, error: 'Anda tidak dapat menonaktifkan akun Super Admin Anda sendiri.' },
        { status: 400 }
      );
    }
    updates.active = body.active;
  }
  if (body.role !== undefined) {
    if (!isAllowedRole(body.role)) {
      return NextResponse.json({ ok: false, error: 'Role tidak valid.' }, { status: 400 });
    }
    if (userId === auth.callerId && body.role !== 'administrator') {
      return NextResponse.json(
        { ok: false, error: 'Anda tidak dapat menurunkan role Super Admin Anda sendiri.' },
        { status: 400 }
      );
    }
    updates.role = body.role;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ ok: false, error: 'Tidak ada perubahan yang dikirim.' }, { status: 400 });
  }

  const { data: updated, error } = await auth.adminClient
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select('*')
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { ok: false, error: `Gagal memperbarui data pengguna: ${error?.message || 'unknown'}` },
      { status: 500 }
    );
  }

  if (updates.role) {
    await auth.adminClient.auth.admin
      .updateUserById(userId, { app_metadata: { role: updates.role } })
      .catch(() => undefined);
  }

  return NextResponse.json({
    ok: true,
    user: mapDbUserToProfile(updated as Record<string, unknown>),
  });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, error: auth.error },
      { status: auth.status }
    );
  }

  const userIdParam = req.nextUrl.searchParams.get('userId') || '';
  let userId = userIdParam.trim();
  if (!userId) {
    try {
      const body = (await req.json()) as Record<string, unknown>;
      if (typeof body.userId === 'string') userId = body.userId.trim();
    } catch {
      // ignore empty body
    }
  }

  if (!isValidUuid(userId)) {
    return NextResponse.json({ ok: false, error: 'ID pengguna tidak valid.' }, { status: 400 });
  }
  if (userId === auth.callerId) {
    return NextResponse.json(
      { ok: false, error: 'Anda tidak dapat menghapus akun Super Admin yang sedang digunakan.' },
      { status: 400 }
    );
  }

  const { error: deleteAuthError } = await auth.adminClient.auth.admin.deleteUser(userId);
  if (deleteAuthError) {
    return NextResponse.json(
      { ok: false, error: `Gagal menghapus akun di Supabase Auth: ${deleteAuthError.message}` },
      { status: 500 }
    );
  }

  await auth.adminClient.from('users').delete().eq('id', userId);

  return NextResponse.json({ ok: true, deletedId: userId });
}
