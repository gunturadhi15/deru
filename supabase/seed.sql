-- ============================================================================
-- Seed Data Awal Gerai Deru Matcha & Coffee (Supabase)
-- Berisi: 4 kategori, 24 produk contoh + product_pricing, 6 jenis acara,
-- pricing_rules, 1 paket siap pakai, dan 1 baris store_settings asli Deru.
-- ============================================================================

-- 1. Kategori
insert into public.categories (id, nama, urutan, aktif)
values
  ('11111111-1111-4111-8111-111111111101', 'Matcha', 1, true),
  ('11111111-1111-4111-8111-111111111102', 'Coffee', 2, true),
  ('11111111-1111-4111-8111-111111111103', 'Non-Coffee', 3, true),
  ('11111111-1111-4111-8111-111111111104', 'Snack', 4, true)
on conflict (id) do update
  set nama = excluded.nama,
      urutan = excluded.urutan,
      aktif = excluded.aktif;

-- 2. Produk Publik (24 varian resmi Gerai Deru)
insert into public.products (id, nama, deskripsi, category_id, foto_url, harga_min, harga_maks, ukuran, tersedia, tampil, unggulan, urutan)
values
  -- Matcha Series (15 varian)
  ('22222222-2222-4222-8222-222222222201', 'Signature Matchatime', 'Matcha creamy dengan racikan seimbang khas Deru.', '11111111-1111-4111-8111-111111111101', '/assets/menu/signature-matchatime.jpg', 16000, 16000, '[]'::jsonb, true, true, true, 1),
  ('22222222-2222-4222-8222-222222222202', 'Matcha Latte', 'Matcha latte klasik yang lembut dan creamy.', '11111111-1111-4111-8111-111111111101', '/assets/menu/matcha-latte.jpg', 16000, 16000, '[]'::jsonb, true, true, true, 2),
  ('22222222-2222-4222-8222-222222222203', 'Clear Matcha', 'Bubuk matcha murni dengan air dingin yang bersih dan ringan.', '11111111-1111-4111-8111-111111111101', '/assets/menu/clear-matcha.jpg', 12000, 12000, '[]'::jsonb, true, true, false, 3),
  ('22222222-2222-4222-8222-222222222204', 'Orange Matcha', 'Perpaduan jeruk segar dan matcha yang halus.', '11111111-1111-4111-8111-111111111101', '/assets/menu/orange-matcha.jpg', 18000, 18000, '[]'::jsonb, true, true, false, 4),
  ('22222222-2222-4222-8222-222222222205', 'Coconut Matcha', 'Matcha dengan air kelapa segar bernuansa tropis.', '11111111-1111-4111-8111-111111111101', '/assets/menu/coconut-matcha.jpg', 18000, 18000, '[]'::jsonb, true, true, true, 5),
  ('22222222-2222-4222-8222-222222222206', 'Cloud Matcha', 'Matcha ringan dan creamy dengan lapisan foam lembut.', '11111111-1111-4111-8111-111111111101', '/assets/menu/cloud-matcha.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 6),
  ('22222222-2222-4222-8222-222222222207', 'Cold Whisk Matchalatte', 'Matcha latte pekat dan halus dari kocokan dingin.', '11111111-1111-4111-8111-111111111101', '/assets/menu/cold-whisk-matchalatte.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 7),
  ('22222222-2222-4222-8222-222222222208', 'Strawberry Matcha', 'Manis stroberi dan matcha pekat dalam satu gelas.', '11111111-1111-4111-8111-111111111101', '/assets/menu/strawberry-matcha.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 8),
  ('22222222-2222-4222-8222-222222222209', 'Chocolate Matcha', 'Perpaduan harmonis cokelat dan matcha.', '11111111-1111-4111-8111-111111111101', '/assets/menu/chocolate-matcha.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 9),
  ('22222222-2222-4222-8222-222222222210', 'Milky Mango Matcha', 'Susu mangga lembut berpadu dengan matcha creamy.', '11111111-1111-4111-8111-111111111101', '/assets/menu/milky-mango-matcha.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 10),
  ('22222222-2222-4222-8222-222222222211', 'Matcha Coffee', 'Perpaduan matcha creamy dan kopi dalam satu gelas.', '11111111-1111-4111-8111-111111111101', '/assets/menu/matcha-coffee.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 11),
  ('22222222-2222-4222-8222-222222222212', 'Blackcurrant Matcha', 'Asam segar blackcurrant bertemu lembutnya matcha.', '11111111-1111-4111-8111-111111111101', '/assets/menu/blackcurrant-matcha.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 12),
  ('22222222-2222-4222-8222-222222222213', 'Matcha Pistachio', 'Matcha creamy berpadu dengan gurih kacang pistachio.', '11111111-1111-4111-8111-111111111101', '/assets/menu/matcha-pistachio.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 13),
  ('22222222-2222-4222-8222-222222222214', 'Butterscotch Matcha', 'Matcha creamy dengan sirup butterscotch dan remahan renyah.', '11111111-1111-4111-8111-111111111101', '/assets/menu/butterscotch-matcha.jpg', 22000, 22000, '[]'::jsonb, true, true, false, 14),
  ('22222222-2222-4222-8222-222222222215', 'Blue Matcha', 'Bunga telang biru yang unik dengan matcha creamy.', '11111111-1111-4111-8111-111111111101', '/assets/menu/blue-matcha.jpg', 23000, 23000, '[]'::jsonb, true, true, false, 15),

  -- Coffee Series (7 varian)
  ('22222222-2222-4222-8222-222222222216', 'Black Coffee', 'Manual brew kopi hitam dingin dari slow bar Deru.', '11111111-1111-4111-8111-111111111102', '/assets/menu/black-coffee.jpg', 12000, 12000, '[]'::jsonb, true, true, false, 16),
  ('22222222-2222-4222-8222-222222222217', 'Coffee Latte', 'Espresso dan susu segar berpadu lembut dan seimbang.', '11111111-1111-4111-8111-111111111102', '/assets/menu/coffee-latte.jpg', 15000, 15000, '[]'::jsonb, true, true, false, 17),
  ('22222222-2222-4222-8222-222222222218', 'Signature Kopi Deru', 'Racikan kopi susu signature dari slow bar Deru.', '11111111-1111-4111-8111-111111111102', '/assets/menu/signature-kopi-deru.jpg', 17000, 17000, '[]'::jsonb, true, true, true, 18),
  ('22222222-2222-4222-8222-222222222219', 'Kopi Gula Aren', 'Espresso, susu segar, dan manis legit gula aren.', '11111111-1111-4111-8111-111111111102', '/assets/menu/kopi-gula-aren.jpg', 18000, 18000, '[]'::jsonb, true, true, false, 19),
  ('22222222-2222-4222-8222-222222222220', 'Vanila Latte', 'Coffee latte lembut dengan aroma vanila yang harum.', '11111111-1111-4111-8111-111111111102', '/assets/menu/vanila-latte.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 20),
  ('22222222-2222-4222-8222-222222222221', 'Butterscotch Latte', 'Kopi susu creamy dengan sirup butterscotch manis gurih.', '11111111-1111-4111-8111-111111111102', '/assets/menu/butterscotch-latte.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 21),
  ('22222222-2222-4222-8222-222222222222', 'Kopi Pistachio', 'Kopi susu creamy dengan sentuhan gurih pistachio.', '11111111-1111-4111-8111-111111111102', '/assets/menu/kopi-pistachio.jpg', 20000, 20000, '[]'::jsonb, true, true, false, 22),

  -- Non-Coffee Series (2 varian)
  ('22222222-2222-4222-8222-222222222223', 'Authentic Thai Tea', 'Thai tea lembut dari teh Chatramue Thailand yang seimbang.', '11111111-1111-4111-8111-111111111103', '/assets/menu/authentic-thai-tea.jpg', 15000, 15000, '[]'::jsonb, true, true, false, 23),
  ('22222222-2222-4222-8222-222222222224', 'Susu Pistachio', 'Susu segar creamy dengan rasa kacang pistachio yang ringan.', '11111111-1111-4111-8111-111111111103', '/assets/menu/susu-pistachio.jpg', 13000, 13000, '[]'::jsonb, true, true, false, 24)
on conflict (id) do update
  set nama = excluded.nama,
      deskripsi = excluded.deskripsi,
      category_id = excluded.category_id,
      foto_url = excluded.foto_url,
      harga_min = excluded.harga_min,
      harga_maks = excluded.harga_maks,
      urutan = excluded.urutan;

-- 3. Harga Dasar Privat (product_pricing)
insert into public.product_pricing (product_id, harga_dasar)
values
  ('22222222-2222-4222-8222-222222222201', 16000),
  ('22222222-2222-4222-8222-222222222202', 16000),
  ('22222222-2222-4222-8222-222222222203', 12000),
  ('22222222-2222-4222-8222-222222222204', 18000),
  ('22222222-2222-4222-8222-222222222205', 18000),
  ('22222222-2222-4222-8222-222222222206', 20000),
  ('22222222-2222-4222-8222-222222222207', 20000),
  ('22222222-2222-4222-8222-222222222208', 20000),
  ('22222222-2222-4222-8222-222222222209', 20000),
  ('22222222-2222-4222-8222-222222222210', 20000),
  ('22222222-2222-4222-8222-222222222211', 20000),
  ('22222222-2222-4222-8222-222222222212', 20000),
  ('22222222-2222-4222-8222-222222222213', 20000),
  ('22222222-2222-4222-8222-222222222214', 22000),
  ('22222222-2222-4222-8222-222222222215', 23000),
  ('22222222-2222-4222-8222-222222222216', 12000),
  ('22222222-2222-4222-8222-222222222217', 15000),
  ('22222222-2222-4222-8222-222222222218', 17000),
  ('22222222-2222-4222-8222-222222222219', 18000),
  ('22222222-2222-4222-8222-222222222220', 20000),
  ('22222222-2222-4222-8222-222222222221', 20000),
  ('22222222-2222-4222-8222-222222222222', 20000),
  ('22222222-2222-4222-8222-222222222223', 15000),
  ('22222222-2222-4222-8222-222222222224', 13000)
on conflict (product_id) do update
  set harga_dasar = excluded.harga_dasar;

-- 4. Jenis Acara (event_types)
insert into public.event_types (id, nama, min_cup, catatan, aktif)
values
  ('33333333-3333-4333-8333-333333333301', 'Arisan', 20, 'Cocok untuk kumpul santai bersama keluarga atau teman.', true),
  ('33333333-3333-4333-8333-333333333302', 'Rapat kantor', 20, 'Praktis untuk konsumsi rapat, workshop, atau acara tim.', true),
  ('33333333-3333-4333-8333-333333333303', 'Ulang tahun', 20, 'Bisa pilih campuran menu matcha, coffee, dan non-coffee.', true),
  ('33333333-3333-4333-8333-333333333304', 'Acara kampus/sekolah', 20, 'Tersedia penyesuaian paket hemat untuk acara mahasiswa/pelajar.', true),
  ('33333333-3333-4333-8333-333333333305', 'Pernikahan', 50, 'Disarankan konfirmasi minimal H-7 sebelum acara.', true),
  ('33333333-3333-4333-8333-333333333306', 'Lainnya', 20, 'Acara komunitas, syukuran, atau gathering lainnya.', true)
on conflict (id) do update
  set nama = excluded.nama,
      min_cup = excluded.min_cup,
      catatan = excluded.catatan,
      aktif = excluded.aktif;

-- 5. Aturan Harga Paket Acara (1 baris: id = 1)
insert into public.pricing_rules (id, diskon_bertingkat, biaya_tambahan, pembulatan)
values (
  1,
  '[{"min_cup": 20, "persen": 5}, {"min_cup": 100, "persen": 10}]'::jsonb,
  '[]'::jsonb,
  500
)
on conflict (id) do update
  set diskon_bertingkat = excluded.diskon_bertingkat,
      biaya_tambahan = excluded.biaya_tambahan,
      pembulatan = excluded.pembulatan;

-- 6. Paket Siap Pakai Contoh
insert into public.packages (id, nama, deskripsi, item, harga_paket, aktif)
values (
  '44444444-4444-4444-8444-444444444401',
  'Paket Gathering Hemat 20 Cup',
  'Kombinasi Signature Matchatime & Signature Kopi Deru siap saji.',
  '[{"product_id": "22222222-2222-4222-8222-222222222201", "jumlah": 10}, {"product_id": "22222222-2222-4222-8222-222222222218", "jumlah": 10}]'::jsonb,
  315000,
  true
)
on conflict (id) do update
  set nama = excluded.nama,
      deskripsi = excluded.deskripsi,
      item = excluded.item,
      harga_paket = excluded.harga_paket,
      aktif = excluded.aktif;

-- 7. Pengaturan Gerai Asli Deru (1 baris: id = 1)
insert into public.store_settings (
  id, nama, tagline, alamat, maps_url, jam_buka, jam_tutup,
  tutup_sementara, pesan_tutup_sementara, whatsapp, grabfood_name,
  grabfood_url, teks_sambutan, sosmed
)
values (
  1,
  'Gerai Deru Matcha & Coffee',
  'Matcha, Coffee, and Joy',
  'Jl. Letda Kajeng No.14, Dangin Puri Klod, Kec. Denpasar Timur, Kota Denpasar, Bali 80232',
  'https://www.google.com/maps/search/?api=1&query=Jl.+Letda+Kajeng+No.14,+Dangin+Puri+Klod,+Kec.+Denpasar+Timur,+Kota+Denpasar,+Bali+80232',
  '13:00',
  '21:00',
  false,
  'Gerai sedang tutup sementara. Pesanan akan diproses saat gerai buka kembali.',
  '087884632336',
  'Gerai Deru Matcha & Coffe',
  '',
  'Racikan matcha dan kopi segar dari slow bar Deru di Denpasar Timur.',
  '{"instagram": "", "tiktok": ""}'::jsonb
)
on conflict (id) do update
  set nama = excluded.nama,
      tagline = excluded.tagline,
      alamat = excluded.alamat,
      maps_url = excluded.maps_url,
      jam_buka = excluded.jam_buka,
      jam_tutup = excluded.jam_tutup,
      whatsapp = excluded.whatsapp,
      grabfood_name = excluded.grabfood_name;
