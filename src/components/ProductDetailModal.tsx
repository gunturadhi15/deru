import { Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ASSETS_PATHS } from '../data/deruData';
import type { ProductItem } from '../types/deru';
import { formatRupiah } from '../utils/formatters';
import { SPRING_PANEL } from '../utils/motionTokens';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddProductWithNote: (
    productId: string,
    quantity: number,
    noteTag?: string,
  ) => void;
}

const PREF_CHIPS = [
  'Es normal',
  'Es sedikit',
  'Less sugar',
  'Normal sugar',
] as const;

function ProductDetailPanel({
  product,
  onClose,
  onAddProductWithNote,
}: {
  product: ProductItem;
  onClose: () => void;
  onAddProductWithNote: (
    productId: string,
    quantity: number,
    noteTag?: string,
  ) => void;
}) {
  const [qty, setQty] = useState(1);
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);

  function togglePref(chip: string) {
    setSelectedPrefs((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
    );
  }

  function handleConfirm() {
    if (!product.available) return;
    const noteText =
      selectedPrefs.length > 0
        ? `${product.name}: ${selectedPrefs.join(', ')}`
        : undefined;
    onAddProductWithNote(product.id, qty, noteText);
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={SPRING_PANEL}
      className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FFFDF7] shadow-2xl sm:rounded-3xl"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup detail menu"
        className="btn-press absolute top-3.5 right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#1F2B18]/85 text-[#FFFDF7] backdrop-blur-xs hover:bg-[#1F2B18]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="overflow-y-auto">
        <div className="relative aspect-[5/4] w-full bg-[#F3E9D2]">
          <img
            src={product.image || ASSETS_PATHS.menuPlaceholder}
            alt={product.name}
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallbackApplied) {
                img.dataset.fallbackApplied = 'true';
                img.src = ASSETS_PATHS.menuPlaceholder;
              }
            }}
            className="h-full w-full object-cover"
          />
          <span
            className={`absolute bottom-3 left-4 rounded-full px-3.5 py-1 text-xs font-semibold shadow-xs ${
              product.category === 'Matcha'
                ? 'bg-[#4C6B32] text-[#FFFDF7]'
                : product.category === 'Coffee'
                  ? 'bg-[#7A4A2B] text-[#FFFDF7]'
                  : 'bg-[#24301F] text-[#FFFDF7]'
            }`}
          >
            {product.category}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h3
              id="detail-produk-title"
              className="text-xl font-bold text-[#24301F]"
            >
              {product.name}
            </h3>
            <span className="tabular-nums shrink-0 text-lg font-extrabold text-[#7A4A2B]">
              {formatRupiah(product.price)}
            </span>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-[#53604B]">
            {product.description}
          </p>

          {product.available ? (
            <>
              <div className="mt-5">
                <p className="text-xs font-bold text-[#24301F]">
                  Catatan racikan (opsional)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PREF_CHIPS.map((chip) => {
                    const active = selectedPrefs.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={active}
                        onClick={() => togglePref(chip)}
                        className={`btn-press rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          active
                            ? 'bg-[#4C6B32] text-[#FFFDF7]'
                            : 'border border-[#24301F]/15 bg-[#F6F1E6] text-[#24301F] hover:bg-[#F3E9D2]'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#24301F]/10 pt-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E9D2] p-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="btn-press flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFDF7] text-[#24301F] hover:bg-[#4C6B32] hover:text-[#FFFDF7]"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="tabular-nums min-w-6 text-center text-sm font-bold text-[#24301F]">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Tambah jumlah"
                    className="btn-press flex h-8 w-8 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3F5929]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="btn-press flex-1 rounded-full bg-[#4C6B32] px-5 py-3 text-sm font-semibold text-[#FFFDF7] shadow-sm hover:bg-[#3F5929]"
                >
                  Tambah · {formatRupiah(product.price * qty)}
                </button>
              </div>
            </>
          ) : (
            <div className="mt-5 rounded-2xl bg-[#F6F1E6] p-4 text-center text-xs font-semibold text-[#53604B]">
              Menu ini sedang habis dan belum bisa dipesan.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function ProductDetailModal({
  product,
  onClose,
  onAddProductWithNote,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-produk-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#172011]/70 backdrop-blur-xs"
          />

          <ProductDetailPanel
            key={product.id}
            product={product}
            onClose={onClose}
            onAddProductWithNote={onAddProductWithNote}
          />
        </div>
      ) : null}
    </AnimatePresence>
  );
}
