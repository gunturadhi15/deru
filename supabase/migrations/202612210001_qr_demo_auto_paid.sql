-- Prototype mode: pesanan bayar QR di web ('simulation://demo-paid') langsung berstatus 'lunas'.
-- Pesanan lewat WhatsApp tetap berstatus 'belum_bayar' (pending).
-- Pesanan web dengan unggahan foto bukti bayar tetap berstatus 'menunggu_verifikasi'.
-- Saat payment gateway asli (Midtrans/Xendit webhook) aktif nanti, hapus cabang 'simulation://demo-paid'.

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

grant execute on function public.create_order(text, text, jsonb, text, text, text, text, text) to anon, authenticated;
