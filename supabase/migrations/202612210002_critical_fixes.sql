-- ============================================================================
-- Perbaikan Kritikal Keamanan, Validasi RPC, Overflow Int32, & Search Path
-- Aman dijalankan ulang di Supabase SQL Editor setelah skema awal terpasang.
-- Sudah termasuk aturan prototype: QR web ('simulation://demo-paid') -> 'lunas',
-- pesanan WhatsApp -> 'belum_bayar' (pending), unggah bukti foto -> 'menunggu_verifikasi'.
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.round_to_step(val numeric, step_val int)
returns int
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when step_val is null or step_val <= 1 then round(least(2000000000, greatest(0, coalesce(val, 0))))::int
    else least(2000000000, (round(greatest(0, coalesce(val, 0)) / step_val) * step_val))::int
  end;
$$;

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
  v_qty_raw text;
  v_qty int;
  v_prod_nama text;
  v_pub_min int;
  v_pub_maks int;
  v_harga_dasar int;
  v_total_cups bigint := 0;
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
  if p_budget is not null and (p_budget < 0 or p_budget > 2000000000) then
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
    if jsonb_typeof(v_entry) <> 'object' then
      raise exception 'Format item varian tidak valid.';
    end if;

    begin
      v_prod_id := (v_entry->>'product_id')::uuid;
    exception when others then
      raise exception 'Format product_id tidak valid.';
    end;

    v_qty_raw := trim(coalesce(v_entry->>'jumlah', ''));
    if v_qty_raw !~ '^[0-9]+$' then
      raise exception 'Jumlah per varian harus berupa bilangan bulat positif.';
    end if;
    begin
      v_qty := v_qty_raw::int;
    exception when others then
      raise exception 'Jumlah per varian harus antara 1 dan 100.000.';
    end;
    if v_qty <= 0 or v_qty > 100000 then
      raise exception 'Jumlah per varian harus antara 1 dan 100.000.';
    end if;

    select p.nama, p.harga_min, p.harga_maks, coalesce(pp.harga_dasar, p.harga_min)
      into v_prod_nama, v_pub_min, v_pub_maks, v_harga_dasar
      from public.products p
      join public.categories c on c.id = p.category_id and c.aktif = true
      left join public.product_pricing pp on pp.product_id = p.id
     where p.id = v_prod_id
       and p.tampil = true
       and p.tersedia = true;

    if not found then
      raise exception 'Produk tidak tersedia, kategori nonaktif, atau tidak ditemukan.';
    end if;

    v_total_cups := v_total_cups + v_qty;
    if v_total_cups > 1000000 then
      raise exception 'Jumlah total gelas melebihi batas maksimal.';
    end if;
    v_subtotal_dasar := v_subtotal_dasar + (v_qty::numeric * v_harga_dasar::numeric);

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
      if jsonb_typeof(v_tier) = 'object'
         and v_total_cups >= coalesce((v_tier->>'min_cup')::int, 0)
         and coalesce((v_tier->>'min_cup')::int, 0) > v_best_tier_cup then
        v_best_tier_cup := coalesce((v_tier->>'min_cup')::int, 0);
        v_discount_percent := least(90, greatest(0, coalesce((v_tier->>'persen')::numeric, 0)));
      end if;
    end loop;

    for v_fee in select * from jsonb_array_elements(coalesce(v_rules.biaya_tambahan, '[]'::jsonb))
    loop
      if jsonb_typeof(v_fee) = 'object' and coalesce((v_fee->>'nominal')::numeric, 0) > 0 then
        if (v_fee->>'jenis') = 'per_cup' then
          v_additional_fees := v_additional_fees + (coalesce((v_fee->>'nominal')::numeric, 0) * v_total_cups::numeric);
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
      (v_total_cups::numeric * coalesce(v_min_unit_price, 0)::numeric) * (1 - v_discount_percent / 100) + v_additional_fees,
      v_pembulatan
    )
  );
  v_est_maks := greatest(
    v_server_total,
    public.round_to_step(
      (v_total_cups::numeric * coalesce(v_max_unit_price, 0)::numeric) * (1 - v_discount_percent / 100) + v_additional_fees,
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
  v_qty_raw text;
  v_qty int;
  v_size_label text;
  v_size_matched boolean;
  v_prod_nama text;
  v_harga_min int;
  v_ukuran jsonb;
  v_size_entry jsonb;
  v_size_delta int;
  v_unit_price int;
  v_total bigint := 0;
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
  if v_clean_proof <> ''
     and v_clean_proof <> 'simulation://demo-paid'
     and v_clean_proof not like 'orders/%' then
    raise exception 'Path bukti bayar tidak valid.';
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
    if jsonb_typeof(v_entry) <> 'object' then
      raise exception 'Format item keranjang tidak valid.';
    end if;

    begin
      v_prod_id := (v_entry->>'product_id')::uuid;
    exception when others then
      raise exception 'Format product_id tidak valid.';
    end;

    v_qty_raw := trim(coalesce(v_entry->>'jumlah', ''));
    if v_qty_raw !~ '^[0-9]+$' then
      raise exception 'Jumlah per item harus berupa bilangan bulat positif.';
    end if;
    begin
      v_qty := v_qty_raw::int;
    exception when others then
      raise exception 'Jumlah per item harus antara 1 dan 1.000.';
    end;
    if v_qty <= 0 or v_qty > 1000 then
      raise exception 'Jumlah per item harus antara 1 dan 1.000.';
    end if;

    v_size_label := nullif(trim(coalesce(v_entry->>'ukuran_label', '')), '');

    select p.nama, p.harga_min, p.ukuran
      into v_prod_nama, v_harga_min, v_ukuran
      from public.products p
      join public.categories c on c.id = p.category_id and c.aktif = true
     where p.id = v_prod_id
       and p.tampil = true
       and p.tersedia = true;

    if not found then
      raise exception 'Produk tidak tersedia, kategori nonaktif, atau sedang habis.';
    end if;

    v_size_delta := 0;
    v_size_matched := false;
    if v_size_label is not null and jsonb_typeof(v_ukuran) = 'array' then
      for v_size_entry in select * from jsonb_array_elements(v_ukuran)
      loop
        if jsonb_typeof(v_size_entry) = 'object'
           and lower(trim(coalesce(v_size_entry->>'label', ''))) = lower(v_size_label) then
          v_size_delta := coalesce((v_size_entry->>'selisih_harga')::int, 0);
          v_size_label := v_size_entry->>'label';
          v_size_matched := true;
          exit;
        end if;
      end loop;
    end if;

    if v_size_label is not null and not v_size_matched then
      if jsonb_typeof(v_ukuran) = 'array' and jsonb_array_length(v_ukuran) > 0 then
        raise exception 'Ukuran "%" tidak tersedia untuk produk "%".', v_size_label, v_prod_nama;
      else
        v_size_label := null;
      end if;
    end if;

    v_unit_price := greatest(0, v_harga_min + v_size_delta);
    v_total := v_total + (v_qty::bigint * v_unit_price::bigint);
    if v_total > 2000000000 then
      raise exception 'Total pesanan melebihi batas maksimal.';
    end if;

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
    v_clean_name, v_clean_wa, v_clean_items, v_total::int, p_metode, v_clean_delivery,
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
