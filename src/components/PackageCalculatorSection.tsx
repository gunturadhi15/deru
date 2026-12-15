import { Calculator, Calendar, Check, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { EVENT_PACKAGE_RULES } from '../data/deruData';
import type { EventCalculatorInput, ProductItem } from '../types/deru';
import { calculateEventPackage } from '../utils/calculator';
import { formatRupiah } from '../utils/formatters';
import {
  buildEventPackageWhatsAppMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp';
import { SPRING_SNAPPY } from '../utils/motionTokens';
import { AnimatedRupiah } from './MotionPrimitives';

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

  const waMessage = useMemo(
    () => buildEventPackageWhatsAppMessage(input, result, products),
    [input, result, products],
  );
  const waHref = useMemo(() => buildWhatsAppUrl(waMessage), [waMessage]);

  const canSendInquiry = !result.belowMinimum && result.hasSelectedVariants;

  // Hitung posisi visual marker budget pada gauge (0..100%)
  const budgetGaugePercent = useMemo(() => {
    if (!input.budget || result.upperBound <= 0) return 0;
    const maxScale = Math.max(result.upperBound * 1.25, input.budget);
    return Math.min(100, Math.max(4, Math.round((input.budget / maxScale) * 100)));
  }, [input.budget, result.upperBound]);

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

  return (
    <section
      id="paket-acara"
      aria-labelledby="heading-paket-acara"
      className="border-y border-[#24301F]/8 bg-[#F3E9D2]/45 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6">
          <h2
            id="heading-paket-acara"
            className="text-2xl font-bold tracking-tight text-[#24301F] sm:text-4xl"
          >
            Kalkulator{' '}
            <span className="font-serif-accent text-3xl font-normal text-[#4C6B32] sm:text-[2.65rem]">
              Paket Acara
            </span>
          </h2>
          <p className="mt-1.5 text-sm text-[#53604B] sm:text-base">
            Hitung kisaran harga untuk ulang tahun, acara kantor, kampus, atau
            pernikahan (minimal {EVENT_PACKAGE_RULES.minQty} gelas, diskon 5%
            mulai {EVENT_PACKAGE_RULES.discountThresholdQty} gelas).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Kalkulator */}
          <div className="surface-card rounded-3xl p-5 sm:p-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="jenis-acara"
                  className="block text-xs font-bold text-[#24301F]"
                >
                  Jenis acara
                </label>
                <select
                  id="jenis-acara"
                  value={input.eventType}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, eventType: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] px-3.5 py-2.5 text-sm font-medium text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                >
                  {EVENT_PACKAGE_RULES.eventTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tanggal-acara"
                  className="block text-xs font-bold text-[#24301F]"
                >
                  Tanggal acara
                </label>
                <div className="relative mt-1.5">
                  <Calendar
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#53604B]"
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
                    className="w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] py-2.5 pr-3.5 pl-10 text-sm font-medium text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="jumlah-gelas"
                  className="block text-xs font-bold text-[#24301F]"
                >
                  Jumlah gelas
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
                  className="tabular-nums mt-1.5 w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] px-3.5 py-2.5 text-sm font-semibold text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QTY_PRESETS.map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() =>
                        setInput((prev) => ({ ...prev, quantity: qty }))
                      }
                      className={`btn-press tabular-nums rounded-full px-3 py-1 text-xs font-semibold ${
                        input.quantity === qty
                          ? 'bg-[#4C6B32] text-[#FFFDF7]'
                          : 'bg-[#F3E9D2] text-[#24301F] hover:bg-[#4C6B32]/15'
                      }`}
                    >
                      {qty} gelas
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="budget-acara"
                  className="block text-xs font-bold text-[#24301F]"
                >
                  Budget (opsional)
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-[#7A4A2B]">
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
                    placeholder="Contoh: 2.000.000"
                    className="tabular-nums w-full rounded-2xl border border-[#24301F]/15 bg-[#F6F1E6] py-2.5 pr-3.5 pl-10 text-sm font-semibold text-[#24301F] placeholder:font-normal placeholder:text-[#53604B]/70 focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[#53604B]">
                  Isi jika ingin cek kecocokan dengan anggaran acara.
                </p>
              </div>
            </div>

            {/* Pilih Varian */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#24301F]">
                  Pilih varian minuman ({input.selectedVariantIds.length} dipilih)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectByCategory('Matcha')}
                    className="btn-press rounded-full bg-[#E6EFE0] px-3 py-1 text-[11px] font-semibold text-[#4C6B32] hover:bg-[#4C6B32] hover:text-[#FFFDF7]"
                  >
                    + Semua Matcha
                  </button>
                  <button
                    type="button"
                    onClick={() => selectByCategory('Coffee')}
                    className="btn-press rounded-full bg-[#F3E4D7] px-3 py-1 text-[11px] font-semibold text-[#7A4A2B] hover:bg-[#7A4A2B] hover:text-[#FFFDF7]"
                  >
                    + Semua Coffee
                  </button>
                  {input.selectedVariantIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setInput((prev) => ({ ...prev, selectedVariantIds: [] }))
                      }
                      className="btn-press rounded-full border border-[#24301F]/15 px-3 py-1 text-[11px] font-semibold text-[#53604B] hover:bg-[#F3E9D2]"
                    >
                      Reset
                    </button>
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
                      className={`btn-press flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left ${
                        disabled
                          ? 'cursor-not-allowed border-[#24301F]/10 bg-[#F6F1E6]/60 opacity-60'
                          : selected
                            ? 'border-[#4C6B32] bg-[#E6EFE0]/70'
                            : 'border-[#24301F]/12 bg-[#F6F1E6] hover:bg-[#F3E9D2]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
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
                        {disabled ? 'Habis' : formatRupiah(product.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Panel Hasil Kisaran */}
          <div className="hero-atmosphere relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-[#F3E9D2] shadow-lg lg:col-span-5">
            <div
              aria-hidden="true"
              className="artisan-grain pointer-events-none absolute inset-0"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3E9D2]/85">
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  <span>Kisaran harga paket</span>
                </span>
                {result.discountApplied ? (
                  <span className="rounded-full bg-[#4C6B32] px-3 py-1 text-xs font-semibold text-[#FFFDF7]">
                    Diskon 5% aktif
                  </span>
                ) : null}
              </div>

              {!result.hasSelectedVariants ? (
                <div className="mt-5 rounded-2xl border border-[#F3E9D2]/20 bg-[#F3E9D2]/10 p-4">
                  <p className="text-base font-bold text-[#FFFDF7]">
                    {result.budgetLabel}
                  </p>
                  <p className="mt-1 text-sm text-[#F3E9D2]/85">
                    {result.budgetAdvice}
                  </p>
                </div>
              ) : result.belowMinimum ? (
                <div className="mt-5 rounded-2xl border border-[#F3E9D2]/20 bg-[#F3E9D2]/10 p-4">
                  <p className="text-lg font-bold text-[#FFFDF7]">
                    Minimal pemesanan {result.minQty} gelas
                  </p>
                  <p className="mt-1 text-sm text-[#F3E9D2]/85">
                    {result.budgetAdvice}
                  </p>
                </div>
              ) : (
                <>
                  <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-2xl font-extrabold tracking-tight text-[#FFFDF7] sm:text-3xl">
                    {result.isSinglePrice ? (
                      <>
                        <span>Sekitar</span>
                        <AnimatedRupiah value={result.lowerBound} />
                      </>
                    ) : (
                      <>
                        <AnimatedRupiah value={result.lowerBound} />
                        <span className="text-[#F3E9D2]/70">–</span>
                        <AnimatedRupiah value={result.upperBound} />
                      </>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[#F3E9D2]/80">
                    Untuk {input.quantity} gelas · harga satuan{' '}
                    {result.minUnitPrice === result.maxUnitPrice
                      ? formatRupiah(result.minUnitPrice)
                      : `${formatRupiah(result.minUnitPrice)} – ${formatRupiah(result.maxUnitPrice)}`}
                    {result.discountApplied ? ' (sudah dikurangi diskon 5%)' : ''}
                  </p>

                  {result.budgetStatus !== 'no_budget' ? (
                    <div
                      className={`mt-5 rounded-2xl border p-4 ${
                        result.budgetStatus === 'within_budget'
                          ? 'border-[#8BD164]/40 bg-[#4C6B32]/30'
                          : result.budgetStatus === 'adjustable'
                            ? 'border-[#F3E9D2]/30 bg-[#F3E9D2]/12'
                            : 'border-[#E69E7A]/40 bg-[#7A4A2B]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#FFFDF7]">
                          {result.budgetLabel}
                        </p>
                        <span className="tabular-nums text-xs font-semibold text-[#F3E9D2]">
                          {formatRupiah(input.budget ?? 0)}
                        </span>
                      </div>

                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#172011]/60">
                        <motion.div
                          initial={false}
                          animate={{ width: `${budgetGaugePercent}%` }}
                          transition={SPRING_SNAPPY}
                          className={`h-full rounded-full ${
                            result.budgetStatus === 'within_budget'
                              ? 'bg-[#8BD164]'
                              : result.budgetStatus === 'adjustable'
                                ? 'bg-[#F3E9D2]'
                                : 'bg-[#E69E7A]'
                          }`}
                        />
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-[#F3E9D2]/90">
                        {result.budgetAdvice}
                      </p>
                    </div>
                  ) : null}
                </>
              )}
            </div>

            <div className="relative mt-6 border-t border-[#F3E9D2]/15 pt-5">
              <p className="text-xs leading-relaxed text-[#F3E9D2]/80">
                {EVENT_PACKAGE_RULES.disclaimer}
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
                  className="btn-press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4C6B32] px-5 py-3 text-sm font-semibold text-[#FFFDF7] shadow-md hover:bg-[#3F5929]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Tanya paket lewat WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-4 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-[#F3E9D2]/15 px-5 py-3 text-sm font-semibold text-[#F3E9D2]/50"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Tanya paket lewat WhatsApp</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
