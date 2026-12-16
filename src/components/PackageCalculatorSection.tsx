import { Calendar, Check, MessageCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EVENT_PACKAGE_RULES } from '../data/deruData';
import { translateBudgetFeedback } from '../i18n/translations';
import { useLanguage } from '../i18n/useLanguage';
import type { EventCalculatorInput, ProductItem } from '../types/deru';
import { calculateEventPackage } from '../utils/calculator';
import { formatRupiah } from '../utils/formatters';
import {
  buildEventPackageWhatsAppMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp';
import { EditorialReveal } from './MotionPrimitives';

interface PackageCalculatorSectionProps {
  products: ProductItem[];
  onRecordEventInquiry?: (
    input: EventCalculatorInput,
    rangeDisplay: string,
    lowerBound: number,
  ) => void;
}

const QTY_PRESETS = [20, 50, 100, 150] as const;

export function PackageCalculatorSection({
  products,
  onRecordEventInquiry,
}: PackageCalculatorSectionProps) {
  const { lang, t } = useLanguage();
  const visibleProducts = useMemo(
    () => products.filter((p) => p.visible),
    [products],
  );

  const [input, setInput] = useState<EventCalculatorInput>(() => ({
    eventType: EVENT_PACKAGE_RULES.eventTypes[0],
    eventDate: '',
    quantity: 100,
    budget: null,
    selectedVariantIds: ['coconut-matcha', 'butterscotch-matcha'].filter(
      (id) => visibleProducts.some((p) => p.id === id && p.available),
    ),
  }));

  const [budgetRaw, setBudgetRaw] = useState('');

  const result = useMemo(
    () => calculateEventPackage(input, products),
    [input, products],
  );

  const localizedRangeDisplay = useMemo(() => {
    if (!result.hasSelectedVariants) return '';
    return result.isSinglePrice
      ? `${t.calculator.singlePrefix} ${formatRupiah(result.lowerBound)}`
      : `${formatRupiah(result.lowerBound)} – ${formatRupiah(result.upperBound)}`;
  }, [result, t.calculator.singlePrefix]);

  const budgetFeedback = useMemo(
    () =>
      translateBudgetFeedback(
        result,
        products,
        input.selectedVariantIds,
        input.budget,
        lang,
        t,
      ),
    [result, products, input.selectedVariantIds, input.budget, lang, t],
  );

  const waMessage = useMemo(
    () => buildEventPackageWhatsAppMessage(input, result, products),
    [input, result, products],
  );
  const waHref = useMemo(() => buildWhatsAppUrl(waMessage), [waMessage]);

  const canSendInquiry = !result.belowMinimum && result.hasSelectedVariants;

  function toggleVariant(variantId: string) {
    setInput((prev) => {
      const exists = prev.selectedVariantIds.includes(variantId);
      return {
        ...prev,
        selectedVariantIds: exists
          ? prev.selectedVariantIds.filter((id) => id !== variantId)
          : [...prev.selectedVariantIds, variantId],
      };
    });
  }

  function selectByCategory(category: 'Matcha' | 'Coffee') {
    const ids = visibleProducts
      .filter((p) => p.available && p.category === category)
      .map((p) => p.id);
    setInput((prev) => ({
      ...prev,
      selectedVariantIds: Array.from(new Set([...prev.selectedVariantIds, ...ids])),
    }));
  }

  function handleBudgetChange(raw: string) {
    const digits = raw.replace(/[^0-9]/g, '');
    setBudgetRaw(digits);
    setInput((prev) => ({
      ...prev,
      budget: digits.length > 0 ? Number(digits) : null,
    }));
  }

  const unitPriceRangeText =
    result.minUnitPrice === result.maxUnitPrice
      ? formatRupiah(result.minUnitPrice)
      : `${formatRupiah(result.minUnitPrice)} – ${formatRupiah(result.maxUnitPrice)}`;

  return (
    <section
      id="paket-acara"
      aria-labelledby="heading-paket-acara"
      className="border-y border-[#24301F]/10 bg-[#F3E9D2]/60 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <EditorialReveal>
          <div className="mb-8 max-w-2xl">
            <h2
              id="heading-paket-acara"
              className="text-2xl font-bold tracking-tight text-[#24301F] sm:text-4xl"
            >
              {t.calculator.titleBefore}
              <span className="font-serif-accent text-3xl font-normal text-[#4C6B32] sm:text-[2.65rem]">
                {t.calculator.titleAccent}
              </span>
            </h2>
            <p className="mt-1.5 text-sm text-[#5A6652] sm:text-base">
              {t.calculator.subtitle(
                EVENT_PACKAGE_RULES.minQty,
                EVENT_PACKAGE_RULES.discountThresholdQty,
              )}
            </p>
          </div>
        </EditorialReveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Kalkulator */}
          <div className="editorial-card rounded-3xl p-5 sm:p-7 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="jenis-acara"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  {t.calculator.eventTypeLabel}
                </label>
                <select
                  id="jenis-acara"
                  value={input.eventType}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, eventType: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] px-3.5 py-2.5 text-sm font-medium text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                >
                  {EVENT_PACKAGE_RULES.eventTypes.map((type) => (
                    <option key={type} value={type}>
                      {t.eventTypes[type] ?? type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tanggal-acara"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  {t.calculator.eventDateLabel}
                </label>
                <div className="relative mt-1.5">
                  <Calendar
                    className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#5A6652]"
                    aria-hidden="true"
                  />
                  <input
                    id="tanggal-acara"
                    type="date"
                    value={input.eventDate}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        eventDate: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] py-2.5 ps-10 pe-3.5 text-sm font-medium text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="jumlah-gelas"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  {t.calculator.quantityLabel}
                </label>
                <input
                  id="jumlah-gelas"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={input.quantity || ''}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      quantity: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="tabular-nums mt-1.5 w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] px-3.5 py-2.5 text-sm font-semibold text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QTY_PRESETS.map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() =>
                        setInput((prev) => ({ ...prev, quantity: qty }))
                      }
                      className={`btn-press tabular-nums rounded-full px-3 py-1 text-xs font-medium ${
                        input.quantity === qty
                          ? 'bg-[#1F2B18] text-[#FFFDF7]'
                          : 'border border-[#24301F]/14 bg-[#FFFDF7] text-[#24301F] hover:border-[#24301F]/30'
                      }`}
                    >
                      {qty} {t.calculator.cupUnit}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="budget-acara"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  {t.calculator.budgetLabel}
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-sm font-semibold text-[#7A4A2B]">
                    Rp
                  </span>
                  <input
                    id="budget-acara"
                    type="text"
                    inputMode="numeric"
                    value={
                      budgetRaw
                        ? Number(budgetRaw).toLocaleString('id-ID')
                        : ''
                    }
                    onChange={(e) => handleBudgetChange(e.target.value)}
                    placeholder={t.calculator.budgetPlaceholder}
                    className="tabular-nums w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] py-2.5 ps-10 pe-3.5 text-sm font-semibold text-[#24301F] placeholder:font-normal placeholder:text-[#5A6652]/70 focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[#5A6652]">
                  {t.calculator.budgetHint}
                </p>
              </div>
            </div>

            {/* Pilih Varian */}
            <div className="mt-6 border-t border-[#24301F]/10 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#24301F]">
                  {t.calculator.variantsLabel(input.selectedVariantIds.length)}
                </span>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => selectByCategory('Matcha')}
                    className="font-medium text-[#4C6B32] hover:underline"
                  >
                    {t.calculator.selectAllMatcha}
                  </button>
                  <span className="text-[#24301F]/25">·</span>
                  <button
                    type="button"
                    onClick={() => selectByCategory('Coffee')}
                    className="font-medium text-[#7A4A2B] hover:underline"
                  >
                    {t.calculator.selectAllCoffee}
                  </button>
                  {input.selectedVariantIds.length > 0 ? (
                    <>
                      <span className="text-[#24301F]/25">·</span>
                      <button
                        type="button"
                        onClick={() =>
                          setInput((prev) => ({
                            ...prev,
                            selectedVariantIds: [],
                          }))
                        }
                        className="font-medium text-[#5A6652] hover:text-[#24301F]"
                      >
                        {t.calculator.reset}
                      </button>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="mt-3 grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {visibleProducts.map((product) => {
                  const selected = input.selectedVariantIds.includes(product.id);
                  const disabled = !product.available;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected}
                      onClick={() => toggleVariant(product.id)}
                      className={`btn-press flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-start ${
                        disabled
                          ? 'cursor-not-allowed border-[#24301F]/8 bg-[#F6F1E6]/60 opacity-55'
                          : selected
                            ? 'border-[#4C6B32] bg-[#F3E9D2]/60'
                            : 'border-[#24301F]/12 bg-[#F6F1E6] hover:border-[#24301F]/28'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? 'border-[#4C6B32] bg-[#4C6B32] text-[#FFFDF7]'
                              : 'border-[#24301F]/25 bg-[#FFFDF7]'
                          }`}
                        >
                          {selected ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : null}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#24301F]">
                          {product.name}
                        </span>
                      </div>
                      <span className="tabular-nums shrink-0 text-xs font-bold text-[#7A4A2B]">
                        {disabled ? t.menu.soldOut : formatRupiah(product.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Panel Hasil Kisaran */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#1F2B18] p-6 text-[#F3E9D2] sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#F3E9D2]/75">
                  {t.calculator.estimateTitle}
                </span>
                {result.discountApplied ? (
                  <span className="rounded-full border border-[#F3E9D2]/25 px-3 py-0.5 text-xs font-medium text-[#F3E9D2]">
                    {t.calculator.discountBadge}
                  </span>
                ) : null}
              </div>

              {!result.hasSelectedVariants ? (
                <div className="mt-5 border-t border-[#F3E9D2]/15 pt-5">
                  <p className="text-lg font-bold text-[#FFFDF7]">
                    {t.calculator.pickOneTitle}
                  </p>
                  <p className="mt-1.5 text-sm text-[#F3E9D2]/80">
                    {t.calculator.pickOneAdvice}
                  </p>
                </div>
              ) : result.belowMinimum ? (
                <div className="mt-5 border-t border-[#F3E9D2]/15 pt-5">
                  <p className="text-lg font-bold text-[#FFFDF7]">
                    {t.calculator.minQtyWarning(result.minQty)}
                  </p>
                </div>
              ) : (
                <>
                  <p className="tabular-nums mt-4 text-2xl font-bold tracking-tight text-[#FFFDF7] sm:text-3xl">
                    {localizedRangeDisplay}
                  </p>
                  <p className="mt-2 text-xs text-[#F3E9D2]/75">
                    {t.calculator.summaryLine(
                      input.quantity,
                      unitPriceRangeText,
                      result.discountApplied,
                    )}
                  </p>

                  {result.budgetStatus !== 'no_budget' ? (
                    <div className="mt-6 rounded-2xl border border-[#F3E9D2]/20 bg-[#F3E9D2]/8 p-4">
                      <p className="text-sm font-bold text-[#FFFDF7]">
                        {budgetFeedback.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#F3E9D2]/85">
                        {budgetFeedback.advice}
                      </p>
                    </div>
                  ) : null}
                </>
              )}
            </div>

            <div className="mt-8 border-t border-[#F3E9D2]/15 pt-5">
              <p className="text-xs leading-relaxed text-[#F3E9D2]/75">
                {t.calculator.disclaimer}
              </p>

              {canSendInquiry ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    onRecordEventInquiry?.(
                      input,
                      result.rangeDisplay,
                      result.lowerBound,
                    )
                  }
                  className="btn-press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4C6B32] px-5 py-3 text-sm font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.calculator.askWa}</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-4 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-[#F3E9D2]/12 px-5 py-3 text-sm font-semibold text-[#F3E9D2]/45"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.calculator.askWa}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
