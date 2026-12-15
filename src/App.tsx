import { MotionConfig } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { CartDrawer } from './components/CartDrawer';
import { FloatingCartBar } from './components/FloatingCartBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HoursLocationSection } from './components/HoursLocationSection';
import { MenuSection } from './components/MenuSection';
import {
  BrandMarqueeStrip,
  ToastNotice,
} from './components/MotionPrimitives';
import { OrderSection } from './components/OrderSection';
import { PackageCalculatorSection } from './components/PackageCalculatorSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import {
  authenticateAdmin,
  createOrderRecord,
  isAdminAuthenticated,
  loadStoredOrders,
  loadStoredProducts,
  logoutAdmin,
  resetStoredProducts,
  saveStoredOrders,
  saveStoredProducts,
  STORAGE_SYNC_KEYS,
  updateOrderStatusInList,
} from './services/deruStore';
import type {
  CartItem,
  DeliveryMethod,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentSimulationStatus,
  ProductItem,
} from './types/deru';
import {
  DEFAULT_MENU_FILTER,
  filterMenuProducts,
  type MenuFilterState,
} from './utils/catalogFilter';
import { getStoreWitaStatus } from './utils/storeHours';

function isAdminPath(pathname: string): boolean {
  return pathname.replace(/\/+$/, '') === '/admin';
}

export default function App() {
  const [routeAdmin, setRouteAdmin] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isAdminPath(window.location.pathname)
      : false,
  );
  const [adminAuth, setAdminAuth] = useState<boolean>(() =>
    isAdminAuthenticated(),
  );

  const [products, setProducts] = useState<ProductItem[]>(() =>
    loadStoredProducts(),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadStoredOrders());
  const [filter, setFilter] = useState<MenuFilterState>(DEFAULT_MENU_FILTER);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orderNote, setOrderNote] = useState('');
  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    function handlePopState() {
      setRouteAdmin(isAdminPath(window.location.pathname));
    }

    function handleStorageSync(e: StorageEvent) {
      if (e.key === STORAGE_SYNC_KEYS.PRODUCTS_STORAGE_KEY) {
        setProducts(loadStoredProducts());
      } else if (e.key === STORAGE_SYNC_KEYS.ORDERS_STORAGE_KEY) {
        setOrders(loadStoredOrders());
      }
    }

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  const storeStatus = useMemo(() => getStoreWitaStatus(), []);
  const visibleProducts = useMemo(
    () => products.filter((p) => p.visible),
    [products],
  );
  const filteredProducts = useMemo(
    () => filterMenuProducts(products, filter),
    [products, filter],
  );
  const cartSummary = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const item of cartItems) {
      const p = products.find((prod) => prod.id === item.productId);
      if (!p || !p.visible || !p.available) continue;
      count += item.quantity;
      total += p.price * item.quantity;
    }
    return { count, total };
  }, [cartItems, products]);

  function showToast(msg: string) {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2200);
  }

  function navigateToAdmin() {
    window.history.pushState({}, '', '/admin');
    setRouteAdmin(true);
    window.scrollTo({ top: 0 });
  }

  function navigateToStore() {
    window.history.pushState({}, '', '/');
    setRouteAdmin(false);
    window.scrollTo({ top: 0 });
  }

  function handleAdminLogin(email: string, password: string): boolean {
    const ok = authenticateAdmin(email, password);
    if (ok) {
      setAdminAuth(true);
      setOrders(loadStoredOrders());
    }
    return ok;
  }

  function handleAdminLogout() {
    logoutAdmin();
    setAdminAuth(false);
  }

  function handleSaveProduct(product: ProductItem) {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      const next = exists
        ? prev.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev];
      saveStoredProducts(next);
      return next;
    });
  }

  function handleDeleteProduct(productId: string) {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== productId);
      saveStoredProducts(next);
      return next;
    });
  }

  function handleResetProducts() {
    const reset = resetStoredProducts();
    setProducts(reset);
  }

  function handleUpdateOrderStatus(orderId: string, nextStatus: OrderStatus) {
    setOrders((prev) => {
      const next = updateOrderStatusInList(prev, orderId, nextStatus);
      saveStoredOrders(next);
      return next;
    });
  }

  function handleAddToCart(productId: string, qtyToAdd = 1, noteTag?: string) {
    const product = products.find((p) => p.id === productId);
    if (!product || !product.available || !product.visible) return;

    setCartItems((prev) => {
      const existing = prev.find((c) => c.productId === productId);
      if (existing) {
        return prev.map((c) =>
          c.productId === productId
            ? { ...c, quantity: c.quantity + qtyToAdd }
            : c,
        );
      }
      return [...prev, { productId, quantity: qtyToAdd }];
    });

    if (noteTag) {
      setOrderNote((prev) => (prev.trim() ? `${prev.trim()}; ${noteTag}` : noteTag));
    }

    showToast(`${qtyToAdd}× ${product.name} masuk pesanan`);
  }

  function handleUpdateCartQuantity(productId: string, nextQty: number) {
    setCartItems((prev) => {
      if (nextQty <= 0) {
        return prev.filter((c) => c.productId !== productId);
      }
      return prev.map((c) =>
        c.productId === productId ? { ...c, quantity: nextQty } : c,
      );
    });
  }

  function handleClearCart() {
    setCartItems([]);
    showToast('Keranjang dikosongkan');
  }

  function handleRecordWhatsAppOrder(payload: {
    customerName: string;
    customerPhone: string;
    deliveryMethod: DeliveryMethod;
    note: string;
    items: OrderItemRecord[];
    total: number;
  }) {
    const newOrder = createOrderRecord({
      ...payload,
      orderMethod: 'WhatsApp',
    });
    setOrders((prev) => {
      const next = [newOrder, ...prev];
      saveStoredOrders(next);
      return next;
    });
  }

  function handleCreateSimulatedWebOrder(payload: {
    customerName: string;
    customerPhone: string;
    deliveryMethod: DeliveryMethod;
    note: string;
    items: OrderItemRecord[];
    total: number;
  }): OrderRecord {
    const newOrder = createOrderRecord({
      ...payload,
      orderMethod: 'Simulasi Web',
      paymentSimulationStatus: 'menunggu',
    });
    setOrders((prev) => {
      const next = [newOrder, ...prev];
      saveStoredOrders(next);
      return next;
    });
    return newOrder;
  }

  function handleUpdateSimulatedPaymentStatus(
    orderId: string,
    simStatus: PaymentSimulationStatus,
  ) {
    setOrders((prev) => {
      const next = prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              paymentSimulationStatus: simStatus,
            }
          : order,
      );
      saveStoredOrders(next);
      return next;
    });
  }

  function scrollToOrderSection() {
    document.getElementById('pesanan')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <MotionConfig reducedMotion="user">
      {routeAdmin ? (
        <AdminPage
          isAuthenticated={adminAuth}
          onLogin={handleAdminLogin}
          onLogout={handleAdminLogout}
          onBackToStore={navigateToStore}
          products={products}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onResetProducts={handleResetProducts}
          orders={adminAuth ? orders : []}
          onUpdateOrderStatus={handleUpdateOrderStatus}
        />
      ) : (
        <div className="min-h-screen bg-[#F6F1E6] text-[#24301F]">
          <a
            href="#konten-utama"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#4C6B32] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            Langsung ke konten utama
          </a>

          <ToastNotice message={toastMessage} />

          <Header
            cartCount={cartSummary.count}
            onOpenCartDrawer={() => setCartDrawerOpen(true)}
          />

          <main id="konten-utama">
            <HeroSection storeStatus={storeStatus} />

            <BrandMarqueeStrip />

            <MenuSection
              filteredProducts={filteredProducts}
              totalVisibleCount={visibleProducts.length}
              filter={filter}
              onChangeFilter={setFilter}
              cartItems={cartItems}
              onAddToCart={(id) => handleAddToCart(id)}
              onUpdateCartQuantity={handleUpdateCartQuantity}
              onOpenDetail={(product) => setDetailProduct(product)}
            />

            <PackageCalculatorSection products={products} />

            <OrderSection
              products={products}
              cartItems={cartItems}
              note={orderNote}
              onChangeNote={setOrderNote}
              onUpdateCartQuantity={handleUpdateCartQuantity}
              onClearCart={handleClearCart}
              onRecordWhatsAppOrder={handleRecordWhatsAppOrder}
              onCreateSimulatedWebOrder={handleCreateSimulatedWebOrder}
              onUpdateSimulatedPaymentStatus={handleUpdateSimulatedPaymentStatus}
              onNotifyToast={showToast}
            />

            <HoursLocationSection
              storeStatus={storeStatus}
              onNotifyToast={showToast}
            />
          </main>

          <Footer
            onOpenAdmin={navigateToAdmin}
            hasFloatingCart={cartSummary.count > 0}
          />

          <FloatingCartBar
            cartCount={cartSummary.count}
            totalAmount={cartSummary.total}
            onOpenDrawer={() => setCartDrawerOpen(true)}
          />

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
            onClose={() => setDetailProduct(null)}
            onAddProductWithNote={(id, qty, tag) =>
              handleAddToCart(id, qty, tag)
            }
          />
        </div>
      )}
    </MotionConfig>
  );
}
