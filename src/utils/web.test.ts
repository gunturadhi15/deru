import {
  CAT_IDS,
  DEFAULT_CATEGORIES,
  DEFAULT_EVENT_TYPES,
  DEFAULT_PRICING_RULES,
  DEFAULT_PRODUCTS_PUBLIC,
  calculatePublicEventQuote,
  formatRupiah,
} from '../shared';
import { describe, expect, it } from 'vitest';
import {
  translateBudgetFeedback,
  translateProductDescription,
} from '../i18n/helpers';
import {
  LANGUAGE_OPTIONS,
  getCachedLocale,
  getLanguageDirection,
  loadLocaleBundle,
  type LanguageCode,
} from '../i18n/translations';
import { DEFAULT_MENU_FILTER, filterMenuProducts } from './catalogFilter';
import { resolveCartDetails } from './cartHelpers';

describe('Web utama: filter katalog dinamis, kalkulator paket & i18n 15 bahasa', () => {
  it('menyaring 24 produk default per category_id & query serta menyembunyikan tampil=false', () => {
    const sample = [
      ...DEFAULT_PRODUCTS_PUBLIC,
      {
        ...DEFAULT_PRODUCTS_PUBLIC[0],
        id: '99999999-9999-4999-8999-999999999999',
        nama: 'Menu Tersembunyi',
        tampil: false,
      },
    ];

    const categoryMap = Object.fromEntries(
      DEFAULT_CATEGORIES.map((c) => [c.id, c.nama]),
    );

    const all = filterMenuProducts(sample, DEFAULT_MENU_FILTER, categoryMap);
    expect(
      all.some((p) => p.id === '99999999-9999-4999-8999-999999999999'),
    ).toBe(false);
    expect(all.length).toBe(24);

    const matchaOnly = filterMenuProducts(
      sample,
      { categoryId: CAT_IDS.MATCHA, query: '' },
      categoryMap,
    );
    expect(matchaOnly.length).toBe(15);

    const coffeeOnly = filterMenuProducts(
      sample,
      { categoryId: CAT_IDS.COFFEE, query: '' },
      categoryMap,
    );
    expect(coffeeOnly.length).toBe(7);

    const nonCoffeeOnly = filterMenuProducts(
      sample,
      { categoryId: CAT_IDS.NON_COFFEE, query: '' },
      categoryMap,
    );
    expect(nonCoffeeOnly.map((p) => p.nama)).toEqual([
      'Authentic Thai Tea',
      'Susu Pistachio',
    ]);

    const searchPistachio = filterMenuProducts(
      sample,
      { categoryId: 'semua', query: 'pistachio' },
      categoryMap,
    );
    expect(searchPistachio.map((p) => p.nama)).toEqual([
      'Matcha Pistachio',
      'Kopi Pistachio',
      'Susu Pistachio',
    ]);
  });

  it('menjaga terjemahan 15 bahasa, RTL ar, dan cache locale pada ProductRow', async () => {
    const nonDefaultLocales = LANGUAGE_OPTIONS.map((o) => o.code).filter(
      (code): code is Exclude<LanguageCode, 'id'> => code !== 'id',
    );

    expect(getLanguageDirection('ar')).toBe('rtl');
    expect(getLanguageDirection('id')).toBe('ltr');

    for (const locale of nonDefaultLocales) {
      const bundle = await loadLocaleBundle(locale);
      expect(getCachedLocale(locale)).toBe(bundle);

      for (const product of DEFAULT_PRODUCTS_PUBLIC) {
        const desc = translateProductDescription(
          product,
          locale,
          bundle.productDescriptions,
        );
        expect(desc.length).toBeGreaterThan(0);
        expect(desc).not.toBe(product.deskripsi);
      }
    }

    const quoteInput = {
      event_type_id: '33333333-3333-4333-8333-333333333303',
      tanggal_acara: '2026-12-28',
      jumlah_cup: 100,
      budget: 1900000,
      selected_variant_ids: [
        '22222222-2222-4222-8222-222222222205',
        '22222222-2222-4222-8222-222222222214',
      ],
    };
    const quoteRes = calculatePublicEventQuote(
      quoteInput,
      DEFAULT_PRODUCTS_PUBLIC,
      DEFAULT_EVENT_TYPES,
      {
        ...DEFAULT_PRICING_RULES,
        diskon_bertingkat: [{ min_cup: 100, persen: 5 }],
      },
    );

    const enBundle = await loadLocaleBundle('en');
    const feedback = translateBudgetFeedback(
      quoteRes,
      DEFAULT_PRODUCTS_PUBLIC,
      quoteInput.selected_variant_ids,
      1900000,
      'en',
      enBundle.dictionary,
    );
    expect(feedback.label).toBe('Adjustable');
    expect(feedback.advice).toContain('Coconut Matcha');
    expect(feedback.advice).toContain(formatRupiah(18000));

    const resolvedCart = resolveCartDetails(
      [
        {
          cartKey: '22222222-2222-4222-8222-222222222202::Large',
          productId: '22222222-2222-4222-8222-222222222202',
          ukuranLabel: 'Large',
          unitPrice: 1000, // harga stale sengaja berbeda
          quantity: 2,
        },
        {
          cartKey: '22222222-2222-4222-8222-222222222203',
          productId: '22222222-2222-4222-8222-222222222203',
          unitPrice: 12000,
          quantity: 1,
        },
      ],
      [
        {
          ...DEFAULT_PRODUCTS_PUBLIC[1],
          ukuran: [{ label: 'Large', selisih_harga: 4000 }],
        },
        {
          ...DEFAULT_PRODUCTS_PUBLIC[2],
          tersedia: false,
        },
      ],
    );
    expect(resolvedCart.totalCount).toBe(2);
    expect(resolvedCart.totalAmount).toBe(40000);
    expect(resolvedCart.orderItems[0]?.harga).toBe(20000);
  });
});
