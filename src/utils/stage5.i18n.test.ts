import { describe, expect, it } from 'vitest';
import { EXAMPLE_MENU_PRODUCTS } from '../data/deruData';
import {
  LANGUAGE_OPTIONS,
  PRODUCT_DESCRIPTION_TRANSLATIONS,
  TRANSLATIONS,
  translateBudgetFeedback,
  translateProductDescription,
  type LanguageCode,
} from '../i18n/translations';
import type { ProductItem } from '../types/deru';
import { calculateEventPackage } from './calculator';

const EXPECTED_LOCALES: LanguageCode[] = ['id', 'en', 'ja', 'zh', 'ko'];
const NON_ID_LOCALES: Exclude<LanguageCode, 'id'>[] = ['en', 'ja', 'zh', 'ko'];

describe('Tahap 5: Terjemahan multi-bahasa ringan (ID, EN, JA, ZH, KO)', () => {
  it('menyediakan seluruh 5 bahasa pada LANGUAGE_OPTIONS dan kamus TRANSLATIONS', () => {
    expect(LANGUAGE_OPTIONS.map((opt) => opt.code)).toEqual(EXPECTED_LOCALES);
    for (const locale of EXPECTED_LOCALES) {
      expect(TRANSLATIONS[locale]).toBeDefined();
      expect(TRANSLATIONS[locale].nav.menu.trim().length).toBeGreaterThan(0);
      expect(TRANSLATIONS[locale].hero.viewMenu.trim().length).toBeGreaterThan(0);
      expect(TRANSLATIONS[locale].order.waSendBtn.trim().length).toBeGreaterThan(0);
    }
  });

  it('menerjemahkan seluruh 24 menu contoh ke EN/JA/ZH/KO dan memberi fallback aman untuk produk kustom', () => {
    expect(EXAMPLE_MENU_PRODUCTS).toHaveLength(24);

    for (const product of EXAMPLE_MENU_PRODUCTS) {
      expect(translateProductDescription(product, 'id')).toBe(product.description);
      for (const locale of NON_ID_LOCALES) {
        const translated = PRODUCT_DESCRIPTION_TRANSLATIONS[locale][product.id];
        expect(translated, `Kurang terjemahan ${locale} untuk ${product.id}`).toBeTruthy();
        expect(translateProductDescription(product, locale)).toBe(translated);
      }
    }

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

    for (const locale of EXPECTED_LOCALES) {
      expect(translateProductDescription(customProduct, locale)).toBe(
        customProduct.description,
      );
    }
  });

  it('menerjemahkan umpan balik budget kalkulator untuk status within_budget, adjustable, dan over_budget', () => {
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
    const adjustableBudget = Math.floor((baseCalc.lowerBound + baseCalc.upperBound) / 2);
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

    for (const locale of NON_ID_LOCALES) {
      const w = translateBudgetFeedback(
        withinResult,
        EXAMPLE_MENU_PRODUCTS,
        selectedIds,
        withinBudget,
        locale,
      );
      expect(w.label).toBe(TRANSLATIONS[locale].calculator.withinBudget);
      expect(w.advice.length).toBeGreaterThan(0);

      const a = translateBudgetFeedback(
        adjustableResult,
        EXAMPLE_MENU_PRODUCTS,
        selectedIds,
        adjustableBudget,
        locale,
      );
      expect(a.label).toBe(TRANSLATIONS[locale].calculator.adjustableBudget);
      expect(a.advice.length).toBeGreaterThan(0);

      const o = translateBudgetFeedback(
        overResult,
        EXAMPLE_MENU_PRODUCTS,
        selectedIds,
        overBudget,
        locale,
      );
      expect(o.label).toBe(TRANSLATIONS[locale].calculator.overBudget);
      expect(o.advice.length).toBeGreaterThan(0);
    }
  });
});
