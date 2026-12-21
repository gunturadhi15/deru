import { formatRupiah, type PublicQuoteResult } from '../../shared';
import { MessageCircle } from 'lucide-react';
import type { MouseEvent } from 'react';
import { useLanguage } from '../../i18n/useLanguage';
import { TurnstileBox } from '../TurnstileBox';

interface QuoteResultPanelProps {
  result: PublicQuoteResult;
  jumlahCup: number;
  selectedCount: number;
  tooManyVariants: boolean;
  localizedRangeDisplay: string;
  unitPriceRangeText: string;
  budgetFeedback: { label: string; advice: string };
  canSendInquiry: boolean;
  submittingQuote: boolean;
  waHref: string;
  onInquiryClick: (e: MouseEvent<HTMLAnchorElement>) => void;
  onTurnstileChange: (token: string) => void;
  turnstileResetKey?: number;
  quoteStatusText: string;
  quoteErrorText: string;
}

/**
 * Panel kanan kalkulator acara: menampilkan kisaran harga, saran budget, dan kirim penawaran.
 */
export function QuoteResultPanel({
  result,
  jumlahCup,
  selectedCount,
  tooManyVariants,
  localizedRangeDisplay,
  unitPriceRangeText,
  budgetFeedback,
  canSendInquiry,
  submittingQuote,
  waHref,
  onInquiryClick,
  onTurnstileChange,
  turnstileResetKey = 0,
  quoteStatusText,
  quoteErrorText,
}: QuoteResultPanelProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col justify-between rounded-3xl bg-[#1F2B18] p-6 text-[#F3E9D2] sm:p-7 lg:col-span-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#F3E9D2]/75">
            {t.calculator.estimateTitle}
          </span>
          {result.discountApplied ? (
            <span className="rounded-full border border-[#F3E9D2]/25 px-3 py-0.5 text-xs font-medium text-[#F3E9D2]">
              Diskon {result.discountPercent}% aktif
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
              {t.calculator.minQtyWarning(result.minCup)}
            </p>
          </div>
        ) : (
          <>
            <p className="tabular-nums mt-4 text-2xl font-bold tracking-tight text-[#FFFDF7] sm:text-3xl">
              {localizedRangeDisplay}
            </p>
            <p className="mt-2 text-xs text-[#F3E9D2]/75">
              {t.calculator.summaryLine(
                jumlahCup,
                unitPriceRangeText,
                result.discountApplied,
              )}
            </p>

            {result.additionalFeesTotal > 0 ? (
              <p className="tabular-nums mt-1 text-xs text-[#F3E9D2]/70">
                Sudah termasuk estimasi biaya tambahan:{' '}
                {formatRupiah(result.additionalFeesTotal)}
              </p>
            ) : null}

            {tooManyVariants ? (
              <div className="mt-6 rounded-2xl border border-[#F3E9D2]/25 bg-[#F3E9D2]/10 p-4 text-xs leading-relaxed text-[#FFFDF7]">
                Jumlah total gelas ({jumlahCup}) lebih sedikit daripada jumlah
                varian terpilih ({selectedCount}). Tambah jumlah gelas atau
                kurangi varian agar setiap varian minimal 1 gelas.
              </div>
            ) : result.budgetStatus !== 'no_budget' ? (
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

        <TurnstileBox
          theme="dark"
          resetSignal={turnstileResetKey}
          onTokenChange={onTurnstileChange}
        />

        {canSendInquiry && !submittingQuote ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onInquiryClick}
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
            <span>
              {submittingQuote ? 'Mengirim penawaran...' : t.calculator.askWa}
            </span>
          </button>
        )}

        {quoteStatusText ? (
          <p className="mt-2.5 text-center text-xs font-medium text-[#86B362]">
            {quoteStatusText}
          </p>
        ) : null}
        {quoteErrorText ? (
          <p className="mt-2.5 text-center text-xs font-medium text-[#F3E9D2]">
            {quoteErrorText}
          </p>
        ) : null}
      </div>
    </div>
  );
}
