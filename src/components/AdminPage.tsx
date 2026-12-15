import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { ASSETS_PATHS, EVENT_PACKAGE_RULES, STORE_INFO } from '../data/deruData';
import { SPRING_SNAPPY } from '../utils/motionTokens';
import { buildCustomerCrmList } from '../services/deruStore';
import type {
  MenuCategory,
  OrderRecord,
  OrderStatus,
  ProductItem,
} from '../types/deru';
import { calculateEventPackage } from '../utils/calculator';
import { formatRupiah, formatWitaDateTime } from '../utils/formatters';
import { readAndCompressImageFile } from '../utils/imageUpload';
import {
  buildEventPackageWhatsAppMessage,
  buildRegularOrderWhatsAppMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp';

interface AdminPageProps {
  isAuthenticated: boolean;
  onLogin: (email: string, password: string) => boolean;
  onLogout: () => void;
  onBackToStore: () => void;
  products: ProductItem[];
  onSaveProduct: (product: ProductItem) => void;
  onDeleteProduct: (productId: string) => void;
  onResetProducts: () => void;
  orders: OrderRecord[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
}

type AdminTab = 'products' | 'orders' | 'crm' | 'whatsapp';

interface ProductFormState {
  id: string | null;
  name: string;
  category: MenuCategory;
  price: string;
  description: string;
  image: string;
  available: boolean;
  visible: boolean;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  id: null,
  name: '',
  category: 'Matcha',
  price: '20000',
  description: '',
  image: ASSETS_PATHS.menuPlaceholder,
  available: true,
  visible: true,
};

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'baru',
  'diproses',
  'selesai',
  'batal',
];

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  baru: 'bg-[#F3E9D2] text-[#7A4A2B]',
  diproses: 'bg-[#4C6B32]/15 text-[#4C6B32]',
  selesai: 'bg-[#4C6B32] text-[#FFFDF7]',
  batal: 'bg-[#24301F]/15 text-[#53604B]',
};

export function AdminPage({
  isAuthenticated,
  onLogin,
  onLogout,
  onBackToStore,
  products,
  onSaveProduct,
  onDeleteProduct,
  onResetProducts,
  orders,
  onUpdateOrderStatus,
}: AdminPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [formOpen, setFormOpen] = useState(false);
  const [productForm, setProductForm] =
    useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [formError, setFormError] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    OrderStatus | 'semua'
  >('semua');
  const [copiedWaPreview, setCopiedWaPreview] = useState<
    'regular' | 'event' | null
  >(null);

  // CRM hanya dibangun ketika isAuthenticated === true
  const crmList = useMemo(
    () => buildCustomerCrmList(orders, isAuthenticated),
    [orders, isAuthenticated],
  );

  const filteredOrders = useMemo(() => {
    const sorted = [...orders].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    if (orderStatusFilter === 'semua') return sorted;
    return sorted.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const regularWaPreview = useMemo(() => {
    const latestRegular = orders.find((o) => o.items.length > 0);
    if (latestRegular) {
      return buildRegularOrderWhatsAppMessage({
        items: latestRegular.items,
        total: latestRegular.total,
        customerName: latestRegular.customerName,
        deliveryMethod: latestRegular.deliveryMethod,
        note: latestRegular.note,
      });
    }
    const sampleItem = products[0];
    const price = sampleItem?.price ?? 18000;
    return buildRegularOrderWhatsAppMessage({
      items: [
        {
          productId: sampleItem?.id ?? 'matcha-latte',
          productName: sampleItem?.name ?? 'Matcha Latte',
          quantity: 2,
          unitPrice: price,
          subtotal: price * 2,
        },
      ],
      total: price * 2,
      customerName: 'Putri',
      deliveryMethod: 'Ambil di gerai',
      note: 'Es sedang',
    });
  }, [orders, products]);

  const eventWaPreview = useMemo(() => {
    const sampleIds = products.slice(0, 2).map((p) => p.id);
    const sampleInput = {
      eventType: EVENT_PACKAGE_RULES.eventTypes[0],
      eventDate: '2026-12-28',
      quantity: 100,
      budget: 2000000,
      selectedVariantIds: sampleIds,
    };
    const estimate = calculateEventPackage(sampleInput, products);
    return buildEventPackageWhatsAppMessage(sampleInput, estimate, products);
  }, [products]);

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = onLogin(email, password);
    if (!ok) {
      setLoginError('Email atau kata sandi admin belum cocok.');
      return;
    }
    setLoginError('');
    setPassword('');
  }

  if (!isAuthenticated) {
    return (
      <div className="hero-atmosphere relative min-h-screen overflow-hidden px-4 py-10 text-[#F3E9D2] sm:px-6">
        <div
          aria-hidden="true"
          className="artisan-grain pointer-events-none absolute inset-0"
        />
        <div className="relative mx-auto max-w-md">
          <button
            type="button"
            onClick={onBackToStore}
            className="btn-press inline-flex items-center gap-2 rounded-full border border-[#F3E9D2]/25 px-4 py-2 text-xs font-semibold text-[#F3E9D2] hover:bg-[#F3E9D2]/10"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke halaman pembeli</span>
          </button>

          <div className="mt-6 rounded-3xl border border-[#F3E9D2]/15 bg-[#FFFDF7] p-6 text-[#24301F] shadow-xl sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl">
                <img
                  src={ASSETS_PATHS.logo}
                  alt="Logo Gerai Deru"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#24301F]">
                  Masuk Dashboard Admin
                </h1>
                <p className="text-xs text-[#53604B]">{STORE_INFO.name}</p>
              </div>
            </div>

            <p className="mt-4 rounded-2xl bg-[#F6F1E6] p-3 text-xs leading-relaxed text-[#53604B]">
              Halaman ini khusus pemilik gerai untuk mengelola menu, memantau
              pesanan, dan melihat data pelanggan.
            </p>

            <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  Email admin
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@deru.id"
                  className="mt-1 w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] px-3.5 py-2.5 text-sm text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  Kata sandi
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="mt-1 w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] px-3.5 py-2.5 text-sm text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                />
              </div>

              {loginError ? (
                <p
                  role="alert"
                  className="rounded-xl bg-[#7A4A2B]/10 px-3 py-2 text-xs font-semibold text-[#7A4A2B]"
                >
                  {loginError}
                </p>
              ) : null}

              <button
                type="submit"
                className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4C6B32] px-5 py-3 text-sm font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Masuk</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  function openNewProductForm() {
    setProductForm(EMPTY_PRODUCT_FORM);
    setFormError('');
    setFormOpen(true);
  }

  function openEditProductForm(product: ProductItem) {
    setProductForm({
      id: product.id,
      name: product.name,
      category: product.category,
      price: String(product.price),
      description: product.description,
      image: product.image,
      available: product.available,
      visible: product.visible,
    });
    setFormError('');
    setFormOpen(true);
  }

  async function handleUploadPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readAndCompressImageFile(file);
      setProductForm((prev) => ({ ...prev, image: compressed }));
    } catch {
      setFormError('Foto gagal diproses. Coba berkas gambar lain.');
    }
  }

  function handleSubmitProduct(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(productForm.price);
    if (!productForm.name.trim()) {
      setFormError('Nama menu wajib diisi.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError('Harga harus lebih dari 0.');
      return;
    }

    const existing = productForm.id
      ? products.find((p) => p.id === productForm.id)
      : null;

    const slugId =
      productForm.id ??
      `${productForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;

    onSaveProduct({
      id: slugId,
      name: productForm.name.trim(),
      category: productForm.category,
      price: Math.round(numericPrice),
      description: productForm.description.trim() || 'Racikan segar Gerai Deru.',
      image: productForm.image.trim() || ASSETS_PATHS.menuPlaceholder,
      available: productForm.available,
      visible: productForm.visible,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
    setFormOpen(false);
    setFormError('');
  }

  async function handleCopyPreview(text: string, kind: 'regular' | 'event') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWaPreview(kind);
      window.setTimeout(() => setCopiedWaPreview(null), 2000);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F1E6] text-[#24301F]">
      {/* Header Admin */}
      <header className="sticky top-0 z-40 border-b border-[#F3E9D2]/15 bg-[#1F2B18] text-[#F3E9D2]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={ASSETS_PATHS.logo}
              alt="Logo Gerai Deru"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#FFFDF7] sm:text-base">
                Admin Gerai Deru
              </p>
              <p className="hidden text-xs text-[#F3E9D2]/70 sm:block">
                Perubahan menu langsung tampil di halaman pembeli
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onBackToStore}
              className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#F3E9D2]/25 px-3.5 py-1.5 text-xs font-semibold text-[#F3E9D2] hover:bg-[#F3E9D2]/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Halaman pembeli</span>
              <span className="sm:hidden">Toko</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#7A4A2B] px-3.5 py-1.5 text-xs font-semibold text-[#FFFDF7] hover:opacity-90"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Tab Navigasi Admin */}
        <div
          role="tablist"
          aria-label="Menu dashboard admin"
          className="surface-card flex flex-wrap gap-1.5 rounded-3xl p-2"
        >
          {(
            [
              { id: 'products', label: `Produk (${products.length})`, icon: Package },
              { id: 'orders', label: `Pesanan (${orders.length})`, icon: ShoppingBag },
              { id: 'crm', label: `Pelanggan (${crmList.length})`, icon: Users },
              { id: 'whatsapp', label: 'Format WhatsApp', icon: MessageCircle },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`btn-press relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active ? 'text-[#FFFDF7]' : 'text-[#24301F] hover:text-[#4C6B32]'
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="admin-tab-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-[#4C6B32] shadow-xs"
                  />
                ) : null}
                <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: DAFTAR PRODUK */}
        {activeTab === 'products' ? (
          <section className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-[#24301F] sm:text-2xl">
                  Kelola Daftar Menu
                </h1>
                <p className="text-xs text-[#53604B] sm:text-sm">
                  Tambah, ubah harga, sembunyikan sementara, atau tandai stok
                  habis.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onResetProducts}
                  className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#FFFDF7] px-4 py-2 text-xs font-semibold text-[#53604B] hover:bg-[#F3E9D2] hover:text-[#24301F]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset data contoh</span>
                </button>
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah menu</span>
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {formOpen ? (
                <motion.form
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  onSubmit={handleSubmitProduct}
                  className="surface-card mt-5 rounded-3xl border-[#4C6B32]/30 p-5 sm:p-6"
                >
                <h2 className="text-base font-bold text-[#24301F]">
                  {productForm.id ? 'Ubah menu' : 'Tambah menu baru'}
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="produk-nama"
                      className="block text-xs font-semibold text-[#24301F]"
                    >
                      Nama minuman
                    </label>
                    <input
                      id="produk-nama"
                      type="text"
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Matcha Pistachio"
                      className="mt-1 w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] px-3.5 py-2 text-sm text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="produk-kategori"
                        className="block text-xs font-semibold text-[#24301F]"
                      >
                        Kategori
                      </label>
                      <select
                        id="produk-kategori"
                        value={productForm.category}
                        onChange={(e) =>
                          setProductForm((prev) => ({
                            ...prev,
                            category: e.target.value as MenuCategory,
                          }))
                        }
                        className="mt-1 w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] px-3 py-2 text-sm text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                      >
                        <option value="Matcha">Matcha</option>
                        <option value="Coffee">Coffee</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="produk-harga"
                        className="block text-xs font-semibold text-[#24301F]"
                      >
                        Harga (Rp)
                      </label>
                      <input
                        id="produk-harga"
                        type="number"
                        min={1000}
                        step={500}
                        value={productForm.price}
                        onChange={(e) =>
                          setProductForm((prev) => ({
                            ...prev,
                            price: e.target.value,
                          }))
                        }
                        className="tabular-nums mt-1 w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] px-3 py-2 text-sm text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="produk-deskripsi"
                      className="block text-xs font-semibold text-[#24301F]"
                    >
                      Deskripsi rasa
                    </label>
                    <textarea
                      id="produk-deskripsi"
                      rows={2}
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Jelaskan profil rasa secara singkat..."
                      className="mt-1 w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] px-3.5 py-2 text-sm text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-xs font-semibold text-[#24301F]">
                      Foto minuman
                    </span>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <img
                        src={productForm.image || ASSETS_PATHS.menuPlaceholder}
                        alt="Pratinjau foto menu"
                        className="h-14 w-14 rounded-2xl border border-[#24301F]/10 object-cover"
                      />
                      <label className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#24301F]/20 bg-[#F6F1E6] px-4 py-2 text-xs font-semibold text-[#24301F] hover:bg-[#F3E9D2]">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unggah foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadPhoto}
                          className="sr-only"
                        />
                      </label>
                      <input
                        type="text"
                        value={productForm.image}
                        onChange={(e) =>
                          setProductForm((prev) => ({
                            ...prev,
                            image: e.target.value,
                          }))
                        }
                        aria-label="Alamat file foto"
                        placeholder="/assets/menu/placeholder.svg"
                        className="min-w-48 flex-1 rounded-full border border-[#24301F]/15 bg-[#F6F1E6] px-3.5 py-2 text-xs text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-5 sm:col-span-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#24301F]">
                      <input
                        type="checkbox"
                        checked={productForm.available}
                        onChange={(e) =>
                          setProductForm((prev) => ({
                            ...prev,
                            available: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#4C6B32]"
                      />
                      <span>Tersedia (bisa dipesan)</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#24301F]">
                      <input
                        type="checkbox"
                        checked={productForm.visible}
                        onChange={(e) =>
                          setProductForm((prev) => ({
                            ...prev,
                            visible: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#4C6B32]"
                      />
                      <span>Tampilkan di halaman pembeli</span>
                    </label>
                  </div>
                </div>

                {formError ? (
                  <p className="mt-3 text-xs font-semibold text-[#7A4A2B]">
                    {formError}
                  </p>
                ) : null}

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="btn-press rounded-full bg-[#4C6B32] px-5 py-2.5 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
                  >
                    Simpan menu
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="btn-press rounded-full border border-[#24301F]/15 bg-[#F6F1E6] px-5 py-2.5 text-xs font-semibold text-[#24301F] hover:bg-[#F3E9D2]"
                  >
                    Batal
                  </button>
                </div>
              </motion.form>
            ) : null}
            </AnimatePresence>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-[#24301F]/10 bg-[#FFFDF7] p-4 shadow-2xs sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <img
                      src={product.image || ASSETS_PATHS.menuPlaceholder}
                      alt={product.name}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = 'true';
                          img.src = ASSETS_PATHS.menuPlaceholder;
                        }
                      }}
                      className={`h-16 w-16 shrink-0 rounded-2xl object-cover ${
                        product.visible ? '' : 'opacity-45'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-[#24301F]">
                          {product.name}
                        </span>
                        <span className="rounded-full bg-[#F3E9D2] px-2 py-0.5 text-[11px] font-semibold text-[#7A4A2B]">
                          {product.category}
                        </span>
                        {!product.visible ? (
                          <span className="rounded-full bg-[#24301F]/10 px-2 py-0.5 text-[11px] font-semibold text-[#53604B]">
                            Tersembunyi
                          </span>
                        ) : null}
                      </div>
                      <p className="tabular-nums mt-0.5 text-sm font-bold text-[#7A4A2B]">
                        {formatRupiah(product.price)}
                      </p>
                      <p className="truncate text-xs text-[#53604B]">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onSaveProduct({
                          ...product,
                          available: !product.available,
                        })
                      }
                      className={`btn-press rounded-full px-3 py-1.5 text-xs font-semibold ${
                        product.available
                          ? 'bg-[#4C6B32] text-[#FFFDF7]'
                          : 'bg-[#24301F]/15 text-[#24301F]'
                      }`}
                    >
                      {product.available ? 'Tersedia' : 'Habis'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onSaveProduct({
                          ...product,
                          visible: !product.visible,
                        })
                      }
                      aria-label={
                        product.visible
                          ? `Sembunyikan ${product.name}`
                          : `Tampilkan ${product.name}`
                      }
                      title={product.visible ? 'Sembunyikan' : 'Tampilkan'}
                      className="btn-press inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#24301F]/15 bg-[#F6F1E6] text-[#24301F] hover:bg-[#F3E9D2]"
                    >
                      {product.visible ? (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditProductForm(product)}
                      aria-label={`Edit ${product.name}`}
                      className="btn-press inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#24301F]/15 bg-[#F6F1E6] text-[#24301F] hover:bg-[#F3E9D2]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteProduct(product.id)}
                      aria-label={`Hapus ${product.name}`}
                      className="btn-press inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#7A4A2B]/25 bg-[#F6F1E6] text-[#7A4A2B] hover:bg-[#7A4A2B] hover:text-[#FFFDF7]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* TAB 2: REKAP PESANAN */}
        {activeTab === 'orders' ? (
          <section className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-xl font-bold text-[#24301F] sm:text-2xl">
                  Rekap Pesanan Masuk
                </h1>
                <p className="text-xs text-[#53604B] sm:text-sm">
                  Pesanan yang dikirim ke WhatsApp otomatis berstatus
                  &ldquo;baru&rdquo; sampai dikonfirmasi admin.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['semua', ...ORDER_STATUS_OPTIONS] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`btn-press rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                      orderStatusFilter === st
                        ? 'bg-[#4C6B32] text-[#FFFDF7]'
                        : 'border border-[#24301F]/15 bg-[#FFFDF7] text-[#24301F]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="mt-5 rounded-3xl border border-dashed border-[#24301F]/20 bg-[#FFFDF7] p-8 text-center">
                <p className="text-sm font-semibold text-[#24301F]">
                  Belum ada pesanan di kategori ini
                </p>
                <p className="mt-1 text-xs text-[#53604B]">
                  Pesanan yang dikirim pembeli dari halaman depan akan langsung
                  muncul di sini.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-3xl border border-[#24301F]/10 bg-[#FFFDF7] p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums text-xs font-bold text-[#53604B]">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                              STATUS_BADGE_STYLES[order.status]
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="rounded-full bg-[#F6F1E6] px-2.5 py-0.5 text-xs font-semibold text-[#24301F]">
                            {order.orderMethod}
                          </span>
                          {order.paymentSimulationStatus ? (
                            <span className="rounded-full border border-[#4C6B32]/30 px-2.5 py-0.5 text-xs font-semibold text-[#4C6B32]">
                              Simulasi: {order.paymentSimulationStatus}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1.5 text-base font-bold text-[#24301F]">
                          {order.customerName}{' '}
                          {order.customerPhone ? (
                            <span className="tabular-nums text-xs font-medium text-[#53604B]">
                              · {order.customerPhone}
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-[#53604B]">
                          {formatWitaDateTime(order.createdAt)} ·{' '}
                          {order.deliveryMethod}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular-nums text-lg font-extrabold text-[#7A4A2B]">
                          {formatRupiah(order.total)}
                        </span>
                        <select
                          aria-label={`Ubah status pesanan ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(
                              order.id,
                              e.target.value as OrderStatus,
                            )
                          }
                          className="rounded-full border border-[#24301F]/15 bg-[#F6F1E6] px-3 py-1.5 text-xs font-semibold text-[#24301F] focus:border-[#4C6B32] focus:outline-none"
                        >
                          {ORDER_STATUS_OPTIONS.map((statusOption) => (
                            <option key={statusOption} value={statusOption}>
                              Status: {statusOption}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1 rounded-2xl bg-[#F6F1E6] px-3.5 py-2.5 text-xs text-[#24301F]">
                      {order.items.map((item) => (
                        <li
                          key={`${order.id}-${item.productId}`}
                          className="flex items-center justify-between gap-2"
                        >
                          <span>
                            {item.quantity}× {item.productName}
                          </span>
                          <span className="tabular-nums font-semibold text-[#7A4A2B]">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {order.note ? (
                      <p className="mt-2.5 text-xs text-[#53604B]">
                        <strong className="text-[#24301F]">Catatan:</strong>{' '}
                        {order.note}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* TAB 3: DATA PELANGGAN (CRM) */}
        {activeTab === 'crm' ? (
          <section className="mt-6">
            <div>
              <h1 className="text-xl font-bold text-[#24301F] sm:text-2xl">
                Data Pelanggan (CRM)
              </h1>
              <p className="text-xs text-[#53604B] sm:text-sm">
                Rekap nama, nomor kontak, jumlah pesanan, dan total belanja
                (tidak menghitung pesanan batal).
              </p>
            </div>

            {crmList.length === 0 ? (
              <div className="mt-5 rounded-3xl border border-dashed border-[#24301F]/20 bg-[#FFFDF7] p-8 text-center">
                <p className="text-sm font-semibold text-[#24301F]">
                  Belum ada data pelanggan tercatat
                </p>
                <p className="mt-1 text-xs text-[#53604B]">
                  Data pelanggan terbentuk otomatis saat ada pesanan masuk.
                </p>
              </div>
            ) : (
              <div className="mt-5 overflow-hidden rounded-3xl border border-[#24301F]/10 bg-[#FFFDF7] shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#24301F]/10 bg-[#F3E9D2]/60 text-xs font-bold text-[#24301F]">
                      <tr>
                        <th className="px-4 py-3">Nama</th>
                        <th className="px-4 py-3">Nomor</th>
                        <th className="px-4 py-3">Pesanan</th>
                        <th className="px-4 py-3">Total belanja</th>
                        <th className="px-4 py-3">Terakhir pesan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#24301F]/10 text-xs sm:text-sm">
                      {crmList.map((customer) => (
                        <tr key={customer.id}>
                          <td className="px-4 py-3 font-bold text-[#24301F]">
                            {customer.name}
                          </td>
                          <td className="tabular-nums px-4 py-3 text-[#53604B]">
                            {customer.phone || 'Belum diisi'}
                          </td>
                          <td className="tabular-nums px-4 py-3 font-semibold text-[#24301F]">
                            {customer.orderCount}×
                          </td>
                          <td className="tabular-nums px-4 py-3 font-bold text-[#7A4A2B]">
                            {formatRupiah(customer.totalSpent)}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#53604B]">
                            {formatWitaDateTime(customer.lastOrderAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        ) : null}

        {/* TAB 4: PRATINJAU FORMAT WHATSAPP */}
        {activeTab === 'whatsapp' ? (
          <section className="mt-6">
            <div>
              <h1 className="text-xl font-bold text-[#24301F] sm:text-2xl">
                Pratinjau Format Pesan WhatsApp
              </h1>
              <p className="text-xs text-[#53604B] sm:text-sm">
                Format pesan otomatis yang diterima nomor WhatsApp{' '}
                {STORE_INFO.whatsappDisplay} dari pembeli.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-3xl border border-[#24301F]/10 bg-[#FFFDF7] p-5 shadow-2xs">
                <h2 className="text-sm font-bold text-[#24301F]">
                  Format pesanan menu satuan
                </h2>
                <pre className="mt-3 rounded-2xl border border-[#24301F]/10 bg-[#F6F1E6] p-4 font-sans text-xs leading-relaxed whitespace-pre-wrap text-[#24301F]">
                  {regularWaPreview}
                </pre>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyPreview(regularWaPreview, 'regular')
                    }
                    className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#F6F1E6] px-4 py-2 text-xs font-semibold text-[#24301F] hover:bg-[#F3E9D2]"
                  >
                    {copiedWaPreview === 'regular' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#4C6B32]" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Salin format</span>
                      </>
                    )}
                  </button>
                  <a
                    href={buildWhatsAppUrl(regularWaPreview)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Uji buka WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="rounded-3xl border border-[#24301F]/10 bg-[#FFFDF7] p-5 shadow-2xs">
                <h2 className="text-sm font-bold text-[#24301F]">
                  Format tanya paket acara
                </h2>
                <pre className="mt-3 rounded-2xl border border-[#24301F]/10 bg-[#F6F1E6] p-4 font-sans text-xs leading-relaxed whitespace-pre-wrap text-[#24301F]">
                  {eventWaPreview}
                </pre>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyPreview(eventWaPreview, 'event')}
                    className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#F6F1E6] px-4 py-2 text-xs font-semibold text-[#24301F] hover:bg-[#F3E9D2]"
                  >
                    {copiedWaPreview === 'event' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#4C6B32]" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Salin format</span>
                      </>
                    )}
                  </button>
                  <a
                    href={buildWhatsAppUrl(eventWaPreview)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Uji buka WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
