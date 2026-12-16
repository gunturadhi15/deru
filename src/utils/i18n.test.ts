import { describe, expect, it } from 'vitest';
import { EXAMPLE_MENU_PRODUCTS } from '../data/deruData';
import {
  LANGUAGE_OPTIONS,
  getLanguageDirection,
  loadLocaleBundle,
  translateBudgetFeedback,
  translateProductDescription,
} from '../i18n/translations';
import { calculateEventPackage } from './calculator';

describe('Fitur multi-bahasa internasional (15 bahasa lazy-loaded)', () => {
  it('menyediakan kamus lengkap dan terjemahan 24 menu untuk seluruh 15 bahasa', async () => {
    expect(LANGUAGE_OPTIONS.map((o) => o.code)).toEqual([
      'id',
      'en',
      'zh',
      'ja',
      'ko',
      'fr',
      'es',
      'de',
      'it',
      'pt',
      'nl',
      'ru',
      'ar',
      'hi',
      'th',
    ]);

    for (const opt of LANGUAGE_OPTIONS) {
      const bundle = await loadLocaleBundle(opt.code);
      const dict = bundle.dictionary;
      expect(dict.hero.viewMenu.length).toBeGreaterThan(0);
      expect(dict.order.waSendBtn.length).toBeGreaterThan(0);
      expect(dict.calculator.disclaimer.length).toBeGreaterThan(0);
      expect(dict.footer.adminBtn.length).toBeGreaterThan(0);

      expect(getLanguageDirection(opt.code)).toBe(
        opt.code === 'ar' ? 'rtl' : 'ltr',
      );

      for (const product of EXAMPLE_MENU_PRODUCTS) {
        const desc = translateProductDescription(
          product,
          opt.code,
          bundle.productDescriptions,
        );
        expect(desc.length).toBeGreaterThan(0);
        if (opt.code !== 'id') {
          expect(
            bundle.productDescriptions[product.id],
            `Kurang terjemahan ${opt.code} untuk ${product.id}`,
          ).toBeTruthy();
        }
      }
    }
  });

  it('menerjemahkan hasil evaluasi budget di kalkulator dengan menjaga angka Rupiah akurat', async () => {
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

    const enBundle = await loadLocaleBundle('en');
    const enFeedback = translateBudgetFeedback(
      result,
      EXAMPLE_MENU_PRODUCTS,
      selected,
      1900000,
      'en',
      enBundle.dictionary,
    );
    expect(enFeedback.label).toBe('Adjustable');
    expect(enFeedback.advice).toContain('Coconut Matcha');
    expect(enFeedback.advice).toContain('Rp18.000');

    const arBundle = await loadLocaleBundle('ar');
    const arFeedback = translateBudgetFeedback(
      result,
      EXAMPLE_MENU_PRODUCTS,
      selected,
      1900000,
      'ar',
      arBundle.dictionary,
    );
    expect(arFeedback.label).toBe('قابل للتعديل');
    expect(arFeedback.advice).toContain('Coconut Matcha');
  });
});
