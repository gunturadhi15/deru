import { ASSETS_PATHS, formatRupiah } from '../../shared';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import type { DetailedCartItem } from '../../utils/cartHelpers';

interface CartSummaryCardProps {
  detailedItems: DetailedCartItem[];
  totalAmount: number;
  onUpdateCartQuantity: (cartKey: string, nextQty: number) => void;
}

/**
 * Panel ringkasan keranjang belanja pada bagian pemesanan.
 */
export function CartSummaryCard({
  detailedItems,
  totalAmount,
  onUpdateCartQuantity,
}: CartSummaryCardProps) {
  const { t } = useLanguage();

  return (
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
          <p className="mt-1 text-xs text-[#5A6652]">{t.order.emptySubtitle}</p>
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
            {detailedItems.map(({ entry, product, unitPrice, subtotal }) => (
              <li
                key={entry.cartKey}
                className="flex items-center justify-between gap-3 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={product.foto_url || ASSETS_PATHS.menuPlaceholder}
                    alt={product.nama}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = 'true';
                        img.src = ASSETS_PATHS.menuPlaceholder;
                      }
                    }}
                    className="h-12 w-12 shrink-0 rounded-xl bg-[#F2EFE6] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#24301F]">
                      {product.nama}
                      {entry.ukuranLabel ? ` (${entry.ukuranLabel})` : ''}
                    </p>
                    <p className="tabular-nums text-xs text-[#5A6652]">
                      {formatRupiah(unitPrice)} {t.order.perCup}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                  <div className="inline-flex items-center gap-1 rounded-full bg-[#F3E9D2] p-1">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCartQuantity(entry.cartKey, entry.quantity - 1)
                      }
                      aria-label={`Kurangi ${product.nama}`}
                      className="btn-press flex h-7 w-7 items-center justify-center rounded-full bg-[#FFFDF7] text-[#24301F] hover:bg-[#4C6B32] hover:text-[#FFFDF7]"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="tabular-nums min-w-5 text-center text-xs font-bold text-[#24301F]">
                      {entry.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={entry.quantity >= 1000}
                      onClick={() =>
                        onUpdateCartQuantity(entry.cartKey, entry.quantity + 1)
                      }
                      aria-label={`Tambah ${product.nama}`}
                      className="btn-press flex h-7 w-7 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727] disabled:opacity-40"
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
  );
}
