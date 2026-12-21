import {
  formatRupiah,
  sanitizeSafeUrl,
  type StoreSettingsRow,
} from '../../shared';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  MessageCircle,
  QrCode,
  Store,
  Upload,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { ChangeEvent, MouseEvent } from 'react';
import { useLanguage } from '../../i18n/useLanguage';
import { TRANSITION_TAB } from '../../utils/motionTokens';

export type OrderTab = 'whatsapp' | 'grabfood' | 'web_sim';

export interface WebOrderReceipt {
  id: string;
  total: number;
  hasProof: boolean;
  isDemoSimulated?: boolean;
  savedToSupabase: boolean;
}

export interface WhatsAppOrderReceipt {
  id: string;
  savedToSupabase: boolean;
}

interface OrderPaymentTabsProps {
  activeTab: OrderTab;
  onChangeTab: (tab: OrderTab) => void;
  hasItems: boolean;
  submittingOrder: boolean;
  waMessage: string;
  waHref: string;
  waStatus: 'idle' | 'saving' | 'saved' | 'error';
  waReceipt: WhatsAppOrderReceipt | null;
  onWhatsAppClick: (e: MouseEvent<HTMLAnchorElement>) => void;
  grabFoodDisplay: string;
  storeSettings: StoreSettingsRow;
  copiedGrabFood: boolean;
  onCopyGrabFood: () => void;
  totalAmount: number;
  proofPath: string;
  demoPaid: boolean;
  uploadingProof: boolean;
  onToggleDemoPaid: () => void;
  onProofUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  webOrderResult: WebOrderReceipt | null;
  onCreateWebOrder: () => void;
  onResetWebOrder: () => void;
}

/**
 * Tab pilihan metode pemesanan: WhatsApp, GrabFood, dan Simulasi Web.
 */
export function OrderPaymentTabs({
  activeTab,
  onChangeTab,
  hasItems,
  submittingOrder,
  waMessage,
  waHref,
  waStatus,
  waReceipt,
  onWhatsAppClick,
  grabFoodDisplay,
  storeSettings,
  copiedGrabFood,
  onCopyGrabFood,
  totalAmount,
  proofPath,
  demoPaid,
  uploadingProof,
  onToggleDemoPaid,
  onProofUpload,
  webOrderResult,
  onCreateWebOrder,
  onResetWebOrder,
}: OrderPaymentTabsProps) {
  const { t } = useLanguage();
  const showWebReceipt = Boolean(webOrderResult) && !hasItems;
  const isSimulatedPaid = Boolean(proofPath) || demoPaid;
  const safeGrabFoodUrl = sanitizeSafeUrl(storeSettings.grabfood_url, {
    autoHttps: true,
  });

  return (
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
              onClick={() => onChangeTab(tab.id)}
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
            dir={hasItems ? 'ltr' : undefined}
            className={`mt-2 overflow-x-auto rounded-xl border border-[#24301F]/10 bg-[#FFFDF7] p-3 font-sans text-xs leading-relaxed whitespace-pre-wrap text-[#24301F] ${
              hasItems ? 'text-left' : ''
            }`}
          >
            {hasItems ? waMessage : t.order.waEmptyNotice}
          </pre>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onWhatsAppClick}
            aria-disabled={!hasItems || submittingOrder}
            tabIndex={!hasItems || submittingOrder ? -1 : undefined}
            className={`btn-press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${
              hasItems && !submittingOrder
                ? 'bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727]'
                : 'cursor-not-allowed bg-[#24301F]/14 text-[#5A6652]'
            }`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>
              {waStatus === 'saving'
                ? 'Mencatat pesanan...'
                : t.order.waSendBtn}
            </span>
          </a>

          {!hasItems && waStatus === 'saved' && waReceipt ? (
            <p className="mt-2 text-center text-xs font-medium text-[#4C6B32]">
              {waReceipt.savedToSupabase
                ? `${t.order.waSentFeedback} (ID: #${waReceipt.id.slice(0, 8)})`
                : t.order.waSentFeedback}
            </p>
          ) : null}
        </div>
      ) : activeTab === 'grabfood' ? (
        <div className="mt-4 rounded-2xl bg-[#F6F1E6] p-4">
          <p className="text-xs font-medium text-[#5A6652]">
            {t.order.grabTitle}
          </p>
          <p className="mt-1.5 text-base font-bold text-[#24301F]">
            {grabFoodDisplay}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#5A6652]">
            {t.order.grabHelper}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onCopyGrabFood}
              className="btn-press inline-flex items-center gap-2 rounded-full bg-[#4C6B32] px-5 py-2.5 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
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

            {safeGrabFoodUrl ? (
              <a
                href={safeGrabFoodUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center gap-1.5 rounded-full border border-[#24301F]/20 bg-[#FFFDF7] px-4 py-2.5 text-xs font-semibold text-[#24301F]"
              >
                <span>Buka GrabFood</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-[#7A4A2B]/20 bg-[#F6F1E6] p-4">
          <p className="text-xs font-bold tracking-wide text-[#7A4A2B]">
            {t.order.simBadge}
          </p>

          <p className="mt-2 text-xs leading-relaxed text-[#5A6652]">
            {t.order.simNotice}
          </p>

          <div
            className={`mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-5 text-center transition-colors ${
              showWebReceipt
                ? webOrderResult?.hasProof
                  ? 'border-[#4C6B32]/40 bg-[#4C6B32]/8'
                  : 'border-[#24301F]/22 bg-[#FFFDF7]'
                : isSimulatedPaid
                  ? 'border-[#4C6B32]/50 bg-[#4C6B32]/10'
                  : 'border-[#24301F]/22 bg-[#FFFDF7]'
            }`}
          >
            {showWebReceipt ? (
              webOrderResult?.hasProof ? (
                <CheckCircle2
                  className="h-9 w-9 text-[#4C6B32]"
                  aria-hidden="true"
                />
              ) : (
                <QrCode
                  className="h-9 w-9 text-[#5A6652]/70"
                  aria-hidden="true"
                />
              )
            ) : isSimulatedPaid ? (
              <CheckCircle2
                className="h-9 w-9 text-[#4C6B32]"
                aria-hidden="true"
              />
            ) : (
              <QrCode
                className="h-9 w-9 text-[#5A6652]/70"
                aria-hidden="true"
              />
            )}

            <p className="mt-2 text-xs font-semibold text-[#24301F]">
              {t.order.simQrArea}
            </p>
            <p className="tabular-nums mt-0.5 text-sm font-bold text-[#7A4A2B]">
              {showWebReceipt && webOrderResult
                ? formatRupiah(webOrderResult.total)
                : formatRupiah(totalAmount)}
            </p>

            {!showWebReceipt ? (
              <p className="mt-1.5 text-[11px] font-semibold">
                <span className="text-[#5A6652]">
                  {t.order.simStatusLabel}{' '}
                </span>
                <span
                  className={
                    isSimulatedPaid ? 'text-[#4C6B32]' : 'text-[#7A4A2B]'
                  }
                >
                  {isSimulatedPaid
                    ? t.order.simStatusPaid
                    : t.order.simStatusWaiting}
                </span>
              </p>
            ) : null}
          </div>

          {!showWebReceipt ? (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!hasItems || submittingOrder || Boolean(proofPath)}
                  onClick={onToggleDemoPaid}
                  aria-pressed={demoPaid}
                  className={`btn-press inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                    demoPaid
                      ? 'border-[#4C6B32] bg-[#4C6B32] text-[#FFFDF7]'
                      : 'border-[#4C6B32]/35 bg-[#FFFDF7] text-[#4C6B32] hover:bg-[#4C6B32]/10'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {demoPaid
                      ? `Simulasi: ${t.order.simStatusPaid}`
                      : t.order.simMarkPaidBtn}
                  </span>
                </button>

                <label className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#24301F]/15 bg-[#FFFDF7] px-3.5 py-1.5 text-xs font-semibold text-[#24301F]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {uploadingProof
                      ? 'Mengunggah...'
                      : proofPath
                        ? 'Bukti bayar siap'
                        : 'Unggah bukti bayar (opsional)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingProof || submittingOrder}
                    onChange={onProofUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={!hasItems || submittingOrder || uploadingProof}
                onClick={onCreateWebOrder}
                className={`btn-press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${
                  hasItems && !submittingOrder && !uploadingProof
                    ? 'bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727]'
                    : 'cursor-not-allowed bg-[#24301F]/14 text-[#5A6652]'
                }`}
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submittingOrder
                    ? 'Memproses pesanan...'
                    : t.order.simCreateBtn}
                </span>
              </button>
            </>
          ) : webOrderResult ? (
            <div className="mt-4 rounded-2xl bg-[#FFFDF7] p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#5A6652]">
                  {t.order.simCodeLabel}
                </span>
                <span className="tabular-nums font-bold text-[#24301F]">
                  #{webOrderResult.id.slice(0, 8)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="font-medium text-[#5A6652]">
                  {t.order.simStatusLabel}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    webOrderResult.isDemoSimulated
                      ? 'bg-[#4C6B32]/15 text-[#4C6B32]'
                      : 'bg-[#F3E9D2] text-[#7A4A2B]'
                  }`}
                >
                  {webOrderResult.isDemoSimulated
                    ? 'lunas (simulasi QR)'
                    : webOrderResult.hasProof
                      ? 'menunggu verifikasi'
                      : 'pending (belum bayar)'}
                </span>
              </div>
              <p className="mt-2 text-[11px] text-[#5A6652]">
                {webOrderResult.savedToSupabase
                  ? webOrderResult.isDemoSimulated
                    ? 'Pesanan tercatat di Deru Admin dengan status Lunas (simulasi QR) dan siap diproses.'
                    : 'Pesanan tercatat di Deru Admin dan siap dikonfirmasi oleh pemilik/staf.'
                  : 'Mode lokal: pesanan dibuat tanpa koneksi Supabase aktif.'}
              </p>
              <button
                type="button"
                onClick={onResetWebOrder}
                className="btn-press mt-3 rounded-full border border-[#24301F]/15 bg-[#F6F1E6] px-4 py-2 text-xs font-semibold text-[#24301F]"
              >
                {t.order.simResetBtn}
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
