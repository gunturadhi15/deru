import { describe, expect, it } from 'vitest';
import { EXAMPLE_MENU_PRODUCTS } from '../data/deruData';
import { DEFAULT_MENU_FILTER, filterMenuProducts } from './catalogFilter';
import { getStoreWitaStatus } from './storeHours';

describe('Tahap 1: Status jam buka WITA & filter menu', () => {
  it('menandai Sedang buka pada jam 13.00–20.59 WITA dan Sedang tutup di luar jam tersebut', () => {
    expect(getStoreWitaStatus(new Date('2026-12-15T05:00:00Z')).label).toBe(
      'Sedang buka',
    );
    expect(getStoreWitaStatus(new Date('2026-12-15T12:59:00Z')).label).toBe(
      'Sedang buka',
    );
    expect(getStoreWitaStatus(new Date('2026-12-15T04:59:00Z')).label).toBe(
      'Sedang tutup',
    );
    expect(getStoreWitaStatus(new Date('2026-12-15T13:00:00Z')).label).toBe(
      'Sedang tutup',
    );
  });

  it('menyaring 24 menu Gerai Deru berdasarkan kategori, pencarian, dan menyembunyikan menu yang visible=false', () => {
    const sample = [
      ...EXAMPLE_MENU_PRODUCTS,
      {
        ...EXAMPLE_MENU_PRODUCTS[0],
        id: 'hidden-drink',
        name: 'Menu Tersembunyi',
        visible: false,
      },
    ];

    const all = filterMenuProducts(sample, DEFAULT_MENU_FILTER);
    expect(all.some((p) => p.id === 'hidden-drink')).toBe(false);
    expect(all.length).toBe(24);

    const matchaOnly = filterMenuProducts(sample, {
      category: 'Matcha',
      query: '',
    });
    expect(matchaOnly.length).toBe(15);
    expect(matchaOnly.every((p) => p.category === 'Matcha')).toBe(true);

    const coffeeOnly = filterMenuProducts(sample, {
      category: 'Coffee',
      query: '',
    });
    expect(coffeeOnly.length).toBe(7);

    const otherOnly = filterMenuProducts(sample, {
      category: 'Lainnya',
      query: '',
    });
    expect(otherOnly.map((p) => p.id)).toEqual([
      'authentic-thai-tea',
      'susu-pistachio',
    ]);

    const searchPistachio = filterMenuProducts(sample, {
      category: 'Semua',
      query: 'pistachio',
    });
    expect(searchPistachio.map((p) => p.id)).toEqual([
      'matcha-pistachio',
      'kopi-pistachio',
      'susu-pistachio',
    ]);
  });
});
