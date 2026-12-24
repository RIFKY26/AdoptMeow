-- =====================================================================
-- AdoptMeow — Migrasi Peran Admin, Bukti Verifikasi Shelter & Review
-- Jalankan SELURUH file ini di Supabase SQL Editor.
-- TIDAK mengubah supabase/schema.sql secara langsung; aman dijalankan ulang.
-- =====================================================================

set search_path = public;

-- 1. Perbarui constraint profiles.role agar mengizinkan 'adopter', 'shelter', dan 'admin'
do $$
declare
  c_name text;
begin
  select con.conname into c_name
  from pg_constraint con
  join pg_class rel on rel.oid = con.conrelid
  join pg_namespace nsp on nsp.oid = rel.relnamespace
  where nsp.nspname = 'public'
    and rel.relname = 'profiles'
    and con.contype = 'c'
    and pg_get_constraintdef(con.oid) ilike '%role%';

  if c_name is not null then
    execute format('alter table public.profiles drop constraint %I', c_name);
  end if;

  alter table public.profiles
    add constraint profiles_role_check
    check (role in ('adopter', 'shelter', 'admin'));
end $$;

-- 2. Tambahkan kolom verifikasi ke public.shelter (aman dijalankan ulang)
alter table public.shelter
  add column if not exists status_verifikasi text not null default 'menunggu',
  add column if not exists link_sosmed text,
  add column if not exists foto_bukti text,
  add column if not exists dokumen_pendukung text,
  add column if not exists catatan_admin text,
  add column if not exists submitted_at timestamptz,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid references auth.users(id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'shelter_status_verifikasi_check'
      and conrelid = 'public.shelter'::regclass
  ) then
    alter table public.shelter
      add constraint shelter_status_verifikasi_check
      check (status_verifikasi in ('menunggu', 'disetujui', 'ditolak'));
  end if;
end $$;

-- Backfill shelter lama yang sudah terverifikasi
update public.shelter
set status_verifikasi = 'disetujui',
    verified_at = coalesce(verified_at, now())
where terverifikasi = true
  and status_verifikasi <> 'disetujui';

-- 3. Helper public.is_admin()
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated;

-- 4. Bucket Storage PRIVAT: shelter-verifications
-- Catatan: Bila role SQL Anda tidak memiliki izin menulis ke storage.buckets,
-- buat bucket secara manual di Supabase Dashboard > Storage > New Bucket:
--   Name: shelter-verifications | Public: OFF | File size limit: 5 MB
do $$
begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values (
    'shelter-verifications',
    'shelter-verifications',
    false,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
  )
  on conflict (id) do update
    set public = false,
        file_size_limit = 5242880,
        allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
exception when others then
  raise notice 'Lewati pembuatan bucket otomatis (buat manual di Dashboard jika perlu): %', sqlerrm;
end $$;

-- Policy Storage privat untuk shelter-verifications
drop policy if exists shelter_verif_owner_select on storage.objects;
create policy shelter_verif_owner_select on storage.objects
for select to authenticated
using (
  bucket_id = 'shelter-verifications'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists shelter_verif_owner_insert on storage.objects;
create policy shelter_verif_owner_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'shelter-verifications'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists shelter_verif_owner_update on storage.objects;
create policy shelter_verif_owner_update on storage.objects
for update to authenticated
using (
  bucket_id = 'shelter-verifications'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'shelter-verifications'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists shelter_verif_admin_select on storage.objects;
create policy shelter_verif_admin_select on storage.objects
for select to authenticated
using (
  bucket_id = 'shelter-verifications'
  and public.is_admin()
);

-- 5. Amankan verifikasi_shelter() lama agar tidak bisa dipanggil user biasa
revoke execute on function public.verifikasi_shelter(text) from public, anon, authenticated;

-- 6. Perbarui trigger adoptmeow_handle_new_user() agar metadata signup shelter tersimpan lengkap
create or replace function public.adoptmeow_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  n text := left(coalesce(nullif(trim(m->>'nama'), ''), split_part(new.email, '@', 1)), 100);
begin
  insert into public.profiles (id, username, nama, phone)
  values (new.id, n, n, left(m->>'phone', 20));

  if m->>'ajukan_shelter' = 'true' then
    insert into public.shelter (
      id_user,
      nama_shelter,
      phone,
      lokasi,
      bio,
      link_sosmed,
      terverifikasi,
      status_verifikasi,
      submitted_at,
      updated_at
    )
    values (
      new.id,
      n,
      left(nullif(trim(m->>'phone'), ''), 20),
      left(nullif(trim(m->>'lokasi'), ''), 200),
      left(nullif(trim(m->>'bio'), ''), 1000),
      left(nullif(trim(m->>'link_sosmed'), ''), 500),
      false,
      'menunggu',
      null,
      now()
    );
  end if;

  return new;
end $$;

-- Pastikan admin bisa membaca profil & shelter untuk review (tanpa membuka ke publik)
drop policy if exists shelter_admin_select on public.shelter;
create policy shelter_admin_select on public.shelter
for select to authenticated
using (public.is_admin());

-- 7. RPC Shelter: kirim / ajukan ulang bukti verifikasi (TIDAK bisa menyetujui diri sendiri)
create or replace function public.submit_my_shelter_verification(
  p_nama_shelter text,
  p_phone text,
  p_lokasi text,
  p_bio text,
  p_link_sosmed text,
  p_foto_bukti text default null,
  p_dokumen_pendukung text default null
)
returns public.shelter
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.shelter;
begin
  if auth.uid() is null then
    raise exception 'Harus login terlebih dahulu';
  end if;

  update public.shelter
  set nama_shelter = left(coalesce(nullif(trim(p_nama_shelter), ''), nama_shelter), 100),
      phone = left(nullif(trim(p_phone), ''), 20),
      lokasi = left(nullif(trim(p_lokasi), ''), 200),
      bio = left(nullif(trim(p_bio), ''), 1000),
      link_sosmed = left(nullif(trim(p_link_sosmed), ''), 500),
      foto_bukti = coalesce(nullif(trim(p_foto_bukti), ''), foto_bukti),
      dokumen_pendukung = case
        when p_dokumen_pendukung is null then dokumen_pendukung
        else nullif(trim(p_dokumen_pendukung), '')
      end,
      status_verifikasi = 'menunggu',
      terverifikasi = false,
      submitted_at = now(),
      updated_at = now()
  where id_user = auth.uid()
  returning * into v_row;

  if not found then
    raise exception 'Baris pengajuan shelter tidak ditemukan untuk akun ini';
  end if;

  return v_row;
end $$;

revoke execute on function public.submit_my_shelter_verification(text, text, text, text, text, text, text) from public, anon;
grant execute on function public.submit_my_shelter_verification(text, text, text, text, text, text, text) to authenticated;

-- 8. RPC Admin: daftar pengajuan shelter (menunggu + sudah kirim bukti di paling atas)
create or replace function public.admin_list_shelter_requests()
returns table (
  id_shelter bigint,
  id_user uuid,
  email text,
  role text,
  nama_shelter text,
  phone text,
  lokasi text,
  bio text,
  foto text,
  link_sosmed text,
  foto_bukti text,
  dokumen_pendukung text,
  terverifikasi boolean,
  status_verifikasi text,
  catatan_admin text,
  submitted_at timestamptz,
  verified_at timestamptz,
  verified_by uuid,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Forbidden: hanya admin yang dapat mengakses daftar ini';
  end if;

  return query
  select
    s.id_shelter,
    s.id_user,
    u.email::text,
    p.role::text,
    s.nama_shelter,
    s.phone,
    s.lokasi,
    s.bio,
    s.foto,
    s.link_sosmed,
    s.foto_bukti,
    s.dokumen_pendukung,
    s.terverifikasi,
    s.status_verifikasi,
    s.catatan_admin,
    s.submitted_at,
    s.verified_at,
    s.verified_by,
    s.updated_at
  from public.shelter s
  left join public.profiles p on p.id = s.id_user
  left join auth.users u on u.id = s.id_user
  order by
    case
      when s.status_verifikasi = 'menunggu' and s.submitted_at is not null then 0
      when s.status_verifikasi = 'menunggu' and s.submitted_at is null then 1
      when s.status_verifikasi = 'ditolak' then 2
      else 3
    end asc,
    coalesce(s.submitted_at, s.updated_at) desc nulls last,
    s.id_shelter desc;
end $$;

revoke execute on function public.admin_list_shelter_requests() from public, anon;
grant execute on function public.admin_list_shelter_requests() to authenticated;

-- 9. RPC Admin: setujui / tolak / cabut verifikasi shelter
create or replace function public.admin_review_shelter(
  p_id_shelter bigint,
  p_keputusan text,
  p_catatan text default null
)
returns public.shelter
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.shelter;
  v_note text := nullif(trim(p_catatan), '');
begin
  if not public.is_admin() then
    raise exception 'Forbidden: hanya admin yang dapat meninjau pengajuan shelter';
  end if;

  if p_keputusan not in ('setujui', 'tolak', 'cabut') then
    raise exception 'Keputusan tidak valid: %', p_keputusan;
  end if;

  if p_keputusan = 'setujui' then
    update public.shelter
    set terverifikasi = true,
        status_verifikasi = 'disetujui',
        catatan_admin = v_note,
        verified_at = now(),
        verified_by = auth.uid(),
        updated_at = now()
    where id_shelter = p_id_shelter
    returning * into v_row;

    if not found then
      raise exception 'Data shelter tidak ditemukan';
    end if;

    update public.profiles
    set role = 'shelter'
    where id = v_row.id_user
      and role <> 'admin';

  elsif p_keputusan = 'tolak' then
    update public.shelter
    set terverifikasi = false,
        status_verifikasi = 'ditolak',
        catatan_admin = v_note,
        verified_at = null,
        verified_by = auth.uid(),
        updated_at = now()
    where id_shelter = p_id_shelter
    returning * into v_row;

    if not found then
      raise exception 'Data shelter tidak ditemukan';
    end if;

    update public.profiles
    set role = 'adopter'
    where id = v_row.id_user
      and role <> 'admin';

  else -- 'cabut'
    update public.shelter
    set terverifikasi = false,
        status_verifikasi = 'ditolak',
        catatan_admin = coalesce(v_note, 'Verifikasi dicabut oleh admin.'),
        verified_at = null,
        verified_by = auth.uid(),
        updated_at = now()
    where id_shelter = p_id_shelter
    returning * into v_row;

    if not found then
      raise exception 'Data shelter tidak ditemukan';
    end if;

    update public.profiles
    set role = 'adopter'
    where id = v_row.id_user
      and role <> 'admin';
  end if;

  return v_row;
end $$;

revoke execute on function public.admin_review_shelter(bigint, text, text) from public, anon;
grant execute on function public.admin_review_shelter(bigint, text, text) to authenticated;

-- =====================================================================
-- PROMOSIKAN AKUN MENJADI ADMIN (jalankan manual, ganti emailnya):
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'EMAIL_ADMIN_KAMU');
-- =====================================================================
