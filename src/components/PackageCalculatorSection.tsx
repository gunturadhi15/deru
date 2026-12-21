import {
  CAT_IDS,
  buildEventQuoteWhatsAppMessage,
  buildWhatsAppUrl,
  calculatePublicEventQuote,
  distributeCupQuantities,
  formatRupiah,
  type CategoryRow,
  type EventCalculatorInput,
  type EventTypeRow,
  type PackageRow,
  type PricingRulesRow,
  type ProductRow,
  type StoreSettingsRow,
} from '../shared';
import { Calendar, Check } from 'lucide-react';
import { useMemo, useState, type MouseEvent } from 'react';
import { translateBudgetFeedback } from '../i18n/helpers';
import { useLanguage } from '../i18n/useLanguage';
import { getTurnstileSiteKey, submitPublicQuote } from '../services/webSupabase';
import { HoneypotField } from './HoneypotField';
import { EditorialReveal } from './MotionPrimitives';
import { QuoteResultPanel } from './calculator/QuoteResultPanel';
import { ReadyPackagesGrid } from './calculator/ReadyPackagesGrid';

interface PackageCalculatorSectionProps {
  products: ProductRow[];
  categories?: CategoryRow[];
  eventTypes: EventTypeRow[];
  pricingRules: PricingRulesRow;
  packages: PackageRow[];
  storeSettings: StoreSettingsRow;
}

const QTY_PRESETS = [20, 50, 100, 150] as const;
const DEFAULT_SELECTED_IDS = [
  '22222222-2222-4222-8222-222222222205',
  '22222222-2222-4222-8222-222222222214',
];

export function PackageCalculatorSection({
  products,
  categories = [],
  eventTypes,
  pricingRules,
  packages,
  storeSettings,
}: PackageCalculatorSectionProps) {
  const { lang, t } = useLanguage();
  const visibleProducts = useMemo(
    () => products.filter((p) => p.tampil),
    [products],
  );

  const [input, setInput] = useState<EventCalculatorInput>(() => {
    const presetIds = DEFAULT_SELECTED_IDS.filter((id) =>
      visibleProducts.some((p) => p.id === id && p.tersedia),
    );
    const fallbackIds =
      presetIds.length > 0
        ? presetIds
        : visibleProducts
            .filter((p) => p.tersedia)
            .slice(0, 2)
            .map((p) => p.id);

    return {
      event_type_id: eventTypes[0]?.id ?? '33333333-3333-4333-8333-333333333301',
      tanggal_acara: '',
      jumlah_cup: 100,
      budget: null,
      selected_variant_ids: fallbackIds,
    };
  });

  const [budgetRaw, setBudgetRaw] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerWa, setCustomerWa] = useState('');
  const [eventNote, setEventNote] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [nameError, setNameError] = useState(false);
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteStatusText, setQuoteStatusText] = useState('');
  const [quoteErrorText, setQuoteErrorText] = useState('');

  const effectiveInput = useMemo<EventCalculatorInput>(() => {
    if (
      eventTypes.length > 0 &&
      !eventTypes.some((e) => e.id === input.event_type_id)
    ) {
      return { ...input, event_type_id: eventTypes[0].id };
    }
    return input;
  }, [eventTypes, input]);

  const selectedProducts = useMemo(
    () =>
      visibleProducts.filter(
        (p) => p.tersedia && effectiveInput.selected_variant_ids.includes(p.id),
      ),
    [visibleProducts, effectiveInput.selected_variant_ids],
  );

  const result = useMemo(
    () =>
      calculatePublicEventQuote(
        effectiveInput,
        products,
        eventTypes,
        pricingRules,
      ),
    [effectiveInput, products, eventTypes, pricingRules],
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
        effectiveInput.selected_variant_ids,
        effectiveInput.budget,
        lang,
        t,
        {
          jumlahCup: effectiveInput.jumlah_cup,
          biayaTambahan: pricingRules.biaya_tambahan,
        },
      ),
    [
      result,
      products,
      effectiveInput.selected_variant_ids,
      effectiveInput.budget,
      effectiveInput.jumlah_cup,
      pricingRules.biaya_tambahan,
      lang,
      t,
    ],
  );

  const waMessage = useMemo(
    () =>
      buildEventQuoteWhatsAppMessage(
        effectiveInput,
        result,
        products,
        eventTypes,
        customerName,
      ),
    [effectiveInput, result, products, eventTypes, customerName],
  );
  const waHref = useMemo(
    () => buildWhatsAppUrl(waMessage, storeSettings.whatsapp),
    [waMessage, storeSettings.whatsapp],
  );

  const tooManyVariants =
    selectedProducts.length > Math.max(0, effectiveInput.jumlah_cup);
  const canSendInquiry =
    !result.belowMinimum && result.hasSelectedVariants && !tooManyVariants;
  const firstDiscountRule = pricingRules.diskon_bertingkat[0];

  function toggleVariant(variantId: string) {
    setInput((prev) => {
      const exists = prev.selected_variant_ids.includes(variantId);
      return {
        ...prev,
        selected_variant_ids: exists
          ? prev.selected_variant_ids.filter((id) => id !== variantId)
          : [...prev.selected_variant_ids, variantId],
      };
    });
  }

  function selectByCategory(keyword: 'matcha' | 'coffee') {
    const defaultCatId =
      keyword === 'matcha' ? CAT_IDS.MATCHA : CAT_IDS.COFFEE;
    const matchedCatIds = new Set(
      categories
        .filter((c) => c.nama.trim().toLowerCase() === keyword)
        .map((c) => c.id),
    );
    matchedCatIds.add(defaultCatId);
    const ids = visibleProducts
      .filter((p) => p.tersedia && matchedCatIds.has(p.category_id))
      .map((p) => p.id);
    setInput((prev) => ({
      ...prev,
      selected_variant_ids: Array.from(
        new Set([...prev.selected_variant_ids, ...ids]),
      ),
    }));
  }

  function handleBudgetChange(raw: string) {
    const digits = raw.replace(/[^0-9]/g, '');
    if (!digits) {
      setBudgetRaw('');
      setInput((prev) => ({ ...prev, budget: null }));
      return;
    }
    const capped = Math.min(2_000_000_000, Number(digits));
    setBudgetRaw(String(capped));
    setInput((prev) => ({
      ...prev,
      budget: capped,
    }));
  }

  function handleInquiryClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!canSendInquiry || submittingQuote) {
      e.preventDefault();
      return;
    }
    if (!customerName.trim()) {
      e.preventDefault();
      setNameError(true);
      return;
    }
    if (getTurnstileSiteKey() && !turnstileToken) {
      e.preventDefault();
      setQuoteErrorText('Selesaikan verifikasi keamanan terlebih dahulu.');
      return;
    }

    setNameError(false);
    setQuoteErrorText('');
    setQuoteStatusText('');
    setSubmittingQuote(true);

    const quoteItems = distributeCupQuantities(
      effectiveInput.jumlah_cup,
      selectedProducts,
    );

    void submitPublicQuote({
      nama: customerName.trim(),
      whatsapp: customerWa.trim(),
      event_type_id: effectiveInput.event_type_id || null,
      tanggal_acara: effectiveInput.tanggal_acara,
      item: quoteItems,
      budget: effectiveInput.budget,
      catatan: eventNote.trim(),
      honeypot,
      turnstileToken,
    })
      .then((res) => {
        setQuoteErrorText('');
        setQuoteStatusText(
          res.savedToSupabase
            ? 'Permintaan penawaran tercatat di sistem Deru dan pesan WhatsApp telah dibuka.'
            : 'Ringkasan penawaran dibuka di WhatsApp.',
        );
      })
      .catch((err) => {
        setQuoteStatusText('');
        setQuoteErrorText(
          err instanceof Error
            ? err.message
            : 'Gagal menyimpan permintaan penawaran, silakan kirim lewat WhatsApp.',
        );
      })
      .finally(() => {
        setSubmittingQuote(false);
        if (getTurnstileSiteKey()) setTurnstileResetKey((k) => k + 1);
      });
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
                result.minCup,
                firstDiscountRule?.min_cup ?? 20,
              )}
            </p>
          </div>
        </EditorialReveal>

        <ReadyPackagesGrid packages={packages} storeSettings={storeSettings} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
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
                  value={effectiveInput.event_type_id}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      event_type_id: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] px-3.5 py-2.5 text-sm font-medium text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                >
                  {eventTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {t.eventTypes[type.nama] ?? type.nama}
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
                    value={input.tanggal_acara}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        tanggal_acara: e.target.value,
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
                  max={100000}
                  inputMode="numeric"
                  value={input.jumlah_cup || ''}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      jumlah_cup: Math.min(
                        100000,
                        Math.max(0, Math.floor(Number(e.target.value) || 0)),
                      ),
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
                        setInput((prev) => ({ ...prev, jumlah_cup: qty }))
                      }
                      className={`btn-press tabular-nums rounded-full px-3 py-1 text-xs font-medium ${
                        input.jumlah_cup === qty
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

            <div className="mt-6 border-t border-[#24301F]/10 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#24301F]">
                  {t.calculator.variantsLabel(selectedProducts.length)}
                </span>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => selectByCategory('matcha')}
                    className="font-medium text-[#4C6B32] hover:underline"
                  >
                    {t.calculator.selectAllMatcha}
                  </button>
                  <span className="text-[#24301F]/25">·</span>
                  <button
                    type="button"
                    onClick={() => selectByCategory('coffee')}
                    className="font-medium text-[#7A4A2B] hover:underline"
                  >
                    {t.calculator.selectAllCoffee}
                  </button>
                  {selectedProducts.length > 0 ? (
                    <>
                      <span className="text-[#24301F]/25">·</span>
                      <button
                        type="button"
                        onClick={() =>
                          setInput((prev) => ({
                            ...prev,
                            selected_variant_ids: [],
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

              <div className="mt-3 grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {visibleProducts.map((product) => {
                  const selected =
                    effectiveInput.selected_variant_ids.includes(product.id);
                  const disabled = !product.tersedia;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected && !disabled}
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
                            selected && !disabled
                              ? 'border-[#4C6B32] bg-[#4C6B32] text-[#FFFDF7]'
                              : 'border-[#24301F]/25 bg-[#FFFDF7]'
                          }`}
                        >
                          {selected && !disabled ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : null}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#24301F]">
                          {product.nama}
                        </span>
                      </div>
                      <span className="tabular-nums shrink-0 text-xs font-bold text-[#7A4A2B]">
                        {disabled
                          ? t.menu.soldOut
                          : formatRupiah(product.harga_min)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#24301F]/10 pt-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="quote-nama"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  {t.order.nameLabel} <span className="text-[#7A4A2B]">*</span>
                </label>
                <input
                  id="quote-nama"
                  type="text"
                  maxLength={100}
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (nameError && e.target.value.trim()) setNameError(false);
                  }}
                  placeholder={t.order.namePlaceholder}
                  className={`mt-1 w-full rounded-2xl border bg-[#F6F1E6] px-3.5 py-2 text-sm text-[#24301F] focus:bg-[#FFFDF7] focus:outline-none ${
                    nameError
                      ? 'border-[#7A4A2B]'
                      : 'border-[#24301F]/14 focus:border-[#4C6B32]'
                  }`}
                />
                {nameError ? (
                  <p className="mt-1 text-xs font-medium text-[#7A4A2B]">
                    {t.order.nameRequiredError}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="quote-wa"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  {t.order.phoneLabel}
                </label>
                <input
                  id="quote-wa"
                  type="tel"
                  inputMode="tel"
                  maxLength={30}
                  value={customerWa}
                  onChange={(e) => setCustomerWa(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1 w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] px-3.5 py-2 text-sm text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="quote-note"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  Catatan acara (opsional)
                </label>
                <input
                  id="quote-note"
                  type="text"
                  maxLength={500}
                  value={eventNote}
                  onChange={(e) => setEventNote(e.target.value)}
                  placeholder="Misal: jam antar, lokasi acara, atau permintaan khusus"
                  className="mt-1 w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] px-3.5 py-2 text-sm text-[#24301F] focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                />
              </div>

              <HoneypotField
                id="quote-website-hp"
                value={honeypot}
                onChange={setHoneypot}
              />
            </div>
          </div>

          <QuoteResultPanel
            result={result}
            jumlahCup={effectiveInput.jumlah_cup}
            selectedCount={selectedProducts.length}
            tooManyVariants={tooManyVariants}
            localizedRangeDisplay={localizedRangeDisplay}
            unitPriceRangeText={unitPriceRangeText}
            budgetFeedback={budgetFeedback}
            canSendInquiry={canSendInquiry}
            submittingQuote={submittingQuote}
            waHref={waHref}
            onInquiryClick={handleInquiryClick}
            onTurnstileChange={setTurnstileToken}
            turnstileResetKey={turnstileResetKey}
            quoteStatusText={quoteStatusText}
            quoteErrorText={quoteErrorText}
          />
        </div>
      </div>
    </section>
  );
}
