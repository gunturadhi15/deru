import {
  DEFAULT_BANNERS,
  DEFAULT_CATEGORIES,
  DEFAULT_EVENT_TYPES,
  DEFAULT_PRICING_RULES,
  DEFAULT_PRODUCTS_PUBLIC,
  DEFAULT_READY_PACKAGES,
  DEFAULT_STORE_SETTINGS,
  STORAGE_BUCKETS,
  compressImageToBlob,
  getSupabaseClient,
  getTurnstileSiteKey,
  getWitaDateKey,
  isSupabaseConfigured,
  type AdditionalFee,
  type BannerRow,
  type CategoryRow,
  type DeliveryMethod,
  type DiscountTier,
  type EventTypeRow,
  type Json,
  type OrderItemEntry,
  type OrderMethod,
  type PackageItemEntry,
  type PackageRow,
  type PricingRulesRow,
  type ProductRow,
  type ProductSizeOption,
  type QuoteItemEntry,
  type StoreSettingsRow,
  type StoreSocialLinks,
} from '../shared';

export { getTurnstileSiteKey };

export interface PublicStorefrontSnapshot {
  categories: CategoryRow[];
  products: ProductRow[];
  eventTypes: EventTypeRow[];
  pricingRules: PricingRulesRow;
  packages: PackageRow[];
  storeSettings: StoreSettingsRow;
  banners: BannerRow[];
  mode: 'supabase' | 'fallback';
}

export async function fetchPublicStorefront(): Promise<PublicStorefrontSnapshot> {
  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured() || !supabase) {
    return {
      categories: DEFAULT_CATEGORIES,
      products: DEFAULT_PRODUCTS_PUBLIC,
      eventTypes: DEFAULT_EVENT_TYPES,
      pricingRules: DEFAULT_PRICING_RULES,
      packages: DEFAULT_READY_PACKAGES,
      storeSettings: DEFAULT_STORE_SETTINGS,
      banners: DEFAULT_BANNERS,
      mode: 'fallback',
    };
  }

  const [
    catRes,
    prodRes,
    evRes,
    rulesRes,
    pkgRes,
    storeRes,
    bannerRes,
  ] = await Promise.all([
    supabase
      .from('categories')
      .select('id, nama, urutan, aktif')
      .eq('aktif', true)
      .order('urutan', { ascending: true }),
    supabase
      .from('products')
      .select(
        'id, nama, deskripsi, category_id, foto_url, harga_min, harga_maks, ukuran, tersedia, tampil, unggulan, urutan',
      )
      .eq('tampil', true)
      .order('urutan', { ascending: true }),
    supabase
      .from('event_types')
      .select('id, nama, min_cup, catatan, aktif')
      .eq('aktif', true)
      .order('nama', { ascending: true }),
    supabase
      .from('pricing_rules')
      .select('id, diskon_bertingkat, biaya_tambahan, pembulatan')
      .eq('id', 1)
      .maybeSingle(),
    supabase
      .from('packages')
      .select('id, nama, deskripsi, item, harga_paket, aktif')
      .eq('aktif', true)
      .order('created_at', { ascending: true }),
    supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
    supabase
      .from('banners')
      .select('id, gambar_url, judul, tautan, mulai, selesai, aktif, urutan')
      .eq('aktif', true)
      .order('urutan', { ascending: true }),
  ]);

  const firstErr =
    catRes.error ||
    prodRes.error ||
    evRes.error ||
    rulesRes.error ||
    pkgRes.error ||
    storeRes.error ||
    bannerRes.error;

  if (firstErr) {
    throw new Error(`Gagal memuat data dari Supabase: ${firstErr.message}`);
  }

  const today = getWitaDateKey();

  const categories: CategoryRow[] = (catRes.data ?? []).map((c) => ({
    id: c.id,
    nama: c.nama,
    urutan: Number(c.urutan ?? 1),
    aktif: Boolean(c.aktif),
  }));

  const activeCategoryIds = new Set(categories.map((c) => c.id));

  const products: ProductRow[] = (prodRes.data ?? [])
    .filter((p) => activeCategoryIds.size === 0 || activeCategoryIds.has(p.category_id))
    .map((p) => ({
      id: p.id,
      nama: p.nama,
      deskripsi: p.deskripsi,
      category_id: p.category_id,
      foto_url: p.foto_url,
      harga_min: Number(p.harga_min ?? 0),
      harga_maks: Number(p.harga_maks ?? p.harga_min ?? 0),
      ukuran: Array.isArray(p.ukuran)
        ? (p.ukuran as unknown as ProductSizeOption[])
        : [],
      tersedia: Boolean(p.tersedia),
      tampil: Boolean(p.tampil),
      unggulan: Boolean(p.unggulan),
      urutan: Number(p.urutan ?? 1),
    }));

  const eventTypes: EventTypeRow[] = (evRes.data ?? []).map((e) => ({
    id: e.id,
    nama: e.nama,
    min_cup: Number(e.min_cup ?? 20),
    catatan: e.catatan,
    aktif: Boolean(e.aktif),
  }));

  const pricingRules: PricingRulesRow = rulesRes.data
    ? {
        id: 1,
        diskon_bertingkat: Array.isArray(rulesRes.data.diskon_bertingkat)
          ? (rulesRes.data.diskon_bertingkat as unknown as DiscountTier[])
          : DEFAULT_PRICING_RULES.diskon_bertingkat,
        biaya_tambahan: Array.isArray(rulesRes.data.biaya_tambahan)
          ? (rulesRes.data.biaya_tambahan as unknown as AdditionalFee[])
          : [],
        pembulatan: Number(rulesRes.data.pembulatan ?? 500),
      }
    : DEFAULT_PRICING_RULES;

  const packages: PackageRow[] = (pkgRes.data ?? []).map((pkg) => ({
    id: pkg.id,
    nama: pkg.nama,
    deskripsi: pkg.deskripsi,
    item: Array.isArray(pkg.item)
      ? (pkg.item as unknown as PackageItemEntry[])
      : [],
    harga_paket: Number(pkg.harga_paket ?? 0),
    aktif: Boolean(pkg.aktif),
  }));

  const storeSettings: StoreSettingsRow = storeRes.data
    ? {
        id: 1,
        nama: storeRes.data.nama,
        tagline: storeRes.data.tagline,
        alamat: storeRes.data.alamat,
        maps_url: storeRes.data.maps_url,
        jam_buka: storeRes.data.jam_buka,
        jam_tutup: storeRes.data.jam_tutup,
        tutup_sementara: storeRes.data.tutup_sementara,
        pesan_tutup_sementara: storeRes.data.pesan_tutup_sementara,
        whatsapp: storeRes.data.whatsapp,
        grabfood_name: storeRes.data.grabfood_name,
        grabfood_url: storeRes.data.grabfood_url,
        teks_sambutan: storeRes.data.teks_sambutan,
        sosmed:
          storeRes.data.sosmed && typeof storeRes.data.sosmed === 'object'
            ? (storeRes.data.sosmed as unknown as StoreSocialLinks)
            : {},
      }
    : DEFAULT_STORE_SETTINGS;

  const banners: BannerRow[] = (bannerRes.data ?? [])
    .map((b) => ({
      id: b.id,
      gambar_url: b.gambar_url,
      judul: b.judul,
      tautan: b.tautan,
      mulai: b.mulai,
      selesai: b.selesai,
      aktif: Boolean(b.aktif),
      urutan: Number(b.urutan ?? 1),
    }))
    .filter((b) => {
      if (b.mulai && today < b.mulai) return false;
      if (b.selesai && today > b.selesai) return false;
      return true;
    });

  return {
    categories,
    products,
    eventTypes,
    pricingRules,
    packages,
    storeSettings,
    banners,
    mode: 'supabase',
  };
}

async function verifyTurnstileIfRequired(
  honeypot: string,
  turnstileToken?: string,
): Promise<void> {
  if (honeypot.trim().length > 0) {
    throw new Error('Permintaan ditolak.');
  }
  const siteKey = getTurnstileSiteKey();
  if (!siteKey) return;

  const res = await fetch('/api/verify-turnstile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      honeypot,
      token: turnstileToken ?? '',
    }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Verifikasi anti-bot gagal.');
  }
}

export async function submitPublicQuote(params: {
  nama: string;
  whatsapp: string;
  event_type_id: string | null;
  tanggal_acara: string;
  item: QuoteItemEntry[];
  budget: number | null;
  catatan: string;
  honeypot: string;
  turnstileToken?: string;
}): Promise<{ id: string; savedToSupabase: boolean }> {
  await verifyTurnstileIfRequired(params.honeypot, params.turnstileToken);

  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured() || !supabase) {
    return { id: `local-quote-${Date.now()}`, savedToSupabase: false };
  }

  const { data, error } = await supabase.rpc('create_quote', {
    p_nama: params.nama.trim().slice(0, 100),
    p_whatsapp: params.whatsapp.trim().slice(0, 30),
    p_event_type_id: params.event_type_id,
    p_tanggal_acara: params.tanggal_acara || null,
    p_item: params.item as unknown as Json,
    p_budget: params.budget,
    p_catatan: params.catatan.trim().slice(0, 500),
    p_honeypot: params.honeypot,
  });

  if (error || !data) {
    throw new Error(error?.message || 'Gagal mengirim permintaan penawaran.');
  }

  return { id: String(data), savedToSupabase: true };
}

export async function uploadPaymentProofViaSignedUrl(
  file: File,
  honeypot: string,
  turnstileToken?: string,
): Promise<string> {
  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Unggah bukti bayar memerlukan Supabase aktif.');
  }

  const signRes = await fetch('/api/create-payment-upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ honeypot, turnstileToken: turnstileToken ?? '' }),
  });

  const signData = (await signRes.json().catch(() => ({}))) as {
    path?: string;
    token?: string;
    error?: string;
  };

  if (!signRes.ok || !signData.path || !signData.token) {
    if (signRes.status === 404) {
      throw new Error(
        'Unggah bukti bayar membutuhkan Vercel / vercel dev. Untuk demo lokal, klik "Simulasikan lunas (demo)" atau kirim bukti lewat WhatsApp.',
      );
    }
    throw new Error(
      signData.error ||
        'Gagal meminta izin unggah bukti bayar dari server (/api/create-payment-upload).',
    );
  }

  const { blob } = await compressImageToBlob(file, 500 * 1024);
  const { error: uploadErr } = await supabase.storage
    .from(STORAGE_BUCKETS.PAYMENT_PROOFS)
    .uploadToSignedUrl(signData.path, signData.token, blob, {
      contentType: 'image/jpeg',
    });

  if (uploadErr) {
    throw new Error(`Gagal mengunggah bukti bayar: ${uploadErr.message}`);
  }

  return signData.path;
}

export async function submitPublicOrder(params: {
  nama: string;
  whatsapp: string;
  item: OrderItemEntry[];
  metode: OrderMethod;
  cara_terima: DeliveryMethod;
  catatan: string;
  bukti_bayar_path?: string;
  honeypot: string;
  turnstileToken?: string;
}): Promise<{ id: string; savedToSupabase: boolean }> {
  await verifyTurnstileIfRequired(params.honeypot, params.turnstileToken);

  const supabase = getSupabaseClient();
  if (!isSupabaseConfigured() || !supabase) {
    return {
      id: `DRU-${Date.now().toString().slice(-6)}`,
      savedToSupabase: false,
    };
  }

  const rpcItems = params.item.map((entry) => ({
    product_id: entry.product_id,
    jumlah: entry.jumlah,
    ...(entry.ukuran_label ? { ukuran_label: entry.ukuran_label } : {}),
  }));

  const { data, error } = await supabase.rpc('create_order', {
    p_nama: params.nama.trim().slice(0, 100),
    p_whatsapp: params.whatsapp.trim().slice(0, 30),
    p_item: rpcItems as unknown as Json,
    p_metode: params.metode,
    p_cara_terima: params.cara_terima,
    p_catatan: params.catatan.trim().slice(0, 500),
    p_bukti_bayar_path: (params.bukti_bayar_path ?? '').slice(0, 500),
    p_honeypot: params.honeypot,
  });

  if (error || !data) {
    throw new Error(error?.message || 'Gagal mencatat pesanan.');
  }

  return { id: String(data), savedToSupabase: true };
}
