import { describe, expect, it } from 'vitest';
import { EXAMPLE_MENU_PRODUCTS } from '../data/deruData';
import {
  LANGUAGE_OPTIONS,
  getCachedLocale,
  loadLocaleBundle,
  translateBudgetFeedback,
  translateProductDescription,
  type LanguageCode,
} from '../i18n/translations';
import type { ProductItem } from '../types/deru';
import { calculateEventPackage } from './calculator';

describe('Tahap 5: Cache lazy locale, fallback kustom, dan semua status budget', () => {
  it('menyimpan cache di memori setelah locale dimuat dan fallback aman untuk menu kustom', async () => {
    const customProduct: ProductItem = {
      id: 'menu-kustom-spesial',
      name: 'Deru Kustom',
      category: 'Matcha',
      price: 25000,
      description: 'Deskripsi khusus dari admin',
      image: '/assets/menu/custom.jpg',
      available: true,
      visible: true,
      createdAt: '2026-12-16T00:00:00.000Z',
    };

    for (const option of LANGUAGE_OPTIONS) {
      const bundle = await loadLocaleBundle(option.code);
      expect(getCachedLocale(option.code)).toBe(bundle);
      expect(
        translateProductDescription(
          customProduct,
          option.code,
          bundle.productDescriptions,
        ),
      ).toBe(customProduct.description);
    }
  });

  it('menerjemahkan seluruh status budget (within_budget, adjustable, over_budget) di semua bahasa asing', async () => {
    const activeProducts = [...EXAMPLE_MENU_PRODUCTS]
      .filter((p) => p.visible && p.available)
      .sort((a, b) => a.price - b.price);
    const lowProduct = activeProducts[0];
    const highProduct = activeProducts[activeProducts.length - 1];
    const selectedIds = [lowProduct.id, highProduct.id];

    const baseCalc = calculateEventPackage(
      {
        eventType: 'Ulang tahun',
        eventDate: '2026-12-20',
        quantity: 20,
        budget: null,
        selectedVariantIds: selectedIds,
      },
      EXAMPLE_MENU_PRODUCTS,
    );

    const withinBudget = baseCalc.upperBound + 50000;
    const adjustableBudget = Math.floor(
      (baseCalc.lowerBound + baseCalc.upperBound) / 2,
    );
    const overBudget = Math.max(1000, baseCalc.lowerBound - 50000);

    const withinResult = calculateEventPackage(
      {
        eventType: 'Ulang tahun',
        eventDate: '2026-12-20',
        quantity: 20,
        budget: withinBudget,
        selectedVariantIds: selectedIds,
      },
      EXAMPLE_MENU_PRODUCTS,
    );
    const adjustableResult = calculateEventPackage(
      {
        eventType: 'Ulang tahun',
        eventDate: '2026-12-20',
        quantity: 20,
        budget: adjustableBudget,
        selectedVariantIds: selectedIds,
      },
      EXAMPLE_MENU_PRODUCTS,
    );
    const overResult = calculateEventPackage(
      {
        eventType: 'Ulang tahun',
        eventDate: '2026-12-20',
        quantity: 20,
        budget: overBudget,
        selectedVariantIds: selectedIds,
      },
      EXAMPLE_MENU_PRODUCTS,
    );

    expect(withinResult.budgetStatus).toBe('within_budget');
    expect(adjustableResult.budgetStatus).toBe('adjustable');
    expect(overResult.budgetStatus).toBe('over_budget');

    const nonDefaultLocales = LANGUAGE_OPTIONS.map((o) => o.code).filter(
      (code): code is Exclude<LanguageCode, 'id'> => code !== 'id',
    );

    for (const locale of nonDefaultLocales) {
      const { dictionary } = await loadLocaleBundle(locale);

      const w = translateBudgetFeedback(
        withinResult,
        EXAMPLE_MENU_PRODUCTS,
        selectedIds,
        withinBudget,
        locale,
        dictionary,
      );
      expect(w.label).toBe(dictionary.calculator.withinBudget);
      expect(w.advice.length).toBeGreaterThan(0);

      const a = translateBudgetFeedback(
        adjustableResult,
        EXAMPLE_MENU_PRODUCTS,
        selectedIds,
        adjustableBudget,
        locale,
        dictionary,
      );
      expect(a.label).toBe(dictionary.calculator.adjustableBudget);
      expect(a.advice.length).toBeGreaterThan(0);

      const o = translateBudgetFeedback(
        overResult,
        EXAMPLE_MENU_PRODUCTS,
        selectedIds,
        overBudget,
        locale,
        dictionary,
      );
      expect(o.label).toBe(dictionary.calculator.overBudget);
      expect(o.advice.length).toBeGreaterThan(0);
    }
  });
});
