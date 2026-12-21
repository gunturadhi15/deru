import {
  resolveOrderUnitPrice,
  type OrderItemEntry,
  type ProductRow,
} from '../shared';
import type { CartEntry } from '../types/cart';

const CART_STORAGE_KEY = 'deru_cart_v1';

export interface DetailedCartItem {
  entry: CartEntry;
  product: ProductRow;
  unitPrice: number;
  subtotal: number;
}

export interface ResolvedCartSummary {
  detailedItems: DetailedCartItem[];
  totalAmount: number;
  totalCount: number;
  orderItems: OrderItemEntry[];
}

/**
 * Menghitung detail keranjang berdasarkan data produk terkini agar harga selalu sinkron dengan server.
 */
export function resolveCartDetails(
  cartItems: CartEntry[],
  products: ProductRow[],
): ResolvedCartSummary {
  const productMap = new Map<string, ProductRow>();
  for (const product of products) {
    productMap.set(product.id, product);
  }

  const detailedItems: DetailedCartItem[] = [];
  let totalAmount = 0;
  let totalCount = 0;

  for (const entry of cartItems) {
    if (entry.quantity <= 0) continue;
    const product = productMap.get(entry.productId);
    if (!product || !product.tampil || !product.tersedia) continue;

    const { unitPrice, normalizedSizeLabel } = resolveOrderUnitPrice(
      product,
      entry.ukuranLabel,
    );
    const subtotal = unitPrice * entry.quantity;
    totalAmount += subtotal;
    totalCount += entry.quantity;

    detailedItems.push({
      entry: {
        ...entry,
        ukuranLabel: normalizedSizeLabel,
        unitPrice,
      },
      product,
      unitPrice,
      subtotal,
    });
  }

  const orderItems: OrderItemEntry[] = detailedItems.map(
    ({ entry, product, unitPrice }) => ({
      product_id: product.id,
      nama: product.nama,
      jumlah: entry.quantity,
      harga: unitPrice,
      ...(entry.ukuranLabel ? { ukuran_label: entry.ukuranLabel } : {}),
    }),
  );

  return { detailedItems, totalAmount, totalCount, orderItems };
}

/**
 * Memuat keranjang tersimpan secara aman dari localStorage.
 */
export function loadStoredCart(): CartEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CartEntry =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as CartEntry).cartKey === 'string' &&
          typeof (item as CartEntry).productId === 'string' &&
          typeof (item as CartEntry).quantity === 'number' &&
          Number.isFinite((item as CartEntry).quantity) &&
          (item as CartEntry).quantity > 0,
      )
      .map((item) => ({
        ...item,
        quantity: Math.min(1000, Math.max(1, Math.floor(item.quantity))),
      }));
  } catch {
    return [];
  }
}

/**
 * Menyimpan keranjang ke localStorage secara aman.
 */
export function saveStoredCart(items: CartEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } else {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Abaikan jika browser membatasi akses storage
  }
}
