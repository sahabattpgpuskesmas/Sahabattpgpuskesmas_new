-- =====================================================================
-- SAHABAT TENAGA PELAKSANA GIZI — SUPABASE POSTGRESQL SCHEMA & RLS
-- Penyimpanan Aset (Dokumen, Gambar, Video): Google Drive
-- Folder Google Drive Utama:
--   https://drive.google.com/drive/folders/1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD
-- =====================================================================

-- 0. EXTENSIONS
create extension if not exists "pgcrypto";

-- 1. ENUMS
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('administrator', 'editor', 'anggota');
  end if;
  if not exists (select 1 from pg_type where typname = 'doc_format') then
    create type public.doc_format as enum ('PDF', 'DOC', 'XLS', 'PPT', 'FOLDER');
  else
    alter type public.doc_format add value if not exists 'FOLDER';
  end if;
  if not exists (select 1 from pg_type where typname = 'article_status') then
    create type public.article_status as enum ('published', 'draft');
  end if;
  if not exists (select 1 from pg_type where typname = 'donation_status') then
    create type public.donation_status as enum ('pending', 'verified', 'rejected');
  end if;
end $$;

-- 2. TABLES

-- 2.1 users (profil pengguna terhubung ke auth.users Supabase)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role public.user_role not null default 'anggota',
  puskesmas text not null default '',
  regency text not null default '',
  province text not null default '',
  bio text default '',
  active boolean not null default true,
  joined_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.1b program_categories (master kategori program gizi)
create table if not exists public.program_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.1c document_types (master jenis dokumen gizi)
create table if not exists public.document_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.1d media_categories (master kategori media edukasi)
create table if not exists public.media_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.1e product_categories (master kategori produk & media cetak)
create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.1f article_categories (master kategori artikel & insight gizi)
create table if not exists public.article_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.2 documents (metadata dokumen gizi; berkas disimpan di Google Drive)
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  program_category text not null,
  document_type text not null,
  file_format public.doc_format not null default 'PDF',
  file_size text not null default '',
  file_name text not null default '',
  drive_file_id text,
  drive_view_url text,
  drive_download_url text,
  preview_sections jsonb not null default '[]'::jsonb,
  author_id uuid references public.users(id) on delete set null,
  author_name text not null default 'Tim Redaksi Gizi Puskesmas',
  download_count integer not null default 0 check (download_count >= 0),
  published boolean not null default true,
  upload_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.3 articles (artikel & insight gizi; gambar thumbnail bisa dari Google Drive)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content jsonb not null default '[]'::jsonb,
  category text not null,
  cover_image_url text,
  cover_drive_file_id text,
  palette_theme text not null default 'teal',
  author_id uuid references public.users(id) on delete set null,
  author_name text not null,
  author_role text not null default 'TPG Puskesmas',
  read_time_minutes integer not null default 4 check (read_time_minutes > 0),
  views integer not null default 0 check (views >= 0),
  featured boolean not null default false,
  status public.article_status not null default 'published',
  tags text[] not null default '{}',
  attachment_file_name text,
  attachment_file_type text,
  attachment_file_size text,
  attachment_drive_file_id text,
  attachment_view_url text,
  attachment_download_url text,
  attachment_blocks jsonb not null default '[]'::jsonb,
  published_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ensure attachment columns exist when upgrading an existing articles table
alter table public.articles add column if not exists attachment_file_name text;
alter table public.articles add column if not exists attachment_file_type text;
alter table public.articles add column if not exists attachment_file_size text;
alter table public.articles add column if not exists attachment_drive_file_id text;
alter table public.articles add column if not exists attachment_view_url text;
alter table public.articles add column if not exists attachment_download_url text;
alter table public.articles add column if not exists attachment_blocks jsonb not null default '[]'::jsonb;

-- 2.4 educational_media (poster, leaflet, infografis, PPT, video di Google Drive)
create table if not exists public.educational_media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  description text not null,
  media_category text not null,
  topic text not null,
  file_format text not null check (file_format in ('PNG', 'PDF', 'PPTX', 'MP4')),
  file_size text not null default '',
  drive_file_id text,
  image_url text,
  drive_preview_url text,
  drive_download_url text,
  palette_theme text not null default 'mint',
  key_highlights text[] not null default '{}',
  downloads integer not null default 0 check (downloads >= 0),
  published boolean not null default true,
  upload_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.5 products (katalog produk & media cetak; foto di Google Drive)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  price integer not null default 0 check (price >= 0),
  image_drive_file_id text,
  image_url text,
  palette_theme text not null default 'teal',
  shopee_url text not null default '',
  tokopedia_url text not null default '',
  ekatalog_url text not null default '',
  specs text[] not null default '{}',
  in_stock boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.6 discussions (forum diskusi & berbagi praktik baik komunitas TPG)
create table if not exists public.discussions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  category text not null,
  author_id uuid references public.users(id) on delete set null,
  author_name text not null,
  author_puskesmas text not null default '',
  province text not null default '',
  likes integer not null default 0 check (likes >= 0),
  liked_by_ids text[] not null default '{}',
  saved_by_ids text[] not null default '{}',
  is_best_practice boolean not null default false,
  impact_metric text,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.7 comments (komentar & balasan bertingkat)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.discussions(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  author_id uuid references public.users(id) on delete set null,
  author_name text not null,
  author_puskesmas text not null default '',
  body text not null,
  created_at timestamptz not null default now()
);

-- 2.8 events (webinar, pelatihan, seminar, workshop)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('Webinar', 'Pelatihan', 'Seminar', 'Workshop')),
  event_date date not null,
  event_time text not null,
  speaker text not null,
  platform text not null,
  quota integer not null default 100 check (quota > 0),
  description text not null default '',
  flyer_url text,
  flyer_drive_file_id text,
  status text not null default 'upcoming' check (status in ('upcoming', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.events add column if not exists flyer_url text;
alter table public.events add column if not exists flyer_drive_file_id text;

-- 2.9 event_registrations
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

-- 2.10 regional_networks (jejaring daerah TPG)
create table if not exists public.regional_networks (
  id uuid primary key default gen_random_uuid(),
  province text not null,
  regency text not null,
  puskesmas_name text not null,
  coordinator text not null,
  member_count integer not null default 1 check (member_count >= 0),
  active_programs text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 2.11 donations (konfirmasi donasi; bukti transfer disimpan di Google Drive)
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_name text not null,
  amount integer not null check (amount > 0),
  donation_date date not null default current_date,
  message text not null default '',
  proof_file_name text,
  proof_drive_file_id text,
  proof_url text,
  status public.donation_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.12 donation_reports (transparansi laporan penggunaan donasi)
create table if not exists public.donation_reports (
  id uuid primary key default gen_random_uuid(),
  period text not null,
  title text not null,
  category text not null,
  amount_used integer not null check (amount_used >= 0),
  description text not null default '',
  report_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- 2.13 notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  title text not null,
  message text not null,
  target_href text not null default '/',
  type text not null default 'system' check (type in ('document', 'article', 'community', 'donation', 'system')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2.14 website_settings (QRIS, rekening resmi, folder Google Drive)
create table if not exists public.website_settings (
  id text primary key default 'default',
  site_name text not null default 'SAHABAT TENAGA PELAKSANA GIZI PUSKESMAS',
  tagline text not null default 'Pusat Referensi, Edukasi, dan Kolaborasi Tenaga Gizi Puskesmas Indonesia.',
  google_drive_folder_id text not null default '1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD',
  google_drive_folder_url text not null default 'https://drive.google.com/drive/folders/1Ufe0yMjco3U1m2aSSfHVhhHdw9ilptWD?usp=sharing',
  qris_drive_file_id text default '',
  qris_image_url text not null default '/assets/aistudio/WhatsApp_Image_2026-12-24_at_06.04.30_93a1dab1.jpeg',
  bank_name text not null default 'BANK BRI',
  account_number text not null default '4901 0100 0308 505',
  account_holder text not null default 'ILHAM RUSTING',
  donation_note text not null default 'Donasi bersifat sukarela, tidak ada nominal minimal. Meskipun tidak melakukan donasi, seluruh dokumen gizi tetap dapat diunduh secara GRATIS.',
  contact_email text not null default 'sahabattpgpuskesmas@gmail.com',
  contact_whatsapp text not null default '085397812593',
  total_visits integer not null default 0 check (total_visits >= 0),
  updated_at timestamptz not null default now()
);

-- 3. INDEXES
create index if not exists idx_documents_program on public.documents(program_category);
create index if not exists idx_documents_type on public.documents(document_type);
create index if not exists idx_documents_published on public.documents(published, upload_date desc);
create index if not exists idx_articles_slug on public.articles(slug);
create index if not exists idx_articles_category_status on public.articles(category, status, published_at desc);
create index if not exists idx_media_category_topic on public.educational_media(media_category, topic);
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_discussions_category on public.discussions(category, created_at desc);
create index if not exists idx_comments_topic on public.comments(topic_id, created_at asc);
create index if not exists idx_donations_status on public.donations(status, donation_date desc);

-- 4. TRIGGERS (updated_at & auto profile creation on auth signup)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  tbl text;
begin
  for tbl in select unnest(array[
    'users','program_categories','document_types','media_categories','product_categories','article_categories',
    'documents','articles','educational_media','products',
    'discussions','events','donations','website_settings'
  ]) loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();', tbl, tbl);
  end loop;
end $$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_role public.user_role := 'anggota';
  v_app_role text := lower(coalesce(new.raw_app_meta_data->>'role', ''));
  v_has_admin boolean := false;
begin
  perform pg_advisory_xact_lock(721940123);

  select exists (
    select 1 from public.users where role = 'administrator' and active = true
  ) into v_has_admin;

  if v_app_role = 'administrator' or not v_has_admin then
    v_role := 'administrator';
  elsif v_app_role = 'editor' then
    v_role := 'editor';
  else
    v_role := 'anggota';
  end if;

  insert into public.users (id, name, email, role, puskesmas, regency, province, active)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    v_role,
    coalesce(new.raw_user_meta_data->>'puskesmas', ''),
    coalesce(new.raw_user_meta_data->>'regency', ''),
    coalesce(new.raw_user_meta_data->>'province', ''),
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- 4b. SECURE FIRST-ADMIN BOOTSTRAP RPC
-- Hanya mempromosikan akun yang sedang login jika belum ada satu pun Administrator aktif.
-- Setelah 1 Super Admin ada, fungsi ini tidak pernah menaikkan role pengguna lain.
create or replace function public.bootstrap_first_admin()
returns text
language plpgsql
security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_name text;
  v_existing_role public.user_role;
  v_has_admin boolean := false;
begin
  if v_uid is null then
    return 'pengunjung';
  end if;

  perform pg_advisory_xact_lock(721940123);

  select role into v_existing_role from public.users where id = v_uid;
  if v_existing_role = 'administrator' then
    return 'administrator';
  end if;

  select exists (
    select 1 from public.users where role = 'administrator' and active = true
  ) into v_has_admin;

  if not v_has_admin then
    select email, coalesce(raw_user_meta_data->>'name', split_part(email, '@', 1))
      into v_email, v_name
    from auth.users
    where id = v_uid;

    insert into public.users (id, name, email, role, active)
    values (v_uid, coalesce(v_name, 'Super Admin'), coalesce(v_email, ''), 'administrator', true)
    on conflict (id) do update
      set role = 'administrator', active = true;

    return 'administrator';
  end if;

  return coalesce(v_existing_role::text, 'anggota');
end;
$$;

revoke all on function public.bootstrap_first_admin() from public, anon;
grant execute on function public.bootstrap_first_admin() to authenticated;

-- 5. ATOMIC COUNTER RPC HELPERS (aman untuk pengunjung publik)
create or replace function public.increment_document_download(doc_id uuid)
returns void
language sql
security definer set search_path = public
as $$
  update public.documents set download_count = download_count + 1 where id = doc_id;
$$;

create or replace function public.increment_article_views(article_id uuid)
returns void
language sql
security definer set search_path = public
as $$
  update public.articles set views = views + 1 where id = article_id;
$$;

create or replace function public.increment_media_download(media_id uuid)
returns void
language sql
security definer set search_path = public
as $$
  update public.educational_media set downloads = downloads + 1 where id = media_id;
$$;

-- 6. ROW LEVEL SECURITY (RLS) HELPER FUNCTIONS
create or replace function public.current_user_role()
returns text
language sql
stable
security definer set search_path = public
as $$
  select coalesce(
    (select role::text from public.users where id = auth.uid() and active = true),
    'pengunjung'
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select public.current_user_role() = 'administrator';
$$;

create or replace function public.is_editor_or_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select public.current_user_role() in ('administrator', 'editor');
$$;

create or replace function public.is_member()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select auth.uid() is not null and public.current_user_role() in ('administrator', 'editor', 'anggota');
$$;

-- 7. ENABLE RLS & POLICIES ON ALL TABLES
alter table public.users enable row level security;
alter table public.program_categories enable row level security;
alter table public.document_types enable row level security;
alter table public.media_categories enable row level security;
alter table public.product_categories enable row level security;
alter table public.article_categories enable row level security;
alter table public.documents enable row level security;
alter table public.articles enable row level security;
alter table public.educational_media enable row level security;
alter table public.products enable row level security;
alter table public.discussions enable row level security;
alter table public.comments enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.regional_networks enable row level security;
alter table public.donations enable row level security;
alter table public.donation_reports enable row level security;
alter table public.notifications enable row level security;
alter table public.website_settings enable row level security;

-- users
drop policy if exists users_select_self_or_admin on public.users;
create policy users_select_self_or_admin on public.users
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists users_update_self_no_role_change on public.users;
create policy users_update_self_no_role_change on public.users
  for update using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (auth.uid() = id and role = (select u.role from public.users u where u.id = auth.uid()))
  );

drop policy if exists users_admin_delete on public.users;
create policy users_admin_delete on public.users
  for delete using (public.is_admin());

-- program_categories (publik baca, hanya admin tulis)
drop policy if exists program_categories_public_read on public.program_categories;
create policy program_categories_public_read on public.program_categories for select using (true);
drop policy if exists program_categories_admin_all on public.program_categories;
create policy program_categories_admin_all on public.program_categories
  for all using (public.is_admin()) with check (public.is_admin());

-- document_types (publik baca, hanya admin tulis)
drop policy if exists document_types_public_read on public.document_types;
create policy document_types_public_read on public.document_types for select using (true);
drop policy if exists document_types_admin_all on public.document_types;
create policy document_types_admin_all on public.document_types
  for all using (public.is_admin()) with check (public.is_admin());

-- media_categories (publik baca, hanya admin tulis)
drop policy if exists media_categories_public_read on public.media_categories;
create policy media_categories_public_read on public.media_categories for select using (true);
drop policy if exists media_categories_admin_all on public.media_categories;
create policy media_categories_admin_all on public.media_categories
  for all using (public.is_admin()) with check (public.is_admin());

-- product_categories (publik baca, hanya admin tulis)
drop policy if exists product_categories_public_read on public.product_categories;
create policy product_categories_public_read on public.product_categories for select using (true);
drop policy if exists product_categories_admin_all on public.product_categories;
create policy product_categories_admin_all on public.product_categories
  for all using (public.is_admin()) with check (public.is_admin());

-- article_categories (publik baca, hanya admin tulis)
drop policy if exists article_categories_public_read on public.article_categories;
create policy article_categories_public_read on public.article_categories for select using (true);
drop policy if exists article_categories_admin_all on public.article_categories;
create policy article_categories_admin_all on public.article_categories
  for all using (public.is_admin()) with check (public.is_admin());

-- documents
drop policy if exists docs_public_read on public.documents;
create policy docs_public_read on public.documents
  for select using (published = true or public.is_editor_or_admin());
drop policy if exists docs_editor_insert on public.documents;
create policy docs_editor_insert on public.documents
  for insert with check (public.is_editor_or_admin());
drop policy if exists docs_editor_update on public.documents;
create policy docs_editor_update on public.documents
  for update using (public.is_editor_or_admin());
drop policy if exists docs_admin_delete on public.documents;
create policy docs_admin_delete on public.documents
  for delete using (public.is_admin());

-- articles
drop policy if exists articles_public_read on public.articles;
create policy articles_public_read on public.articles
  for select using (status = 'published' or public.is_editor_or_admin());
drop policy if exists articles_editor_insert on public.articles;
create policy articles_editor_insert on public.articles
  for insert with check (public.is_editor_or_admin());
drop policy if exists articles_editor_update on public.articles;
create policy articles_editor_update on public.articles
  for update using (public.is_editor_or_admin());
drop policy if exists articles_admin_delete on public.articles;
create policy articles_admin_delete on public.articles
  for delete using (public.is_admin());

-- educational_media
drop policy if exists media_public_read on public.educational_media;
create policy media_public_read on public.educational_media
  for select using (published = true or public.is_editor_or_admin());
drop policy if exists media_editor_insert on public.educational_media;
create policy media_editor_insert on public.educational_media
  for insert with check (public.is_editor_or_admin());
drop policy if exists media_editor_update on public.educational_media;
create policy media_editor_update on public.educational_media
  for update using (public.is_editor_or_admin());
drop policy if exists media_admin_delete on public.educational_media;
create policy media_admin_delete on public.educational_media
  for delete using (public.is_admin());

-- products
drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select using (true);
drop policy if exists products_admin_all on public.products;
create policy products_admin_all on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- discussions
drop policy if exists discussions_public_read on public.discussions;
create policy discussions_public_read on public.discussions
  for select using (status = 'active' or public.is_admin());
drop policy if exists discussions_member_insert on public.discussions;
create policy discussions_member_insert on public.discussions
  for insert with check (public.is_member() and author_id = auth.uid());
drop policy if exists discussions_owner_or_admin_update on public.discussions;
create policy discussions_owner_or_admin_update on public.discussions
  for update using (public.is_admin() or author_id = auth.uid());
drop policy if exists discussions_owner_or_admin_delete on public.discussions;
create policy discussions_owner_or_admin_delete on public.discussions
  for delete using (public.is_admin() or author_id = auth.uid());

-- comments
drop policy if exists comments_public_read on public.comments;
create policy comments_public_read on public.comments for select using (true);
drop policy if exists comments_member_insert on public.comments;
create policy comments_member_insert on public.comments
  for insert with check (public.is_member() and author_id = auth.uid());
drop policy if exists comments_owner_or_admin_delete on public.comments;
create policy comments_owner_or_admin_delete on public.comments
  for delete using (public.is_admin() or author_id = auth.uid());

-- events & registrations
drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events for select using (true);
drop policy if exists events_admin_all on public.events;
create policy events_admin_all on public.events
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists event_reg_member_select on public.event_registrations;
create policy event_reg_member_select on public.event_registrations
  for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists event_reg_member_insert on public.event_registrations;
create policy event_reg_member_insert on public.event_registrations
  for insert with check (public.is_member() and auth.uid() = user_id);
drop policy if exists event_reg_member_delete on public.event_registrations;
create policy event_reg_member_delete on public.event_registrations
  for delete using (auth.uid() = user_id or public.is_admin());

-- regional_networks
drop policy if exists networks_public_read on public.regional_networks;
create policy networks_public_read on public.regional_networks for select using (true);
drop policy if exists networks_admin_all on public.regional_networks;
create policy networks_admin_all on public.regional_networks
  for all using (public.is_admin()) with check (public.is_admin());

-- donations (pengunjung boleh kirim konfirmasi pending; hanya admin melihat & memverifikasi data belum terverifikasi)
drop policy if exists donations_read_verified_or_admin on public.donations;
create policy donations_read_verified_or_admin on public.donations
  for select using (status = 'verified' or public.is_admin());
drop policy if exists donations_public_insert_pending on public.donations;
create policy donations_public_insert_pending on public.donations
  for insert with check (status = 'pending' and amount > 0);
drop policy if exists donations_admin_update on public.donations;
create policy donations_admin_update on public.donations
  for update using (public.is_admin());
drop policy if exists donations_admin_delete on public.donations;
create policy donations_admin_delete on public.donations
  for delete using (public.is_admin());

-- donation_reports
drop policy if exists donation_reports_public_read on public.donation_reports;
create policy donation_reports_public_read on public.donation_reports for select using (true);
drop policy if exists donation_reports_admin_all on public.donation_reports;
create policy donation_reports_admin_all on public.donation_reports
  for all using (public.is_admin()) with check (public.is_admin());

-- notifications
drop policy if exists notifications_member_read on public.notifications;
create policy notifications_member_read on public.notifications
  for select using (user_id is null or auth.uid() = user_id or public.is_admin());
drop policy if exists notifications_admin_write on public.notifications;
create policy notifications_admin_write on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- website_settings
drop policy if exists settings_public_read on public.website_settings;
create policy settings_public_read on public.website_settings for select using (true);
drop policy if exists settings_admin_write on public.website_settings;
create policy settings_admin_write on public.website_settings
  for all using (public.is_admin()) with check (public.is_admin());
