import type { MenuCategory, ProductItem } from '../types/deru';

export type MenuFilterCategory = 'Semua' | MenuCategory;

export interface MenuFilterState {
  category: MenuFilterCategory;
  query: string;
}

export const DEFAULT_MENU_FILTER: MenuFilterState = {
  category: 'Semua',
  query: '',
};

/**
 * Menyaring daftar menu untuk halaman pembeli:
 * hanya produk dengan visible === true yang ditampilkan, lalu difilter
 * menurut kategori (Semua / Matcha / Coffee) dan kata pencarian.
 */
export function filterMenuProducts(
  products: ProductItem[],
  filter: MenuFilterState,
): ProductItem[] {
  const normalizedQuery = filter.query.trim().toLowerCase();

  return products.filter((item) => {
    if (!item.visible) return false;
    if (filter.category !== 'Semua' && item.category !== filter.category) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const target = `${item.name} ${item.description} ${item.category}`.toLowerCase();
      if (!target.includes(normalizedQuery)) return false;
    }
    return true;
  });
}
