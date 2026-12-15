import {
  ADMIN_DEMO_CREDENTIALS,
  EXAMPLE_MENU_PRODUCTS,
} from '../data/deruData';
import type {
  CustomerCrmRecord,
  DeliveryMethod,
  OrderItemRecord,
  OrderMethod,
  OrderRecord,
  OrderStatus,
  PaymentSimulationStatus,
  ProductItem,
} from '../types/deru';

const PRODUCTS_STORAGE_KEY = 'deru_products_v2';
const ORDERS_STORAGE_KEY = 'deru_orders_v1';
const ADMIN_SESSION_KEY = 'deru_admin_session_v1';

function getSafeStorage(kind: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function loadStoredProducts(): ProductItem[] {
  const storage = getSafeStorage('local');
  if (!storage) return EXAMPLE_MENU_PRODUCTS;
  try {
    const raw = storage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return EXAMPLE_MENU_PRODUCTS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return EXAMPLE_MENU_PRODUCTS;
    }
    return parsed as ProductItem[];
  } catch {
    return EXAMPLE_MENU_PRODUCTS;
  }
}

export function saveStoredProducts(products: ProductItem[]): void {
  const storage = getSafeStorage('local');
  if (!storage) return;
  try {
    storage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Abaikan error kuota agar UI tetap berjalan
  }
}

export function resetStoredProducts(): ProductItem[] {
  saveStoredProducts(EXAMPLE_MENU_PRODUCTS);
  return EXAMPLE_MENU_PRODUCTS;
}

export function loadStoredOrders(): OrderRecord[] {
  const storage = getSafeStorage('local');
  if (!storage) return [];
  try {
    const raw = storage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveStoredOrders(orders: OrderRecord[]): void {
  const storage = getSafeStorage('local');
  if (!storage) return;
  try {
    storage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Abaikan error kuota
  }
}

export function isAdminAuthenticated(): boolean {
  const storage = getSafeStorage('session');
  if (!storage) return false;
  return storage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
}

export function authenticateAdmin(email: string, password: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const valid =
    normalizedEmail === ADMIN_DEMO_CREDENTIALS.email.toLowerCase() &&
    password === ADMIN_DEMO_CREDENTIALS.password;
  if (valid) {
    const storage = getSafeStorage('session');
    storage?.setItem(ADMIN_SESSION_KEY, 'authenticated');
  }
  return valid;
}

export function logoutAdmin(): void {
  const storage = getSafeStorage('session');
  storage?.removeItem(ADMIN_SESSION_KEY);
}

export function createOrderRecord(params: {
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  note: string;
  items: OrderItemRecord[];
  total: number;
  orderMethod: OrderMethod;
  paymentSimulationStatus?: PaymentSimulationStatus;
}): OrderRecord {
  const randomSuffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return {
    id: `DRU-${Date.now().toString().slice(-5)}-${randomSuffix}`,
    createdAt: new Date().toISOString(),
    customerName: params.customerName.trim(),
    customerPhone: params.customerPhone.trim(),
    deliveryMethod: params.deliveryMethod,
    note: params.note.trim(),
    items: params.items,
    total: params.total,
    orderMethod: params.orderMethod,
    // Pesanan baru selalu mulai dari status 'baru' sampai admin mengonfirmasi
    status: 'baru',
    paymentSimulationStatus: params.paymentSimulationStatus,
  };
}

export function updateOrderStatusInList(
  orders: OrderRecord[],
  orderId: string,
  nextStatus: OrderStatus,
): OrderRecord[] {
  return orders.map((order) =>
    order.id === orderId ? { ...order, status: nextStatus } : order,
  );
}

/**
 * Mengagregasi data pelanggan (CRM) dari daftar pesanan.
 * Hanya diakses oleh komponen admin yang sudah lolos autentikasi.
 */
export function buildCustomerCrmList(
  orders: OrderRecord[],
  isAuthenticated: boolean,
): CustomerCrmRecord[] {
  if (!isAuthenticated) {
    return [];
  }

  const map = new Map<string, CustomerCrmRecord>();

  for (const order of orders) {
    const cleanPhone = order.customerPhone.replace(/[^0-9]/g, '');
    const normalizedName = order.customerName.trim().toLowerCase() || 'tamu';
    const key = cleanPhone.length > 0 ? `tel:${cleanPhone}` : `nama:${normalizedName}`;

    const existing = map.get(key);
    const countedSpend = order.status === 'batal' ? 0 : order.total;

    if (!existing) {
      map.set(key, {
        id: key,
        name: order.customerName.trim() || 'Tamu',
        phone: order.customerPhone.trim(),
        orderCount: 1,
        totalSpent: countedSpend,
        lastOrderAt: order.createdAt,
      });
    } else {
      const newerDate =
        order.createdAt > existing.lastOrderAt
          ? order.createdAt
          : existing.lastOrderAt;
      map.set(key, {
        ...existing,
        name: existing.name || order.customerName.trim(),
        phone: existing.phone || order.customerPhone.trim(),
        orderCount: existing.orderCount + 1,
        totalSpent: existing.totalSpent + countedSpend,
        lastOrderAt: newerDate,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    b.lastOrderAt.localeCompare(a.lastOrderAt),
  );
}

export const STORAGE_SYNC_KEYS = {
  PRODUCTS_STORAGE_KEY,
  ORDERS_STORAGE_KEY,
} as const;
