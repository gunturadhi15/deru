import {
  Check,
  Copy,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Store,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { ASSETS_PATHS, STORE_INFO } from '../data/deruData';
import { useLanguage } from '../i18n/useLanguage';
import type {
  CartItem,
  DeliveryMethod,
  OrderItemRecord,
  OrderRecord,
  PaymentSimulationStatus,
  ProductItem,
} from '../types/deru';
import { formatRupiah } from '../utils/formatters';
import { TRANSITION_TAB } from '../utils/motionTokens';
import {
  buildRegularOrderWhatsAppMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp';
import { EditorialReveal } from './MotionPrimitives';

interface OrderSectionProps {
  products: ProductItem[];
  cartItems: CartItem[];
  note: string;
  onChangeNote: (nextNote: string) => void;
  onUpdateCartQuantity: (productId: string, nextQty: number) => void;
  onClearCart: () => void;
  onRecordWhatsAppOrder: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryMethod: DeliveryMethod;
    note: string;
    items: OrderItemRecord[];
    total: number;
  }) => void;
  onCreateSimulatedWebOrder: (payload: {
    customerName: string;
    customerPhone: string;
    deliveryMethod: DeliveryMethod;
    note: string;
    items: OrderItemRecord[];
    total: number;
  }) => OrderRecord;
  onUpdateSimulatedPaymentStatus: (
    orderId: string,
    simStatus: PaymentSimulationStatus,
  ) => void;
}

type OrderTab = 'whatsapp' | 'grabfood' | 'web_sim';

export function OrderSection({
  products,
  cartItems,
  note,
  onChangeNote,
  onUpdateCartQuantity,
  onClearCart,
  onRecordWhatsAppOrder,
  onCreateSimulatedWebOrder,
  onUpdateSimulatedPaymentStatus,
}: OrderSectionProps) {
  const { t } = useLanguage();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>('Ambil di gerai');
  const [activeTab, setActiveTab] = useState<OrderTab>('whatsapp');
  const [nameError, setNameError] = useState(false);
  const [copiedGrabFood, setCopiedGrabFood] = useState(false);
  const [waSentNotice, setWaSentNotice] = useState(false);
  const [activeSimulatedOrder, setActiveSimulatedOrder] = useState<{
    id: string;
    total: number;
    simStatus: PaymentSimulationStatus;
  } | null>(null);

  const detailedItems = useMemo(() => {
    const result: { product: ProductItem; quantity: number; subtotal: number }[] =
      [];
    for (const item of cartItems) {
      const product = products.find((p) => p.id === item.productId);
      if (!product || !product.visible || !product.available) continue;
      result.push({
        product,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
      });
    }
    return result;
  }, [cartItems, products]);

  const totalAmount = useMemo(
    () => detailedItems.reduce((sum, entry) => sum + entry.subtotal, 0),
    [detailedItems],
  );

  const orderRecords: OrderItemRecord[] = useMemo(
    () =>
      detailedItems.map((entry) => ({
        productId: entry.product.id,
        productName: entry.product.name,
        quantity: entry.quantity,
        unitPrice: entry.product.price,
        subtotal: entry.subtotal,
      })),
    [detailedItems],
  );

  const waMessage = useMemo(
    () =>
      buildRegularOrderWhatsAppMessage({
        items: orderRecords,
        total: totalAmount,
        customerName,
        deliveryMethod,
        note,
      }),
    [orderRecords, totalAmount, customerName, deliveryMethod, note],
  );

  const waHref = useMemo(() => buildWhatsAppUrl(waMessage), [waMessage]);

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
      await navigator.clipboard.writeText(STORE_INFO.grabFoodName);
      setCopiedGrabFood(true);
      window.setTimeout(() => setCopiedGrabFood(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  function handleWhatsAppOrderClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (orderRecords.length === 0) {
      e.preventDefault();
      return;
    }
    if (customerName.trim().length === 0) {
      e.preventDefault();
      setNameError(true);
      return;
    }
    setNameError(false);
    onRecordWhatsAppOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryMethod,
      note: note.trim(),
      items: orderRecords,
      total: totalAmount,
    });
    setWaSentNotice(true);
  }

  function handleStartSimulatedCheckout() {
    if (orderRecords.length === 0) return;
    if (customerName.trim().length === 0) {
      setNameError(true);
      return;
    }
    setNameError(false);
    const created = onCreateSimulatedWebOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryMethod,
      note: note.trim(),
      items: orderRecords,
      total: totalAmount,
    });
    setActiveSimulatedOrder({
      id: created.id,
      total: created.total,
      simStatus: 'menunggu',
    });
  }

  function handleMarkSimulatedPaid() {
    if (!activeSimulatedOrder) return;
    onUpdateSimulatedPaymentStatus(activeSimulatedOrder.id, 'lunas');
    setActiveSimulatedOrder({
      ...activeSimulatedOrder,
      simStatus: 'lunas',
    });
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
        {/* Kolom Kiri: Keranjang */}
        <div className="editorial-card rounded-3xl p-5 sm:p-7 lg:col-span-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[#24301F]">
            <ShoppingBag className="h-4 w-4 text-[#4C6B32]" aria-hidden="true" />
            <span>{t.order.cartSection}</span>
          </div>

          {detailedItems.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-[#24301F]/18 bg-[#F6F1E6] px-5 py-10 text-center">
              <p className="text-sm font-semibold text-[#24301F]">
                {t.order.emptyTitle}
              </p>
              <p className="mt-1 text-xs text-[#5A6652]">
                {t.order.emptySubtitle}
              </p>
              <a
                href="#menu"
                className="btn-press mt-4 inline-flex items-center justify-center rounded-full bg-[#4C6B32] px-5 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
              >
                {t.order.pickMenuFirst}
              </a>
            </div>
          ) : (
            <>
              <ul className="mt-4 divide-y divide-[#24301F]/10">
                {detailedItems.map(({ product, quantity, subtotal }) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={product.image || ASSETS_PATHS.menuPlaceholder}
                        alt={product.name}
                        className="h-12 w-12 shrink-0 rounded-xl bg-[#F2EFE6] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#24301F]">
                          {product.name}
                        </p>
                        <p className="tabular-nums text-xs text-[#5A6652]">
                          {formatRupiah(product.price)} {t.order.perCup}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                      <div className="inline-flex items-center gap-1 rounded-full bg-[#F3E9D2] p-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCartQuantity(product.id, quantity - 1)
                          }
                          aria-label={`Kurangi ${product.name}`}
                          className="btn-press flex h-7 w-7 items-center justify-center rounded-full bg-[#FFFDF7] text-[#24301F] hover:bg-[#4C6B32] hover:text-[#FFFDF7]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="tabular-nums min-w-5 text-center text-xs font-bold text-[#24301F]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCartQuantity(product.id, quantity + 1)
                          }
                          aria-label={`Tambah ${product.name}`}
                          className="btn-press flex h-7 w-7 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="tabular-nums min-w-20 text-end text-sm font-bold text-[#7A4A2B]">
                        {formatRupiah(subtotal)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center justify-between border-t border-[#24301F]/14 pt-4">
                <span className="text-sm font-semibold text-[#24301F]">
                  {t.order.total}
                </span>
                <span className="tabular-nums text-xl font-bold text-[#7A4A2B]">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Kolom Kanan: Data Pemesan & Cara Pesan */}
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

          {/* Pilihan Cara Pesan */}
          <div className="mt-6 border-t border-[#24301F]/10 pt-5">
            <span className="block text-xs font-bold text-[#24301F]">
              {t.order.orderMethodLabel}
            </span>
            <div
              role="tablist"
              aria-label={t.order.orderMethodLabel}
              className="mt-3 flex flex-wrap gap-5 border-b border-[#24301F]/12"
            >
              {(
                [
                  { id: 'whatsapp', label: t.order.tabWa, icon: MessageCircle },
                  { id: 'grabfood', label: t.order.tabGrab, icon: Store },
                  { id: 'web_sim', label: t.order.tabSim, icon: CreditCard },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-1.5 pb-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'text-[#24301F]'
                        : 'text-[#5A6652] hover:text-[#24301F]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                    {active ? (
                      <motion.span
                        layoutId="order-tab-underline"
                        transition={TRANSITION_TAB}
                        className="absolute right-0 -bottom-[1px] left-0 h-[2px] rounded-full bg-[#4C6B32]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {activeTab === 'whatsapp' ? (
              <div className="mt-4 rounded-2xl bg-[#F6F1E6] p-4">
                <p className="text-xs font-medium text-[#5A6652]">
                  {t.order.waPreviewIntro}
                </p>
                <pre
                  dir={orderRecords.length > 0 ? 'ltr' : undefined}
                  className={`mt-2 overflow-x-auto rounded-xl border border-[#24301F]/10 bg-[#FFFDF7] p-3 font-sans text-xs leading-relaxed whitespace-pre-wrap text-[#24301F] ${
                    orderRecords.length > 0 ? 'text-left' : ''
                  }`}
                >
                  {orderRecords.length > 0 ? waMessage : t.order.waEmptyNotice}
                </pre>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleWhatsAppOrderClick}
                  aria-disabled={orderRecords.length === 0}
                  className={`btn-press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${
                    orderRecords.length > 0
                      ? 'bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727]'
                      : 'cursor-not-allowed bg-[#24301F]/14 text-[#5A6652]'
                  }`}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.order.waSendBtn}</span>
                </a>

                {waSentNotice ? (
                  <p className="mt-2 text-center text-xs font-medium text-[#4C6B32]">
                    {t.order.waSentFeedback}
                  </p>
                ) : null}
              </div>
            ) : activeTab === 'grabfood' ? (
              <div className="mt-4 rounded-2xl bg-[#F6F1E6] p-4">
                <p className="text-xs font-medium text-[#5A6652]">
                  {t.order.grabTitle}
                </p>
                <p className="mt-1.5 text-base font-bold text-[#24301F]">
                  {STORE_INFO.grabFoodName}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5A6652]">
                  {t.order.grabHelper}
                </p>
                <button
                  type="button"
                  onClick={handleCopyGrabFood}
                  className="btn-press mt-4 inline-flex items-center gap-2 rounded-full bg-[#4C6B32] px-5 py-2.5 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
                >
                  {copiedGrabFood ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{t.order.grabCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{t.order.grabCopy}</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-[#7A4A2B]/20 bg-[#F6F1E6] p-4">
                <p className="text-xs font-bold tracking-wide text-[#7A4A2B]">
                  {t.order.simBadge}
                </p>

                <p className="mt-2 text-xs leading-relaxed text-[#5A6652]">
                  {t.order.simNotice}
                </p>

                <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#24301F]/22 bg-[#FFFDF7] px-4 py-5 text-center">
                  <QrCode
                    className="h-9 w-9 text-[#5A6652]/70"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-xs font-semibold text-[#24301F]">
                    {t.order.simQrArea}
                  </p>
                  <p className="tabular-nums mt-0.5 text-sm font-bold text-[#7A4A2B]">
                    {activeSimulatedOrder
                      ? formatRupiah(activeSimulatedOrder.total)
                      : formatRupiah(totalAmount)}
                  </p>
                </div>

                {!activeSimulatedOrder ? (
                  <button
                    type="button"
                    disabled={orderRecords.length === 0}
                    onClick={handleStartSimulatedCheckout}
                    className={`btn-press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${
                      orderRecords.length > 0
                        ? 'bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727]'
                        : 'cursor-not-allowed bg-[#24301F]/14 text-[#5A6652]'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>{t.order.simCreateBtn}</span>
                  </button>
                ) : (
                  <div className="mt-4 rounded-2xl bg-[#FFFDF7] p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#5A6652]">
                        {t.order.simCodeLabel}
                      </span>
                      <span className="tabular-nums font-bold text-[#24301F]">
                        {activeSimulatedOrder.id}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="font-medium text-[#5A6652]">
                        {t.order.simStatusLabel}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                          activeSimulatedOrder.simStatus === 'lunas'
                            ? 'bg-[#4C6B32] text-[#FFFDF7]'
                            : 'bg-[#F3E9D2] text-[#7A4A2B]'
                        }`}
                      >
                        {activeSimulatedOrder.simStatus === 'lunas'
                          ? t.order.simStatusPaid
                          : t.order.simStatusWaiting}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeSimulatedOrder.simStatus === 'menunggu' ? (
                        <button
                          type="button"
                          onClick={handleMarkSimulatedPaid}
                          className="btn-press flex-1 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
                        >
                          {t.order.simMarkPaidBtn}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setActiveSimulatedOrder(null)}
                        className="btn-press rounded-full border border-[#24301F]/15 bg-[#F6F1E6] px-4 py-2 text-xs font-semibold text-[#24301F]"
                      >
                        {t.order.simResetBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
