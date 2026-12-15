import { EVENT_PACKAGE_RULES } from '../data/deruData';
import type {
  BudgetStatus,
  EventCalculatorInput,
  EventCalculatorResult,
  ProductItem,
} from '../types/deru';
import { formatRupiah } from './formatters';

/**
 * Menghitung kisaran harga paket acara Gerai Deru sesuai aturan di data terpusat.
 * Aturan contoh: minimal 20 gelas, diskon 5% untuk 100 gelas ke atas.
 */
export function calculateEventPackage(
  input: EventCalculatorInput,
  allProducts: ProductItem[],
): EventCalculatorResult {
  const safeQty = Math.max(0, Math.floor(input.quantity || 0));
  const minQty = EVENT_PACKAGE_RULES.minQty;
  const belowMinimum = safeQty < minQty;

  const selectedVariants = allProducts.filter(
    (p) =>
      p.visible &&
      p.available &&
      input.selectedVariantIds.includes(p.id),
  );
  const hasSelectedVariants = selectedVariants.length > 0;

  const discountApplied =
    safeQty >= EVENT_PACKAGE_RULES.discountThresholdQty;
  const discountRate = discountApplied
    ? EVENT_PACKAGE_RULES.discountRate
    : 0;

  if (!hasSelectedVariants) {
    return {
      belowMinimum,
      minQty,
      hasSelectedVariants: false,
      discountApplied,
      discountRate,
      minUnitPrice: 0,
      maxUnitPrice: 0,
      lowerBound: 0,
      upperBound: 0,
      isSinglePrice: true,
      rangeDisplay: 'Belum dihitung',
      budgetStatus: 'no_budget',
      budgetLabel: 'Pilih minimal satu varian',
      budgetAdvice:
        'Centang minimal satu varian minuman di atas untuk melihat kisaran harga.',
    };
  }

  let minUnitPrice = selectedVariants[0].price;
  let maxUnitPrice = selectedVariants[0].price;
  for (const variant of selectedVariants) {
    if (variant.price < minUnitPrice) minUnitPrice = variant.price;
    if (variant.price > maxUnitPrice) maxUnitPrice = variant.price;
  }

  const lowerBound = Math.round(safeQty * minUnitPrice * (1 - discountRate));
  const upperBound = Math.round(safeQty * maxUnitPrice * (1 - discountRate));
  const isSinglePrice = lowerBound === upperBound;
  const rangeDisplay = isSinglePrice
    ? `Sekitar ${formatRupiah(lowerBound)}`
    : `${formatRupiah(lowerBound)} – ${formatRupiah(upperBound)}`;

  if (belowMinimum) {
    return {
      belowMinimum: true,
      minQty,
      hasSelectedVariants: true,
      discountApplied,
      discountRate,
      minUnitPrice,
      maxUnitPrice,
      lowerBound,
      upperBound,
      isSinglePrice,
      rangeDisplay,
      budgetStatus: 'no_budget',
      budgetLabel: `Minimal ${minQty} gelas`,
      budgetAdvice: `Tambahkan jumlah hingga minimal ${minQty} gelas untuk pemesanan paket acara.`,
    };
  }

  const budget =
    input.budget !== null && Number.isFinite(input.budget) && input.budget > 0
      ? input.budget
      : null;

  let budgetStatus: BudgetStatus = 'no_budget';
  let budgetLabel = '';
  let budgetAdvice = '';

  if (budget !== null) {
    if (budget >= upperBound) {
      budgetStatus = 'within_budget';
      budgetLabel = 'Masuk budget';
      const remaining = budget - upperBound;
      budgetAdvice =
        remaining > 0
          ? `Budget mencukupi semua pilihan varian, masih tersisa sekitar ${formatRupiah(remaining)}.`
          : 'Budget pas dengan batas atas pilihan varian saat ini.';
    } else if (budget >= lowerBound) {
      budgetStatus = 'adjustable';
      budgetLabel = 'Bisa disesuaikan';
      const cheaperNames = selectedVariants
        .filter((v) => v.price === minUnitPrice)
        .map((v) => v.name)
        .slice(0, 2)
        .join(', ');
      budgetAdvice = `Pilih porsi lebih banyak ke varian lebih murah (${cheaperNames} · ${formatRupiah(minUnitPrice)}) agar total tetap di dalam budget.`;
    } else {
      budgetStatus = 'over_budget';
      budgetLabel = 'Melebihi budget';
      const discountedMinPrice = minUnitPrice * (1 - discountRate);
      const affordableQty =
        discountedMinPrice > 0
          ? Math.floor(budget / discountedMinPrice)
          : 0;
      const cheaperOutside = allProducts
        .filter(
          (p) =>
            p.visible &&
            p.available &&
            p.price < minUnitPrice &&
            !input.selectedVariantIds.includes(p.id),
        )
        .sort((a, b) => a.price - b.price)[0];

      const suggestions: string[] = [];
      if (affordableQty >= minQty) {
        suggestions.push(
          `kurangi jumlah menjadi sekitar ${affordableQty} gelas`,
        );
      } else {
        suggestions.push('kurangi jumlah gelas atau sesuaikan budget');
      }
      if (cheaperOutside) {
        suggestions.push(
          `ganti ke varian lebih hemat seperti ${cheaperOutside.name} (${formatRupiah(cheaperOutside.price)})`,
        );
      } else {
        suggestions.push('pilih varian dengan harga lebih terjangkau');
      }
      budgetAdvice = `Saran: ${suggestions.join(', atau ')}.`;
    }
  }

  return {
    belowMinimum: false,
    minQty,
    hasSelectedVariants: true,
    discountApplied,
    discountRate,
    minUnitPrice,
    maxUnitPrice,
    lowerBound,
    upperBound,
    isSinglePrice,
    rangeDisplay,
    budgetStatus,
    budgetLabel,
    budgetAdvice,
  };
}
