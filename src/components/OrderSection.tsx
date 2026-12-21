import {
  buildRegularOrderWhatsAppMessage,
  buildWhatsAppUrl,
  isSupabaseConfigured,
  type DeliveryMethod,
  type ProductRow,
  type StoreSettingsRow,
} from '../shared';
import { Trash2 } from 'lucide-react';
import {
  useMemo,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from 'react';
import { useLanguage } from '../i18n/useLanguage';
import {
  getTurnstileSiteKey,
  submitPublicOrder,
  uploadPaymentProofViaSignedUrl,
} from '../services/webSupabase';
import type { CartEntry } from '../types/cart';
import { resolveCartDetails } from '../utils/cartHelpers';
import { HoneypotField } from './HoneypotField';
import { EditorialReveal } from './MotionPrimitives';
import { TurnstileBox } from './TurnstileBox';
import { CartSummaryCard } from './order/CartSummaryCard';
import {
  OrderPaymentTabs,
  type OrderTab,
  type WebOrderReceipt,
  type WhatsAppOrderReceipt,
} from './order/OrderPaymentTabs';

interface OrderSectionProps {
  products: ProductRow[];
  storeSettings: StoreSettingsRow;
  cartItems: CartEntry[];
  note: string;
  onChangeNote: (nextNote: string) => void;
  onUpdateCartQuantity: (cartKey: string, nextQty: number) => void;
  onClearCart: () => void;
}

export function OrderSection({
  products,
  storeSettings,
  cartItems,
  note,
  onChangeNote,
  onUpdateCartQuantity,
  onClearCart,
}: OrderSectionProps) {
  const { t } = useLanguage();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>('Ambil di gerai');
  const [activeTab, setActiveTab] = useState<OrderTab>('whatsapp');
  const [nameError, setNameError] = useState(false);
  const [copiedGrabFood, setCopiedGrabFood] = useState(false);

  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [waStatus, setWaStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    'idle',
  );
  const [waReceipt, setWaReceipt] = useState<WhatsAppOrderReceipt | null>(null);
  const [proofPath, setProofPath] = useState('');
  const [demoPaid, setDemoPaid] = useState(true);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [webOrderResult, setWebOrderResult] = useState<WebOrderReceipt | null>(
    null,
  );
  const [orderError, setOrderError] = useState('');

  const { detailedItems, totalAmount, orderItems } = useMemo(
    () => resolveCartDetails(cartItems, products),
    [cartItems, products],
  );

  const waMessage = useMemo(
    () =>
      buildRegularOrderWhatsAppMessage({
        items: orderItems,
        total: totalAmount,
        customerName,
        deliveryMethod,
        note,
      }),
    [orderItems, totalAmount, customerName, deliveryMethod, note],
  );

  const waHref = useMemo(
    () => buildWhatsAppUrl(waMessage, storeSettings.whatsapp),
    [waMessage, storeSettings.whatsapp],
  );

  const grabFoodDisplay =
    storeSettings.grabfood_name || storeSettings.nama || 'Gerai Deru Matcha & Coffe';

  function handleAppendQuickNote(chip: string) {
    const trimmed = note.trim();
    if (!trimmed) {
      onChangeNote(chip);
      return;
    }
    if (trimmed.toLowerCase().includes(chip.toLowerCase())) return;
    onChangeNote(`${trimmed}, ${chip}`);
  }

  async function handleCopyGrabFood() {
    try {
      await navigator.clipboard.writeText(grabFoodDisplay);
      setCopiedGrabFood(true);
      window.setTimeout(() => setCopiedGrabFood(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  function validateOrderReady(): boolean {
    if (orderItems.length === 0 || submittingOrder) return false;
    if (customerName.trim().length === 0) {
      setNameError(true);
      return false;
    }
    if (getTurnstileSiteKey() && !turnstileToken) {
      setOrderError('Selesaikan verifikasi keamanan terlebih dahulu.');
      return false;
    }
    setNameError(false);
    setOrderError('');
    return true;
  }

  function handleWhatsAppOrderClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!validateOrderReady()) {
      e.preventDefault();
      return;
    }

    setSubmittingOrder(true);
    setWaStatus('saving');
    setWaReceipt(null);

    void submitPublicOrder({
      nama: customerName.trim(),
      whatsapp: customerPhone.trim(),
      item: orderItems,
      metode: 'whatsapp',
      cara_terima: deliveryMethod,
      catatan: note.trim(),
      honeypot,
      turnstileToken,
    })
      .then((res) => {
        setWaStatus('saved');
        setWaReceipt(res);
        onClearCart();
        onChangeNote('');
      })
      .catch((err) => {
        setWaStatus('error');
        setOrderError(
          err instanceof Error ? err.message : 'Gagal mencatat pesanan ke server.',
        );
      })
      .finally(() => {
        setSubmittingOrder(false);
        if (getTurnstileSiteKey()) setTurnstileResetKey((k) => k + 1);
      });
  }

  async function handleProofUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isSupabaseConfigured()) {
      setOrderError(
        'Unggah bukti bayar memerlukan Supabase dan fungsi Vercel /api/create-payment-upload aktif. Silakan kirim bukti bayar lewat WhatsApp.',
      );
      return;
    }
    if (getTurnstileSiteKey() && !turnstileToken) {
      setOrderError(
        'Selesaikan verifikasi keamanan terlebih dahulu sebelum mengunggah bukti bayar.',
      );
      return;
    }
    setUploadingProof(true);
    setOrderError('');
    try {
      const path = await uploadPaymentProofViaSignedUrl(
        file,
        honeypot,
        turnstileToken,
      );
      setProofPath(path);
      setDemoPaid(false);
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : 'Gagal mengunggah bukti bayar.',
      );
    } finally {
      setUploadingProof(false);
    }
  }

  async function handleCreateWebOrder() {
    if (!validateOrderReady()) return;
    setSubmittingOrder(true);
    try {
      const totalSnapshot = totalAmount;
      const effectiveProofPath =
        proofPath || (demoPaid ? 'simulation://demo-paid' : '');
      const hasProofSnapshot = Boolean(effectiveProofPath);
      const res = await submitPublicOrder({
        nama: customerName.trim(),
        whatsapp: customerPhone.trim(),
        item: orderItems,
        metode: 'web',
        cara_terima: deliveryMethod,
        catatan: note.trim(),
        bukti_bayar_path: effectiveProofPath,
        honeypot,
        turnstileToken,
      });
      setWebOrderResult({
        id: res.id,
        total: totalSnapshot,
        hasProof: hasProofSnapshot,
        isDemoSimulated: demoPaid && !proofPath,
        savedToSupabase: res.savedToSupabase,
      });
      setProofPath('');
      setDemoPaid(true);
      onClearCart();
      onChangeNote('');
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : 'Gagal membuat pesanan web.',
      );
    } finally {
      setSubmittingOrder(false);
      if (getTurnstileSiteKey()) setTurnstileResetKey((k) => k + 1);
    }
  }

  return (
    <section
      id="pesanan"
      aria-labelledby="heading-pesanan"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
    >
      <EditorialReveal>
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="heading-pesanan"
              className="text-2xl font-bold tracking-tight text-[#24301F] sm:text-4xl"
            >
              {t.order.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#5A6652] sm:text-base">
              {t.order.subtitle}
            </p>
          </div>

          {detailedItems.length > 0 ? (
            <button
              type="button"
              onClick={onClearCart}
              className="btn-press inline-flex w-fit items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#FFFDF7] px-3.5 py-1.5 text-xs font-semibold text-[#7A4A2B] hover:bg-[#F3E9D2]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.order.clearCart}</span>
            </button>
          ) : null}
        </div>
      </EditorialReveal>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <CartSummaryCard
          detailedItems={detailedItems}
          totalAmount={totalAmount}
          onUpdateCartQuantity={onUpdateCartQuantity}
        />

        <div className="editorial-card rounded-3xl p-5 sm:p-7 lg:col-span-6">
          <h3 className="text-sm font-bold text-[#24301F]">
            {t.order.customerData}
          </h3>

          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nama-pemesan"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  {t.order.nameLabel} <span className="text-[#7A4A2B]">*</span>
                </label>
                <input
                  id="nama-pemesan"
                  type="text"
                  maxLength={100}
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (nameError && e.target.value.trim()) setNameError(false);
                  }}
                  placeholder={t.order.namePlaceholder}
                  className={`mt-1.5 w-full rounded-2xl border bg-[#F6F1E6] px-3.5 py-2.5 text-sm text-[#24301F] placeholder:text-[#5A6652]/70 focus:bg-[#FFFDF7] focus:outline-none ${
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
                  htmlFor="wa-pemesan"
                  className="block text-xs font-semibold text-[#24301F]"
                >
                  {t.order.phoneLabel}
                </label>
                <input
                  id="wa-pemesan"
                  type="tel"
                  inputMode="tel"
                  maxLength={30}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1.5 w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] px-3.5 py-2.5 text-sm text-[#24301F] placeholder:text-[#5A6652]/70 focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#24301F]">
                {t.order.deliveryLabel}
              </span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {(
                  [
                    { value: 'Ambil di gerai', label: t.order.deliveryPickup },
                    { value: 'Diantar', label: t.order.deliveryCourier },
                  ] as const
                ).map((method) => {
                  const active = deliveryMethod === method.value;
                  return (
                    <button
                      key={method.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDeliveryMethod(method.value)}
                      className={`btn-press rounded-full px-4 py-2 text-xs font-semibold ${
                        active
                          ? 'bg-[#1F2B18] text-[#FFFDF7]'
                          : 'border border-[#24301F]/15 bg-[#F6F1E6] text-[#24301F] hover:border-[#24301F]/30'
                      }`}
                    >
                      {method.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="catatan-pesanan"
                className="block text-xs font-semibold text-[#24301F]"
              >
                {t.order.noteLabel}
              </label>
              <textarea
                id="catatan-pesanan"
                rows={2}
                maxLength={500}
                value={note}
                onChange={(e) => onChangeNote(e.target.value)}
                placeholder={t.order.notePlaceholder}
                className="mt-1.5 w-full rounded-2xl border border-[#24301F]/14 bg-[#F6F1E6] px-3.5 py-2 text-sm text-[#24301F] placeholder:text-[#5A6652]/70 focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {t.detail.chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleAppendQuickNote(chip)}
                    className="btn-press rounded-full border border-[#24301F]/12 bg-[#F6F1E6] px-3 py-1 text-[11px] font-medium text-[#24301F] hover:border-[#4C6B32]"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {storeSettings.tutup_sementara ? (
            <div className="rounded-2xl border border-[#7A4A2B]/25 bg-[#F3E9D2]/70 px-3.5 py-2.5 text-xs font-medium text-[#7A4A2B]">
              {storeSettings.pesan_tutup_sementara ||
                'Gerai sedang tutup sementara. Pesanan akan diproses saat gerai buka kembali.'}
            </div>
          ) : null}

          {orderError ? (
            <p className="mt-3 text-xs font-semibold text-[#7A4A2B]">
              {orderError}
            </p>
          ) : null}

          <HoneypotField
            id="order-website-hp"
            value={honeypot}
            onChange={setHoneypot}
          />

          <TurnstileBox
            theme="light"
            resetSignal={turnstileResetKey}
            onTokenChange={setTurnstileToken}
          />

          <OrderPaymentTabs
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            hasItems={orderItems.length > 0}
            submittingOrder={submittingOrder}
            waMessage={waMessage}
            waHref={waHref}
            waStatus={waStatus}
            waReceipt={waReceipt}
            onWhatsAppClick={handleWhatsAppOrderClick}
            grabFoodDisplay={grabFoodDisplay}
            storeSettings={storeSettings}
            copiedGrabFood={copiedGrabFood}
            onCopyGrabFood={() => void handleCopyGrabFood()}
            totalAmount={totalAmount}
            proofPath={proofPath}
            demoPaid={demoPaid}
            uploadingProof={uploadingProof}
            onToggleDemoPaid={() => setDemoPaid((prev) => !prev)}
            onProofUpload={(e) => void handleProofUpload(e)}
            webOrderResult={webOrderResult}
            onCreateWebOrder={() => void handleCreateWebOrder()}
            onResetWebOrder={() => {
              setWebOrderResult(null);
              setProofPath('');
              setDemoPaid(true);
            }}
          />
        </div>
      </div>
    </section>
  );
}
