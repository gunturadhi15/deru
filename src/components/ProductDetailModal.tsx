import {
  ASSETS_PATHS,
  formatPriceRange,
  formatRupiah,
  type CategoryRow,
  type ProductRow,
} from '../shared';
import { Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  translateCategoryLabel,
  translateProductDescription,
} from '../i18n/helpers';
import { useLanguage } from '../i18n/useLanguage';
import { TRANSITION_PANEL } from '../utils/motionTokens';

interface ProductDetailModalProps {
  product: ProductRow | null;
  categories: CategoryRow[];
  onClose: () => void;
  onAddProductWithNote: (params: {
    product: ProductRow;
    quantity: number;
    ukuranLabel?: string;
    unitPrice: number;
    noteTag?: string;
  }) => void;
}

function ProductDetailPanel({
  product,
  categories,
  onClose,
  onAddProductWithNote,
}: {
  product: ProductRow;
  categories: CategoryRow[];
  onClose: () => void;
  onAddProductWithNote: ProductDetailModalProps['onAddProductWithNote'];
}) {
  const { lang, productDescriptions, t } = useLanguage();
  const [qty, setQty] = useState(1);
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);

  const hasSizes = product.ukuran.length > 0;
  const activeSize = hasSizes ? product.ukuran[selectedSizeIndex] : undefined;
  const unitPrice = Math.max(0, product.harga_min + (activeSize?.selisih_harga ?? 0));

  const catName =
    categories.find((c) => c.id === product.category_id)?.nama ?? 'Lainnya';

  function togglePref(chip: string) {
    setSelectedPrefs((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
    );
  }

  function handleConfirm() {
    if (!product.tersedia) return;
    const noteText =
      selectedPrefs.length > 0
        ? `${product.nama}: ${selectedPrefs.join(', ')}`
        : undefined;
    onAddProductWithNote({
      product,
      quantity: qty,
      ukuranLabel: activeSize?.label,
      unitPrice,
      noteTag: noteText,
    });
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={TRANSITION_PANEL}
      className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#24301F]/12 bg-[#FFFDF7] shadow-2xl sm:rounded-3xl"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t.detail.closeLabel}
        className="btn-press absolute top-4 end-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#1F2B18]/85 text-[#FFFDF7] hover:bg-[#1F2B18]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="overflow-y-auto">
        <div className="aspect-[5/4] w-full bg-[#F2EFE6]">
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
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6">
          <span className="text-xs font-medium text-[#5A6652]">
            {translateCategoryLabel(product.category_id, catName, lang, t)}
          </span>

          <div className="mt-1 flex items-baseline justify-between gap-3">
            <h3
              id="detail-produk-title"
              className="text-xl font-bold text-[#24301F]"
            >
              {product.nama}
            </h3>
            <span className="tabular-nums shrink-0 text-lg font-bold text-[#7A4A2B]">
              {hasSizes
                ? formatRupiah(unitPrice)
                : formatPriceRange(product.harga_min, product.harga_maks)}
            </span>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-[#5A6652]">
            {translateProductDescription(product, lang, productDescriptions)}
          </p>

          {product.tersedia ? (
            <>
              {hasSizes ? (
                <div className="mt-5 border-t border-[#24301F]/10 pt-4">
                  <p className="text-xs font-semibold text-[#24301F]">
                    Pilih ukuran / varian
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.ukuran.map((u, idx) => {
                      const active = idx === selectedSizeIndex;
                      return (
                        <button
                          key={`${u.label}-${idx}`}
                          type="button"
                          onClick={() => setSelectedSizeIndex(idx)}
                          className={`btn-press rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                            active
                              ? 'bg-[#4C6B32] text-[#FFFDF7]'
                              : 'border border-[#24301F]/15 bg-[#F6F1E6] text-[#24301F]'
                          }`}
                        >
                          {u.label} ·{' '}
                          {formatRupiah(
                            Math.max(0, product.harga_min + u.selisih_harga),
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="mt-5 border-t border-[#24301F]/10 pt-4">
                <p className="text-xs font-semibold text-[#24301F]">
                  {t.detail.noteLabel}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {t.detail.chips.map((chip) => {
                    const active = selectedPrefs.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={active}
                        onClick={() => togglePref(chip)}
                        className={`btn-press rounded-full px-3.5 py-1.5 text-xs font-medium ${
                          active
                            ? 'bg-[#1F2B18] text-[#FFFDF7]'
                            : 'border border-[#24301F]/15 bg-[#F6F1E6] text-[#24301F] hover:border-[#24301F]/30'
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
                    disabled={qty >= 1000}
                    onClick={() => setQty((q) => Math.min(1000, q + 1))}
                    aria-label="Tambah jumlah"
                    className="btn-press flex h-8 w-8 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="btn-press flex-1 rounded-full bg-[#4C6B32] px-5 py-3 text-sm font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
                >
                  {t.detail.addPrefix} · {formatRupiah(unitPrice * qty)}
                </button>
              </div>
            </>
          ) : (
            <div className="mt-5 rounded-2xl border border-[#24301F]/10 bg-[#F6F1E6] p-4 text-center text-xs font-medium text-[#5A6652]">
              {t.detail.soldOutNotice}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function ProductDetailModal({
  product,
  categories,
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
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1F2B18]/65 backdrop-blur-xs"
          />

          <ProductDetailPanel
            key={product.id}
            product={product}
            categories={categories}
            onClose={onClose}
            onAddProductWithNote={onAddProductWithNote}
          />
        </div>
      ) : null}
    </AnimatePresence>
  );
}
