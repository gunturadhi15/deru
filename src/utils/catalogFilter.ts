import type { ProductRow } from '../shared';

export interface MenuFilterState {
  categoryId: string;
  query: string;
}

export const DEFAULT_MENU_FILTER: MenuFilterState = {
  categoryId: 'semua',
  query: '',
};

export function filterMenuProducts(
  products: ProductRow[],
  filter: MenuFilterState,
  categoryNames: Record<string, string> = {},
): ProductRow[] {
  const normalizedQuery = filter.query.trim().toLowerCase();

  return products.filter((item) => {
    if (!item.tampil) return false;
    if (filter.categoryId !== 'semua' && item.category_id !== filter.categoryId) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const catName = categoryNames[item.category_id] ?? item.category_id;
      const target = `${item.nama} ${item.deskripsi} ${catName}`.toLowerCase();
      if (!target.includes(normalizedQuery)) return false;
    }
    return true;
  });
}
