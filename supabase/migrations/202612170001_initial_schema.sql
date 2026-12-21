-- ============================================================================
-- Migrasi Awal: Skema Database Gerai Deru Matcha & Coffee (Web + Admin)
-- Mengacu pada PRD-Admin-Deru-Supabase.md Bagian 6 & 7
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Fungsi helper trigger updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 2. Tabel-tabel inti (Bagian 6 PRD)

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nama text not null,
  email text not null default '',
  peran text not null check (peran in ('owner', 'staff')),
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  urutan int not null default 1,
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  deskripsi text not null default '',
  category_id uuid not null references public.categories(id) on delete restrict,
  foto_url text not null default '',
  harga_min int not null check (harga_min >= 0),
  harga_maks int not null check (harga_maks >= harga_min),
  ukuran jsonb not null default '[]'::jsonb,
  tersedia boolean not null default true,
  tampil boolean not null default true,
  unggulan boolean not null default false,
  urutan int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_pricing (
  product_id uuid primary key references public.products(id) on delete cascade,
  harga_dasar int not null check (harga_dasar >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_types (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  min_cup int not null default 20 check (min_cup >= 1),
  catatan text not null default '',
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.pricing_rules (
  id int primary key default 1 check (id = 1),
  diskon_bertingkat jsonb not null default '[]'::jsonb,
  biaya_tambahan jsonb not null default '[]'::jsonb,
  pembulatan int not null default 500 check (pembulatan >= 1),
  created_at timestamptz not null default now()
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  deskripsi text not null default '',
  item jsonb not null default '[]'::jsonb,
  harga_paket int not null check (harga_paket >= 0),
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  whatsapp text not null default '',
  event_type_id uuid references public.event_types(id) on delete set null,
  tanggal_acara date,
  item jsonb not null default '[]'::jsonb,
  budget int,
  estimasi_min int not null default 0,
  estimasi_maks int not null default 0,
  catatan text not null default '',
  status text not null default 'baru' check (status in ('baru', 'dibalas', 'deal', 'batal')),
  harga_final int,
  catatan_internal text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  whatsapp text not null default '',
  item jsonb not null default '[]'::jsonb,
  total int not null default 0,
  metode text not null check (metode in ('whatsapp', 'grabfood', 'web')),
  cara_terima text not null default 'Ambil di gerai',
  status text not null default 'baru' check (status in ('baru', 'dikonfirmasi', 'diproses', 'siap', 'selesai', 'dibatalkan')),
  status_bayar text not null default 'belum_bayar' check (status_bayar in ('belum_bayar', 'menunggu_verifikasi', 'lunas')),
  bukti_bayar_path text not null default '',
  catatan text not null default '',
  riwayat_status jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  nama text not null,
  tagline text not null default '',
  alamat text not null default '',
  maps_url text not null default '',
  jam_buka time not null default '13:00',
  jam_tutup time not null default '21:00',
  tutup_sementara boolean not null default false,
  pesan_tutup_sementara text not null default '',
  whatsapp text not null default '',
  grabfood_name text not null default 'Gerai Deru Matcha & Coffe',
  grabfood_url text not null default '',
  teks_sambutan text not null default '',
  sosmed jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  gambar_url text not null,
  judul text not null,
  tautan text not null default '',
  mulai date,
  selesai date,
  aktif boolean not null default true,
  urutan int not null default 1,
  created_at timestamptz not null default now()
);

-- 3. Trigger updated_at
drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_product_pricing_updated_at on public.product_pricing;
create trigger trg_product_pricing_updated_at
  before update on public.product_pricing
  for each row execute function public.set_updated_at();

drop trigger if exists trg_quotes_updated_at on public.quotes;
create trigger trg_quotes_updated_at
  before update on public.quotes
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 4. Indeks
create index if not exists idx_orders_status_created_at
  on public.orders (status, created_at desc);

create index if not exists idx_quotes_status_created_at
  on public.quotes (status, created_at desc);

create index if not exists idx_products_category_urutan
  on public.products (category_id, urutan asc);

-- 5. Fungsi cek peran admin & owner (dipakai di RLS)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.admins a
    where a.user_id = auth.uid()
      and a.aktif = true
      and a.peran in ('owner', 'staff')
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.admins a
    where a.user_id = auth.uid()
      and a.aktif = true
      and a.peran = 'owner'
  );
$$;

-- 6. Aktifkan RLS di semua tabel
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_pricing enable row level security;
alter table public.event_types enable row level security;
alter table public.pricing_rules enable row level security;
alter table public.packages enable row level security;
alter table public.quotes enable row level security;
alter table public.orders enable row level security;
alter table public.store_settings enable row level security;
alter table public.banners enable row level security;

-- Kebijakan tabel admins
drop policy if exists "admins_select_self_or_admin" on public.admins;
create policy "admins_select_self_or_admin"
  on public.admins for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "admins_insert_owner" on public.admins;
create policy "admins_insert_owner"
  on public.admins for insert
  with check (public.is_owner());

drop policy if exists "admins_update_owner" on public.admins;
create policy "admins_update_owner"
  on public.admins for update
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "admins_delete_owner" on public.admins;
create policy "admins_delete_owner"
  on public.admins for delete
  using (public.is_owner());

-- Kebijakan tabel categories
drop policy if exists "categories_select_public" on public.categories;
create policy "categories_select_public"
  on public.categories for select
  using (true);

drop policy if exists "categories_insert_admin" on public.categories;
create policy "categories_insert_admin"
  on public.categories for insert
  with check (public.is_admin());

drop policy if exists "categories_update_admin" on public.categories;
create policy "categories_update_admin"
  on public.categories for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "categories_delete_owner" on public.categories;
create policy "categories_delete_owner"
  on public.categories for delete
  using (public.is_owner());

-- Kebijakan tabel products (publik hanya melihat produk dengan tampil = true)
drop policy if exists "products_select_public_or_admin" on public.products;
create policy "products_select_public_or_admin"
  on public.products for select
  using (tampil = true or public.is_admin());

drop policy if exists "products_insert_admin" on public.products;
create policy "products_insert_admin"
  on public.products for insert
  with check (public.is_admin());

drop policy if exists "products_update_admin" on public.products;
create policy "products_update_admin"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "products_delete_owner" on public.products;
create policy "products_delete_owner"
  on public.products for delete
  using (public.is_owner());

-- Kebijakan tabel product_pricing (PRIVAT: hanya admin)
drop policy if exists "product_pricing_select_admin" on public.product_pricing;
create policy "product_pricing_select_admin"
  on public.product_pricing for select
  using (public.is_admin());

drop policy if exists "product_pricing_insert_admin" on public.product_pricing;
create policy "product_pricing_insert_admin"
  on public.product_pricing for insert
  with check (public.is_admin());

drop policy if exists "product_pricing_update_admin" on public.product_pricing;
create policy "product_pricing_update_admin"
  on public.product_pricing for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "product_pricing_delete_owner" on public.product_pricing;
create policy "product_pricing_delete_owner"
  on public.product_pricing for delete
  using (public.is_owner());

-- Kebijakan tabel event_types
drop policy if exists "event_types_select_public" on public.event_types;
create policy "event_types_select_public"
  on public.event_types for select
  using (true);

drop policy if exists "event_types_insert_admin" on public.event_types;
create policy "event_types_insert_admin"
  on public.event_types for insert
  with check (public.is_admin());

drop policy if exists "event_types_update_admin" on public.event_types;
create policy "event_types_update_admin"
  on public.event_types for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "event_types_delete_owner" on public.event_types;
create policy "event_types_delete_owner"
  on public.event_types for delete
  using (public.is_owner());

-- Kebijakan tabel pricing_rules
drop policy if exists "pricing_rules_select_public" on public.pricing_rules;
create policy "pricing_rules_select_public"
  on public.pricing_rules for select
  using (true);

drop policy if exists "pricing_rules_insert_admin" on public.pricing_rules;
create policy "pricing_rules_insert_admin"
  on public.pricing_rules for insert
  with check (public.is_admin());

drop policy if exists "pricing_rules_update_admin" on public.pricing_rules;
create policy "pricing_rules_update_admin"
  on public.pricing_rules for update
  using (public.is_admin())
  with check (public.is_admin());

-- Kebijakan tabel packages
drop policy if exists "packages_select_public" on public.packages;
create policy "packages_select_public"
  on public.packages for select
  using (true);

drop policy if exists "packages_insert_admin" on public.packages;
create policy "packages_insert_admin"
  on public.packages for insert
  with check (public.is_admin());

drop policy if exists "packages_update_admin" on public.packages;
create policy "packages_update_admin"
  on public.packages for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "packages_delete_owner" on public.packages;
create policy "packages_delete_owner"
  on public.packages for delete
  using (public.is_owner());

-- Kebijakan tabel store_settings (baca publik, tulis khusus owner)
drop policy if exists "store_settings_select_public" on public.store_settings;
create policy "store_settings_select_public"
  on public.store_settings for select
  using (true);

drop policy if exists "store_settings_insert_owner" on public.store_settings;
create policy "store_settings_insert_owner"
  on public.store_settings for insert
  with check (public.is_owner());

drop policy if exists "store_settings_update_owner" on public.store_settings;
create policy "store_settings_update_owner"
  on public.store_settings for update
  using (public.is_owner())
  with check (public.is_owner());

-- Kebijakan tabel banners
drop policy if exists "banners_select_public" on public.banners;
create policy "banners_select_public"
  on public.banners for select
  using (true);

drop policy if exists "banners_insert_admin" on public.banners;
create policy "banners_insert_admin"
  on public.banners for insert
  with check (public.is_admin());

drop policy if exists "banners_update_admin" on public.banners;
create policy "banners_update_admin"
  on public.banners for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "banners_delete_owner" on public.banners;
create policy "banners_delete_owner"
  on public.banners for delete
  using (public.is_owner());

-- Kebijakan tabel quotes (TANPA insert langsung untuk anon; baca & ubah hanya admin; hapus hanya owner)
drop policy if exists "quotes_select_admin" on public.quotes;
create policy "quotes_select_admin"
  on public.quotes for select
  using (public.is_admin());

drop policy if exists "quotes_update_admin" on public.quotes;
create policy "quotes_update_admin"
  on public.quotes for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "quotes_delete_owner" on public.quotes;
create policy "quotes_delete_owner"
  on public.quotes for delete
  using (public.is_owner());

-- Kebijakan tabel orders (TANPA insert langsung untuk anon; baca & ubah hanya admin; hapus hanya owner)
drop policy if exists "orders_select_admin" on public.orders;
create policy "orders_select_admin"
  on public.orders for select
  using (public.is_admin());

drop policy if exists "orders_update_admin" on public.orders;
create policy "orders_update_admin"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "orders_delete_owner" on public.orders;
create policy "orders_delete_owner"
  on public.orders for delete
  using (public.is_owner());

-- 7. Fungsi pembantu hitung pembulatan & diskon server-side
create or replace function public.round_to_step(val numeric, step_val int)
returns int
language sql
immutable
as $$
  select case
    when step_val is null or step_val <= 1 then round(greatest(0, val))::int
    else (round(greatest(0, val) / step_val) * step_val)::int
  end;
$$;

-- 8. Fungsi RPC publik aman: create_quote(...) -> mengembalikan id saja
create or replace function public.create_quote(
  p_nama text,
  p_whatsapp text default '',
  p_event_type_id uuid default null,
  p_tanggal_acara date default null,
  p_item jsonb default '[]'::jsonb,
  p_budget int default null,
  p_catatan text default '',
  p_honeypot text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_clean_name text := trim(coalesce(p_nama, ''));
  v_clean_wa text := trim(coalesce(p_whatsapp, ''));
  v_clean_note text := trim(coalesce(p_catatan, ''));
  v_min_cup int := 20;
  v_entry jsonb;
  v_prod_id uuid;
  v_qty int;
  v_prod_nama text;
  v_pub_min int;
  v_pub_maks int;
  v_harga_dasar int;
  v_total_cups int := 0;
  v_subtotal_dasar numeric := 0;
  v_min_unit_price int := null;
  v_max_unit_price int := null;
  v_rules record;
  v_discount_percent numeric := 0;
  v_best_tier_cup int := -1;
  v_tier jsonb;
  v_fee jsonb;
  v_additional_fees numeric := 0;
  v_pembulatan int := 500;
  v_server_total int;
  v_est_min int;
  v_est_maks int;
  v_clean_items jsonb := '[]'::jsonb;
  v_new_id uuid;
begin
  -- Anti-spam honeypot
  if length(trim(coalesce(p_honeypot, ''))) > 0 then
    raise exception 'Permintaan ditolak.';
  end if;

  if char_length(v_clean_name) < 1 or char_length(v_clean_name) > 100 then
    raise exception 'Nama wajib diisi (maksimal 100 karakter).';
  end if;
  if char_length(v_clean_wa) > 30 then
    raise exception 'Nomor WhatsApp terlalu panjang.';
  end if;
  if char_length(v_clean_note) > 500 then
    raise exception 'Catatan maksimal 500 karakter.';
  end if;
  if p_budget is not null and p_budget < 0 then
    raise exception 'Budget tidak valid.';
  end if;
  if p_item is null or jsonb_typeof(p_item) <> 'array'
     or jsonb_array_length(p_item) < 1
     or jsonb_array_length(p_item) > 50 then
    raise exception 'Daftar varian harus berisi 1 sampai 50 item.';
  end if;

  if p_event_type_id is not null then
    select et.min_cup
      into v_min_cup
      from public.event_types et
     where et.id = p_event_type_id
       and et.aktif = true;
    if not found then
      raise exception 'Jenis acara tidak ditemukan atau tidak aktif.';
    end if;
  end if;

  for v_entry in select * from jsonb_array_elements(p_item)
  loop
    begin
      v_prod_id := (v_entry->>'product_id')::uuid;
    exception when others then
      raise exception 'Format product_id tidak valid.';
    end;
    v_qty := coalesce((v_entry->>'jumlah')::int, 0);
    if v_qty <= 0 or v_qty > 100000 then
      raise exception 'Jumlah per varian harus antara 1 dan 100.000.';
    end if;

    select p.nama, p.harga_min, p.harga_maks, coalesce(pp.harga_dasar, p.harga_min)
      into v_prod_nama, v_pub_min, v_pub_maks, v_harga_dasar
      from public.products p
      left join public.product_pricing pp on pp.product_id = p.id
     where p.id = v_prod_id
       and p.tampil = true
       and p.tersedia = true;

    if not found then
      raise exception 'Produk tidak tersedia atau tidak ditemukan.';
    end if;

    v_total_cups := v_total_cups + v_qty;
    v_subtotal_dasar := v_subtotal_dasar + (v_qty * v_harga_dasar);

    if v_min_unit_price is null or least(v_pub_min, v_harga_dasar) < v_min_unit_price then
      v_min_unit_price := least(v_pub_min, v_harga_dasar);
    end if;
    if v_max_unit_price is null or greatest(v_pub_maks, v_harga_dasar) > v_max_unit_price then
      v_max_unit_price := greatest(v_pub_maks, v_harga_dasar);
    end if;

    v_clean_items := v_clean_items || jsonb_build_array(
      jsonb_build_object(
        'product_id', v_prod_id,
        'nama', v_prod_nama,
        'jumlah', v_qty
      )
    );
  end loop;

  if v_total_cups < v_min_cup then
    raise exception 'Jumlah total gelas minimal % gelas.', v_min_cup;
  end if;

  select pr.diskon_bertingkat, pr.biaya_tambahan, pr.pembulatan
    into v_rules
    from public.pricing_rules pr
   where pr.id = 1;

  if found then
    v_pembulatan := greatest(1, coalesce(v_rules.pembulatan, 500));

    for v_tier in select * from jsonb_array_elements(coalesce(v_rules.diskon_bertingkat, '[]'::jsonb))
    loop
      if v_total_cups >= coalesce((v_tier->>'min_cup')::int, 0)
         and coalesce((v_tier->>'min_cup')::int, 0) > v_best_tier_cup then
        v_best_tier_cup := coalesce((v_tier->>'min_cup')::int, 0);
        v_discount_percent := least(90, greatest(0, coalesce((v_tier->>'persen')::numeric, 0)));
      end if;
    end loop;

    for v_fee in select * from jsonb_array_elements(coalesce(v_rules.biaya_tambahan, '[]'::jsonb))
    loop
      if coalesce((v_fee->>'nominal')::numeric, 0) > 0 then
        if (v_fee->>'jenis') = 'per_cup' then
          v_additional_fees := v_additional_fees + (coalesce((v_fee->>'nominal')::numeric, 0) * v_total_cups);
        else
          v_additional_fees := v_additional_fees + coalesce((v_fee->>'nominal')::numeric, 0);
        end if;
      end if;
    end loop;
  end if;

  v_server_total := public.round_to_step(
    v_subtotal_dasar * (1 - v_discount_percent / 100) + v_additional_fees,
    v_pembulatan
  );

  v_est_min := least(
    v_server_total,
    public.round_to_step(
      (v_total_cups * coalesce(v_min_unit_price, 0)) * (1 - v_discount_percent / 100) + v_additional_fees,
      v_pembulatan
    )
  );
  v_est_maks := greatest(
    v_server_total,
    public.round_to_step(
      (v_total_cups * coalesce(v_max_unit_price, 0)) * (1 - v_discount_percent / 100) + v_additional_fees,
      v_pembulatan
    )
  );

  insert into public.quotes (
    nama, whatsapp, event_type_id, tanggal_acara,
    item, budget, estimasi_min, estimasi_maks, catatan,
    status, harga_final, catatan_internal
  )
  values (
    v_clean_name, v_clean_wa, p_event_type_id, p_tanggal_acara,
    v_clean_items, p_budget, v_est_min, v_est_maks, v_clean_note,
    'baru', null, ''
  )
  returning id into v_new_id;

  return v_new_id;
end;
$$;

-- 9. Fungsi RPC publik aman: create_order(...) -> mengembalikan id saja
create or replace function public.create_order(
  p_nama text,
  p_whatsapp text default '',
  p_item jsonb default '[]'::jsonb,
  p_metode text default 'whatsapp',
  p_cara_terima text default 'Ambil di gerai',
  p_catatan text default '',
  p_bukti_bayar_path text default '',
  p_honeypot text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_clean_name text := trim(coalesce(p_nama, ''));
  v_clean_wa text := trim(coalesce(p_whatsapp, ''));
  v_clean_note text := trim(coalesce(p_catatan, ''));
  v_clean_proof text := trim(coalesce(p_bukti_bayar_path, ''));
  v_clean_delivery text := case
    when p_cara_terima in ('Ambil di gerai', 'Diantar') then p_cara_terima
    else 'Ambil di gerai'
  end;
  v_entry jsonb;
  v_prod_id uuid;
  v_qty int;
  v_size_label text;
  v_prod_nama text;
  v_harga_min int;
  v_ukuran jsonb;
  v_size_entry jsonb;
  v_size_delta int;
  v_unit_price int;
  v_total int := 0;
  v_clean_items jsonb := '[]'::jsonb;
  v_status_bayar text;
  v_new_id uuid;
begin
  -- Anti-spam honeypot
  if length(trim(coalesce(p_honeypot, ''))) > 0 then
    raise exception 'Pesanan ditolak.';
  end if;

  if char_length(v_clean_name) < 1 or char_length(v_clean_name) > 100 then
    raise exception 'Nama pemesan wajib diisi (maksimal 100 karakter).';
  end if;
  if char_length(v_clean_wa) > 30 then
    raise exception 'Nomor WhatsApp terlalu panjang.';
  end if;
  if char_length(v_clean_note) > 500 then
    raise exception 'Catatan maksimal 500 karakter.';
  end if;
  if char_length(v_clean_proof) > 500 then
    raise exception 'Path bukti bayar terlalu panjang.';
  end if;
  if p_metode not in ('whatsapp', 'grabfood', 'web') then
    raise exception 'Metode pemesanan tidak valid.';
  end if;
  if p_item is null or jsonb_typeof(p_item) <> 'array'
     or jsonb_array_length(p_item) < 1
     or jsonb_array_length(p_item) > 50 then
    raise exception 'Keranjang harus berisi 1 sampai 50 item.';
  end if;

  for v_entry in select * from jsonb_array_elements(p_item)
  loop
    begin
      v_prod_id := (v_entry->>'product_id')::uuid;
    exception when others then
      raise exception 'Format product_id tidak valid.';
    end;
    v_qty := coalesce((v_entry->>'jumlah')::int, 0);
    if v_qty <= 0 or v_qty > 1000 then
      raise exception 'Jumlah per item harus antara 1 dan 1.000.';
    end if;
    v_size_label := nullif(trim(coalesce(v_entry->>'ukuran_label', '')), '');

    select p.nama, p.harga_min, p.ukuran
      into v_prod_nama, v_harga_min, v_ukuran
      from public.products p
     where p.id = v_prod_id
       and p.tampil = true
       and p.tersedia = true;

    if not found then
      raise exception 'Produk tidak tersedia atau sedang habis.';
    end if;

    v_size_delta := 0;
    if v_size_label is not null and jsonb_typeof(v_ukuran) = 'array' then
      for v_size_entry in select * from jsonb_array_elements(v_ukuran)
      loop
        if lower(trim(coalesce(v_size_entry->>'label', ''))) = lower(v_size_label) then
          v_size_delta := coalesce((v_size_entry->>'selisih_harga')::int, 0);
          v_size_label := v_size_entry->>'label';
          exit;
        end if;
      end loop;
    end if;

    v_unit_price := greatest(0, v_harga_min + v_size_delta);
    v_total := v_total + (v_qty * v_unit_price);

    v_clean_items := v_clean_items || jsonb_build_array(
      jsonb_strip_nulls(
        jsonb_build_object(
          'product_id', v_prod_id,
          'nama', v_prod_nama,
          'jumlah', v_qty,
          'harga', v_unit_price,
          'ukuran_label', v_size_label
        )
      )
    );
  end loop;

  -- Mode prototype: bayar QR di web ('simulation://demo-paid') langsung lunas.
  -- Hapus cabang 'simulation://demo-paid' ini saat payment gateway asli (webhook) aktif.
  v_status_bayar := case
    when p_metode = 'web' and v_clean_proof = 'simulation://demo-paid' then 'lunas'
    when p_metode = 'web' and length(v_clean_proof) > 0 then 'menunggu_verifikasi'
    else 'belum_bayar'
  end;

  insert into public.orders (
    nama, whatsapp, item, total, metode, cara_terima,
    status, status_bayar, bukti_bayar_path, catatan, riwayat_status
  )
  values (
    v_clean_name, v_clean_wa, v_clean_items, v_total, p_metode, v_clean_delivery,
    'baru', v_status_bayar, v_clean_proof, v_clean_note,
    jsonb_build_array(
      jsonb_build_object(
        'status', 'baru',
        'waktu', now(),
        'oleh', case
          when v_status_bayar = 'lunas' then 'pelanggan (QR simulasi lunas)'
          else 'pelanggan'
        end
      )
    )
  )
  returning id into v_new_id;

  return v_new_id;
end;
$$;

grant execute on function public.create_quote(text, text, uuid, date, jsonb, int, text, text) to anon, authenticated;
grant execute on function public.create_order(text, text, jsonb, text, text, text, text, text) to anon, authenticated;

-- 10. Supabase Storage buckets & policies (product-images publik, payment-proofs privat)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 614400, array['image/jpeg', 'image/png', 'image/webp']),
  ('payment-proofs', 'payment-proofs', false, 614400, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "product_images_select_public" on storage.objects;
create policy "product_images_select_public"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product_images_insert_admin" on storage.objects;
create policy "product_images_insert_admin"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_update_admin" on storage.objects;
create policy "product_images_update_admin"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_delete_admin" on storage.objects;
create policy "product_images_delete_admin"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "payment_proofs_select_admin" on storage.objects;
create policy "payment_proofs_select_admin"
  on storage.objects for select
  using (bucket_id = 'payment-proofs' and public.is_admin());

drop policy if exists "payment_proofs_insert_signed_path" on storage.objects;
create policy "payment_proofs_insert_signed_path"
  on storage.objects for insert
  with check (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = 'orders'
  );

drop policy if exists "payment_proofs_delete_admin" on storage.objects;
create policy "payment_proofs_delete_admin"
  on storage.objects for delete
  using (bucket_id = 'payment-proofs' and public.is_admin());

-- 11. Aktifkan Realtime pada orders dan quotes
do $$
begin
  alter publication supabase_realtime add table public.orders;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.quotes;
exception
  when duplicate_object then null;
end $$;
