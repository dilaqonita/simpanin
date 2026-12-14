-- =========================================================
-- Simpanin — semua tabel, izin, dan tempat simpan gambar
-- Supabase → SQL Editor → New query → paste semua → Run.
-- Aman dijalankan berkali-kali: tidak menghapus data yang sudah ada.
-- =========================================================

-- 1) Tabel utama: satu baris = satu info (lomba / beasiswa / magang)
create table if not exists public.opportunities (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category    text not null default 'lainnya'
              check (category in ('lomba', 'beasiswa', 'magang', 'lainnya')),
  title       text not null default '',
  organizer   text,
  start_date  date,
  deadline    date,
  link        text,
  summary     text,
  notes       text,
  details     jsonb not null default '{}'::jsonb,   -- info khusus per kategori
  image_path  text,                                -- lokasi screenshot di Storage
  status      text not null default 'disimpan'
              check (status in ('disimpan', 'daftar')),
  reviewed    boolean not null default false,      -- false = masuk "Perlu dicek"
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists opportunities_user_deadline_idx
  on public.opportunities (user_id, deadline);

alter table public.opportunities enable row level security;

drop policy if exists "lihat punya sendiri" on public.opportunities;
create policy "lihat punya sendiri" on public.opportunities
  for select using (auth.uid() = user_id);

drop policy if exists "tambah punya sendiri" on public.opportunities;
create policy "tambah punya sendiri" on public.opportunities
  for insert with check (auth.uid() = user_id);

drop policy if exists "ubah punya sendiri" on public.opportunities;
create policy "ubah punya sendiri" on public.opportunities
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "hapus punya sendiri" on public.opportunities;
create policy "hapus punya sendiri" on public.opportunities
  for delete using (auth.uid() = user_id);

-- updated_at otomatis
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists opportunities_updated_at on public.opportunities;
create trigger opportunities_updated_at
  before update on public.opportunities
  for each row execute function public.set_updated_at();

-- 2) Token pribadi untuk Shortcut iPhone (yang disimpan hanya hash-nya)
create table if not exists public.api_tokens (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  token_hash  text not null unique,
  created_at  timestamptz not null default now()
);

alter table public.api_tokens enable row level security;

drop policy if exists "token punya sendiri" on public.api_tokens;
create policy "token punya sendiri" on public.api_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Izin akses tabel (proyek Supabase baru tidak otomatis memberi izin)
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.opportunities to authenticated, service_role;
grant select, insert, update, delete on public.api_tokens to authenticated, service_role;

-- 3) Tempat simpan gambar screenshot (privat)
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', false)
on conflict (id) do nothing;

drop policy if exists "lihat screenshot sendiri" on storage.objects;
create policy "lihat screenshot sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "hapus screenshot sendiri" on storage.objects;
create policy "hapus screenshot sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);


-- 4) Notifikasi pengingat deadline (H-5, H-3, H-1)

-- HP/laptop yang mengizinkan notifikasi
create table if not exists public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint    text not null unique,
  p256dh      text not null,
  auth        text not null,
  created_at  timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;

drop policy if exists "langganan punya sendiri" on public.push_subscriptions;
create policy "langganan punya sendiri" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Catatan pengingat yang sudah terkirim (supaya tidak dobel)
create table if not exists public.reminder_log (
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  days_before    int not null,
  sent_at        timestamptz not null default now(),
  primary key (opportunity_id, days_before)
);

alter table public.reminder_log enable row level security;

grant select, insert, update, delete on public.push_subscriptions to authenticated, service_role;
grant select, insert, update, delete on public.reminder_log to service_role;
