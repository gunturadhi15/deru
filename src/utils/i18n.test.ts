import { describe, expect, it } from 'vitest';
import { EXAMPLE_MENU_PRODUCTS } from '../data/deruData';
import {
  LANGUAGE_OPTIONS,
  PRODUCT_DESCRIPTION_TRANSLATIONS,
  TRANSLATIONS,
  translateBudgetFeedback,
  translateProductDescription,
} from '../i18n/translations';
import { calculateEventPackage } from './calculator';

describe('Fitur multi-bahasa (ID, EN, JA, ZH, KO)', () => {
  it('menyediakan kamus lengkap untuk kelima bahasa dan seluruh 24 menu', () => {
    expect(LANGUAGE_OPTIONS.map((o) => o.code)).toEqual([
      'id',
      'en',
      'ja',
      'zh',
      'ko',
    ]);

    for (const opt of LANGUAGE_OPTIONS) {
      const dict = TRANSLATIONS[opt.code];
      expect(dict.hero.viewMenu.length).toBeGreaterThan(0);
      expect(dict.order.waSendBtn.length).toBeGreaterThan(0);
      expect(dict.calculator.disclaimer.length).toBeGreaterThan(0);

      for (const product of EXAMPLE_MENU_PRODUCTS) {
        const desc = translateProductDescription(product, opt.code);
        expect(desc.length).toBeGreaterThan(0);
        if (opt.code !== 'id') {
          expect(PRODUCT_DESCRIPTION_TRANSLATIONS[opt.code][product.id]).toBeTruthy();
        }
      }
    }
  });

  it('menerjemahkan hasil evaluasi budget di kalkulator dengan tetap menjaga angka Rupiah akurat', () => {
    const selected = ['coconut-matcha', 'butterscotch-matcha'];
    const result = calculateEventPackage(
      {
        eventType: 'Ulang tahun',
        eventDate: '2026-12-28',
        quantity: 100,
        budget: 1900000,
        selectedVariantIds: selected,
      },
      EXAMPLE_MENU_PRODUCTS,
    );

    const enFeedback = translateBudgetFeedback(
      result,
      EXAMPLE_MENU_PRODUCTS,
      selected,
      1900000,
      'en',
    );
    expect(enFeedback.label).toBe('Adjustable');
    expect(enFeedback.advice).toContain('Coconut Matcha');
    expect(enFeedback.advice).toContain('Rp18.000');

    const jaFeedback = translateBudgetFeedback(
      result,
      EXAMPLE_MENU_PRODUCTS,
      selected,
      1900000,
      'ja',
    );
    expect(jaFeedback.label).toBe('調整可能');
  });
});
