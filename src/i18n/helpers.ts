import type { EventCalculatorResult, ProductItem } from '../types/deru';
import { formatRupiah } from '../utils/formatters';
import { getCachedLocale } from './loader';
import ID_BUNDLE from './locales/id';
import type { LanguageCode, TranslationDictionary } from './types';

export function translateProductDescription(
  product: ProductItem,
  lang: LanguageCode,
  descriptions?: Record<string, string>,
): string {
  if (lang === 'id') return product.description;
  const map =
    descriptions ?? getCachedLocale(lang)?.productDescriptions ?? {};
  return map[product.id] ?? product.description;
}

export function translateBudgetFeedback(
  result: EventCalculatorResult,
  products: ProductItem[],
  selectedVariantIds: string[],
  budget: number | null,
  lang: LanguageCode,
  dictionary?: TranslationDictionary,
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
          p.visible &&
          p.available &&
          selectedVariantIds.includes(p.id) &&
          p.price === result.minUnitPrice,
      )
      .map((p) => p.name)
      .slice(0, 2)
      .join(', ');
    return {
      label: dict.adjustableBudget,
      advice: dict.adjustableAdvice(names, formatRupiah(result.minUnitPrice)),
    };
  }

  if (result.budgetStatus === 'over_budget' && budget !== null) {
    const discountedMin = result.minUnitPrice * (1 - result.discountRate);
    const affordableQty =
      discountedMin > 0 ? Math.floor(budget / discountedMin) : 0;
    const cheaperOutside = products
      .filter(
        (p) =>
          p.visible &&
          p.available &&
          p.price < result.minUnitPrice &&
          !selectedVariantIds.includes(p.id),
      )
      .sort((a, b) => a.price - b.price)[0];

    const lead =
      affordableQty >= result.minQty
        ? dict.overBudgetAdviceAffordable(affordableQty)
        : dict.overBudgetAdviceReduce;
    const tail = cheaperOutside
      ? dict.overBudgetAdviceSwap(
          cheaperOutside.name,
          formatRupiah(cheaperOutside.price),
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
