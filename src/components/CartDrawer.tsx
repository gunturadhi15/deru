import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo } from 'react';
import { ASSETS_PATHS } from '../data/deruData';
import type { CartItem, ProductItem } from '../types/deru';
import { formatRupiah } from '../utils/formatters';
import { SPRING_PANEL } from '../utils/motionTokens';
import { AnimatedRupiah } from './MotionPrimitives';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  products: ProductItem[];
  cartItems: CartItem[];
  onUpdateCartQuantity: (productId: string, nextQty: number) => void;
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
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const detailedItems = useMemo(() => {
    const out: { product: ProductItem; quantity: number; subtotal: number }[] =
      [];
    for (const item of cartItems) {
      const p = products.find((prod) => prod.id === item.productId);
      if (!p || !p.visible || !p.available) continue;
      out.push({ product: p, quantity: item.quantity, subtotal: p.price * item.quantity });
    }
    return out;
  }, [cartItems, products]);

  const totalAmount = useMemo(
    () => detailedItems.reduce((sum, entry) => sum + entry.subtotal, 0),
    [detailedItems],
  );

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Ringkasan keranjang pesanan"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#172011]/65 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={SPRING_PANEL}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FFFDF7] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#24301F]/10 bg-[#1F2B18] px-5 py-4 text-[#F3E9D2]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#F3E9D2]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#FFFDF7]">
                  Keranjang Pesanan
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup keranjang"
                className="btn-press flex h-8 w-8 items-center justify-center rounded-full bg-[#F3E9D2]/15 text-[#F3E9D2] hover:bg-[#F3E9D2]/25"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {detailedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3E9D2] text-[#4C6B32]">
                    <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-[#24301F]">
                    Keranjang kamu masih kosong
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#53604B]">
                    Pilih matcha atau kopi di bagian Menu untuk mulai memesan.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {detailedItems.map(({ product, quantity, subtotal }) => (
                      <motion.li
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.22 }}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#24301F]/10 bg-[#F6F1E6] p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={product.image || ASSETS_PATHS.menuPlaceholder}
                            alt={product.name}
                            className="h-12 w-12 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#24301F]">
                              {product.name}
                            </p>
                            <p className="tabular-nums text-xs text-[#7A4A2B]">
                              {formatRupiah(subtotal)}
                            </p>
                          </div>
                        </div>

                        <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFFDF7] p-1 shadow-2xs">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateCartQuantity(product.id, quantity - 1)
                            }
                            aria-label={`Kurangi ${product.name}`}
                            className="btn-press flex h-7 w-7 items-center justify-center rounded-full text-[#24301F] hover:bg-[#F3E9D2]"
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
                            className="btn-press flex h-7 w-7 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3F5929]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {detailedItems.length > 0 ? (
              <div className="border-t border-[#24301F]/10 bg-[#FFFDF7] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#53604B]">
                    Total sementara
                  </span>
                  <AnimatedRupiah
                    value={totalAmount}
                    className="text-xl font-extrabold text-[#7A4A2B]"
                  />
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={onClearCart}
                    aria-label="Kosongkan keranjang"
                    className="btn-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#24301F]/15 bg-[#F6F1E6] text-[#7A4A2B] hover:bg-[#F3E9D2]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onProceedToOrder();
                    }}
                    className="btn-press inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#4C6B32] px-5 py-3 text-sm font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
                  >
                    <span>Lanjut ke Pemesanan</span>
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
