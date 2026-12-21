import { ASSETS_PATHS, formatRupiah, type ProductRow } from '../shared';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo } from 'react';
import { useLanguage } from '../i18n/useLanguage';
import type { CartEntry } from '../types/cart';
import { resolveCartDetails } from '../utils/cartHelpers';
import { TRANSITION_PANEL } from '../utils/motionTokens';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  products: ProductRow[];
  cartItems: CartEntry[];
  onUpdateCartQuantity: (cartKey: string, nextQty: number) => void;
  onClearCart: () => void;
  onProceedToOrder: () => void;
}

export function CartDrawer({
  open,
  onClose,
  products,
  cartItems,
  onUpdateCartQuantity,
  onClearCart,
  onProceedToOrder,
}: CartDrawerProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const { detailedItems, totalAmount } = useMemo(
    () => resolveCartDetails(cartItems, products),
    [cartItems, products],
  );

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.cart.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1F2B18]/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={TRANSITION_PANEL}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FFFDF7] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F3E9D2]/15 bg-[#1F2B18] px-6 py-4 text-[#F3E9D2]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#F3E9D2]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#FFFDF7]">
                  {t.cart.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.cart.closeLabel}
                className="btn-press flex h-8 w-8 items-center justify-center rounded-full border border-[#F3E9D2]/20 text-[#F3E9D2] hover:bg-[#F3E9D2]/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {detailedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="text-sm font-bold text-[#24301F]">
                    {t.cart.emptyTitle}
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#5A6652]">
                    {t.cart.emptySubtitle}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#24301F]/10">
                  {detailedItems.map(({ entry, product, subtotal }) => (
                    <li
                      key={entry.cartKey}
                      className="flex items-center justify-between gap-3 py-4"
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
                          <p className="tabular-nums text-xs font-medium text-[#7A4A2B]">
                            {formatRupiah(subtotal)}
                          </p>
                        </div>
                      </div>

                      <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F3E9D2] p-1">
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
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {detailedItems.length > 0 ? (
              <div className="border-t border-[#24301F]/10 bg-[#F6F1E6] p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#5A6652]">
                    {t.cart.totalLabel}
                  </span>
                  <span className="tabular-nums text-xl font-bold text-[#7A4A2B]">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={onClearCart}
                    aria-label={t.cart.clearLabel}
                    className="btn-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#24301F]/15 bg-[#FFFDF7] text-[#7A4A2B] hover:bg-[#F3E9D2]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onProceedToOrder();
                    }}
                    className="btn-press inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#4C6B32] px-5 py-3 text-sm font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
                  >
                    <span>{t.cart.proceed}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
