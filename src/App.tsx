import {
  DEFAULT_CATEGORIES,
  DEFAULT_EVENT_TYPES,
  DEFAULT_PRICING_RULES,
  DEFAULT_PRODUCTS_PUBLIC,
  DEFAULT_READY_PACKAGES,
  DEFAULT_STORE_SETTINGS,
  getStoreWitaStatus,
  isSupabaseConfigured,
  type BannerRow,
  type CategoryRow,
  type EventTypeRow,
  type PackageRow,
  type PricingRulesRow,
  type ProductRow,
  type StoreSettingsRow,
} from './shared';
import { MotionConfig } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HoursLocationSection } from './components/HoursLocationSection';
import { MenuSection } from './components/MenuSection';
import { OrderSection } from './components/OrderSection';
import { PackageCalculatorSection } from './components/PackageCalculatorSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { LanguageProvider } from './i18n/LanguageProvider';
import { useLanguage } from './i18n/useLanguage';
import { fetchPublicStorefront } from './services/webSupabase';
import type { CartEntry } from './types/cart';
import {
  loadStoredCart,
  resolveCartDetails,
  saveStoredCart,
} from './utils/cartHelpers';
import {
  DEFAULT_MENU_FILTER,
  filterMenuProducts,
  type MenuFilterState,
} from './utils/catalogFilter';

function DeruStorefrontContent() {
  const { t } = useLanguage();

  const [categories, setCategories] =
    useState<CategoryRow[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] =
    useState<ProductRow[]>(DEFAULT_PRODUCTS_PUBLIC);
  const [eventTypes, setEventTypes] =
    useState<EventTypeRow[]>(DEFAULT_EVENT_TYPES);
  const [pricingRules, setPricingRules] = useState<PricingRulesRow>(
    DEFAULT_PRICING_RULES,
  );
  const [packages, setPackages] = useState<PackageRow[]>(
    DEFAULT_READY_PACKAGES,
  );
  const [storeSettings, setStoreSettings] = useState<StoreSettingsRow>(
    DEFAULT_STORE_SETTINGS,
  );
  const [banners, setBanners] = useState<BannerRow[]>([]);

  const [loading, setLoading] = useState<boolean>(() => isSupabaseConfigured());
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<MenuFilterState>(DEFAULT_MENU_FILTER);
  const [cartItems, setCartItems] = useState<CartEntry[]>(loadStoredCart);
  const [orderNote, setOrderNote] = useState('');
  const [detailProduct, setDetailProduct] = useState<ProductRow | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  useEffect(() => {
    saveStoredCart(cartItems);
  }, [cartItems]);

  function applyStorefrontSnapshot(
    snap: Awaited<ReturnType<typeof fetchPublicStorefront>>,
  ) {
    setCategories(snap.categories);
    setProducts(snap.products);
    setEventTypes(snap.eventTypes);
    setPricingRules(snap.pricingRules);
    setPackages(snap.packages);
    setStoreSettings(snap.storeSettings);
    setBanners(snap.banners);
    setLoadError(null);
  }

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let cancelled = false;
    void fetchPublicStorefront()
      .then((snap) => {
        if (cancelled) return;
        applyStorefrontSnapshot(snap);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Gagal memuat data katalog dari Supabase.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRetryLoad() {
    setLoading(true);
    setLoadError(null);
    try {
      const snap = await fetchPublicStorefront();
      applyStorefrontSnapshot(snap);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data katalog dari Supabase.',
      );
    } finally {
      setLoading(false);
    }
  }

  const storeStatus = useMemo(
    () => getStoreWitaStatus(storeSettings),
    [storeSettings],
  );

  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) map[c.id] = c.nama;
    return map;
  }, [categories]);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.tampil),
    [products],
  );

  const filteredProducts = useMemo(
    () => filterMenuProducts(products, filter, categoryNameMap),
    [products, filter, categoryNameMap],
  );

  const cartCount = useMemo(
    () => resolveCartDetails(cartItems, products).totalCount,
    [cartItems, products],
  );

  function handleAddToCart(params: {
    product: ProductRow;
    quantity?: number;
    ukuranLabel?: string;
    unitPrice?: number;
    noteTag?: string;
  }) {
    const { product } = params;
    if (!product.tersedia || !product.tampil) return;
    const qtyToAdd = Math.min(1000, Math.max(1, Math.floor(params.quantity ?? 1)));
    const unitPrice = Math.max(0, params.unitPrice ?? product.harga_min);
    const cartKey = params.ukuranLabel
      ? `${product.id}::${params.ukuranLabel}`
      : product.id;

    setCartItems((prev) => {
      const existing = prev.find((c) => c.cartKey === cartKey);
      if (existing) {
        return prev.map((c) =>
          c.cartKey === cartKey
            ? {
                ...c,
                quantity: Math.min(1000, c.quantity + qtyToAdd),
                unitPrice,
              }
            : c,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          ukuranLabel: params.ukuranLabel,
          unitPrice,
          quantity: qtyToAdd,
        },
      ];
    });

    if (params.noteTag) {
      const tag = params.noteTag;
      setOrderNote((prev) => (prev.trim() ? `${prev.trim()}; ${tag}` : tag));
    }
  }

  function handleUpdateCartQuantity(cartKey: string, nextQty: number) {
    setCartItems((prev) => {
      const clamped = Math.min(1000, Math.floor(nextQty));
      if (!Number.isFinite(clamped) || clamped <= 0) {
        return prev.filter((c) => c.cartKey !== cartKey);
      }
      return prev.map((c) =>
        c.cartKey === cartKey ? { ...c, quantity: clamped } : c,
      );
    });
  }

  function handleClearCart() {
    setCartItems([]);
  }

  function scrollToOrderSection() {
    document.getElementById('pesanan')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen bg-[#F6F1E6] text-[#24301F]">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#4C6B32] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.skipToContent}
      </a>

      <Header
        storeSettings={storeSettings}
        cartCount={cartCount}
        onOpenCartDrawer={() => setCartDrawerOpen(true)}
      />

      <main id="konten-utama">
        <HeroSection
          storeSettings={storeSettings}
          storeStatus={storeStatus}
          banners={banners}
        />

        <MenuSection
          categories={categories}
          filteredProducts={filteredProducts}
          totalVisibleCount={visibleProducts.length}
          loading={loading}
          loadError={loadError}
          onRetryLoad={() => void handleRetryLoad()}
          filter={filter}
          onChangeFilter={setFilter}
          cartItems={cartItems}
          onAddDefaultToCart={(product) => handleAddToCart({ product })}
          onUpdateCartQuantity={handleUpdateCartQuantity}
          onOpenDetail={(product) => setDetailProduct(product)}
        />

        <PackageCalculatorSection
          products={products}
          categories={categories}
          eventTypes={eventTypes}
          pricingRules={pricingRules}
          packages={packages}
          storeSettings={storeSettings}
        />

        <OrderSection
          products={products}
          storeSettings={storeSettings}
          cartItems={cartItems}
          note={orderNote}
          onChangeNote={setOrderNote}
          onUpdateCartQuantity={handleUpdateCartQuantity}
          onClearCart={handleClearCart}
        />

        <HoursLocationSection
          storeSettings={storeSettings}
          storeStatus={storeStatus}
        />
      </main>

      <Footer storeSettings={storeSettings} />

      <CartDrawer
        open={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        products={products}
        cartItems={cartItems}
        onUpdateCartQuantity={handleUpdateCartQuantity}
        onClearCart={handleClearCart}
        onProceedToOrder={scrollToOrderSection}
      />

      <ProductDetailModal
        product={detailProduct}
        categories={categories}
        onClose={() => setDetailProduct(null)}
        onAddProductWithNote={(params) => handleAddToCart(params)}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <DeruStorefrontContent />
      </LanguageProvider>
    </MotionConfig>
  );
}
