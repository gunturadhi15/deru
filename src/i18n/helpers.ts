import {
  CAT_IDS,
  calculateOverBudgetHints,
  formatRupiah,
  type AdditionalFee,
  type ProductRow,
  type PublicQuoteResult,
} from '../shared';
import { getCachedLocale } from './loader';
import ID_BUNDLE from './locales/id';
import type { LanguageCode, TranslationDictionary } from './types';

function deriveProductSlug(product: ProductRow): string {
  return product.nama
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function translateProductDescription(
  product: ProductRow,
  lang: LanguageCode,
  descriptions?: Record<string, string>,
): string {
  if (lang === 'id') return product.deskripsi;
  const map =
    descriptions ?? getCachedLocale(lang)?.productDescriptions ?? {};
  return map[product.id] ?? map[deriveProductSlug(product)] ?? product.deskripsi;
}

export function translateCategoryLabel(
  categoryId: string,
  categoryName: string,
  lang: LanguageCode,
  t: TranslationDictionary,
): string {
  if (categoryId === 'semua') return t.categories.Semua;
  if (lang === 'id') return categoryName;
  const lowerName = categoryName.trim().toLowerCase();
  if (categoryId === CAT_IDS.MATCHA || lowerName === 'matcha') {
    return t.categories.Matcha;
  }
  if (categoryId === CAT_IDS.COFFEE || lowerName === 'coffee') {
    return t.categories.Coffee;
  }
  if (
    categoryId === CAT_IDS.NON_COFFEE ||
    lowerName === 'non-coffee' ||
    lowerName === 'lainnya' ||
    categoryName === categoryId
  ) {
    return t.categories.Lainnya;
  }
  return categoryName;
}

export function translateBudgetFeedback(
  result: PublicQuoteResult,
  products: ProductRow[],
  selectedVariantIds: string[],
  budget: number | null,
  lang: LanguageCode,
  dictionary?: TranslationDictionary,
  extra?: { jumlahCup?: number; biayaTambahan?: AdditionalFee[] },
): { label: string; advice: string } {
  if (lang === 'id') {
    return {
      label: result.budgetLabel,
      advice: result.budgetAdvice,
    };
  }

  const dict = (
    dictionary ??
    getCachedLocale(lang)?.dictionary ??
    ID_BUNDLE.dictionary
  ).calculator;

  if (result.budgetStatus === 'within_budget' && budget !== null) {
    const remaining = budget - result.upperBound;
    return {
      label: dict.withinBudget,
      advice:
        remaining > 0
          ? dict.withinBudgetAdvice(formatRupiah(remaining))
          : dict.withinBudgetExact,
    };
  }

  if (result.budgetStatus === 'adjustable') {
    const names = products
      .filter(
        (p) =>
          p.tampil &&
          p.tersedia &&
          selectedVariantIds.includes(p.id) &&
          Math.min(p.harga_min, p.harga_maks) === result.minUnitPrice,
      )
      .map((p) => p.nama)
      .slice(0, 2)
      .join(', ');
    return {
      label: dict.adjustableBudget,
      advice: dict.adjustableAdvice(names, formatRupiah(result.minUnitPrice)),
    };
  }

  if (result.budgetStatus === 'over_budget' && budget !== null) {
    const { affordableQty, cheaperOutside } = calculateOverBudgetHints({
      budget,
      safeQty: extra?.jumlahCup ?? 0,
      minUnitPrice: result.minUnitPrice,
      discountPercent: result.discountPercent,
      additionalFeesTotal: result.additionalFeesTotal,
      biayaTambahan: extra?.biayaTambahan ?? [],
      allProducts: products,
      selectedVariantIds,
    });

    const lead =
      affordableQty >= result.minCup
        ? dict.overBudgetAdviceAffordable(affordableQty)
        : dict.overBudgetAdviceReduce;
    const tail = cheaperOutside
      ? dict.overBudgetAdviceSwap(
          cheaperOutside.nama,
          formatRupiah(
            Math.min(cheaperOutside.harga_min, cheaperOutside.harga_maks),
          ),
        )
      : dict.overBudgetAdviceCheaper;

    return {
      label: dict.overBudget,
      advice: `${lead}${tail}`,
    };
  }

  return {
    label: result.budgetLabel,
    advice: result.budgetAdvice,
  };
}
