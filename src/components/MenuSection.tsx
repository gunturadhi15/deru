import { Minus, Plus, Search, X } from 'lucide-react';
import { ASSETS_PATHS } from '../data/deruData';
import type { CartItem, ProductItem } from '../types/deru';
import {
  type MenuFilterCategory,
  type MenuFilterState,
} from '../utils/catalogFilter';
import { formatRupiah } from '../utils/formatters';

interface MenuSectionProps {
  filteredProducts: ProductItem[];
  totalVisibleCount: number;
  filter: MenuFilterState;
  onChangeFilter: (next: MenuFilterState) => void;
  cartItems: CartItem[];
  onAddToCart: (productId: string) => void;
  onUpdateCartQuantity: (productId: string, nextQty: number) => void;
}

const CATEGORY_TABS: MenuFilterCategory[] = ['Semua', 'Matcha', 'Coffee', 'Lainnya'];

export function MenuSection({
  filteredProducts,
  totalVisibleCount,
  filter,
  onChangeFilter,
  cartItems,
  onAddToCart,
  onUpdateCartQuantity,
}: MenuSectionProps) {
  function getQuantityInCart(productId: string): number {
    return cartItems.find((c) => c.productId === productId)?.quantity ?? 0;
  }

  return (
    <section
      id="menu"
      aria-labelledby="heading-menu"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="heading-menu"
            className="text-2xl font-bold tracking-tight text-[#24301F] sm:text-3xl"
          >
            Pilihan{' '}
            <span className="font-serif-accent text-3xl font-normal text-[#4C6B32] sm:text-4xl">
              Menu
            </span>{' '}
            Deru
          </h2>
          <p className="mt-1.5 text-sm text-[#53604B] sm:text-base">
            Pilih varian matcha atau kopi favoritmu, lalu tambahkan ke pesanan.
          </p>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="tabular-nums text-xs font-medium text-[#53604B] sm:text-sm"
        >
          Menampilkan <strong className="text-[#24301F]">{filteredProducts.length}</strong> dari{' '}
          {totalVisibleCount} menu
        </p>
      </div>

      {/* Filter kategori & pencarian */}
      <div className="mt-6 flex flex-col gap-3 rounded-3xl border border-[#24301F]/10 bg-[#FFFDF7] p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter kategori menu"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORY_TABS.map((category) => {
            const active = filter.category === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilter({ ...filter, category })}
                className={`btn-press rounded-full px-4 py-2 text-sm font-semibold ${
                  active
                    ? 'bg-[#4C6B32] text-[#FFFDF7] shadow-2xs'
                    : 'border border-[#24301F]/15 bg-[#F6F1E6] text-[#24301F] hover:bg-[#F3E9D2]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="cari-menu" className="sr-only">
            Cari nama atau rasa minuman
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#53604B]"
            aria-hidden="true"
          />
          <input
            id="cari-menu"
            type="search"
            value={filter.query}
            onChange={(e) =>
              onChangeFilter({ ...filter, query: e.target.value })
            }
            placeholder="Cari menu atau rasa..."
            className="w-full rounded-full border border-[#24301F]/15 bg-[#F6F1E6] py-2 pr-9 pl-10 text-sm text-[#24301F] placeholder:text-[#53604B]/75 focus:border-[#4C6B32] focus:bg-[#FFFDF7] focus:outline-none"
          />
          {filter.query.length > 0 ? (
            <button
              type="button"
              onClick={() => onChangeFilter({ ...filter, query: '' })}
              aria-label="Hapus kata pencarian"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#53604B] hover:bg-[#F3E9D2] hover:text-[#24301F]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Grid Kartu Menu */}
      {filteredProducts.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-[#24301F]/20 bg-[#FFFDF7] px-6 py-10 text-center">
          <p className="text-base font-semibold text-[#24301F]">
            Menu tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-[#53604B]">
            Coba kata kunci lain atau pilih kategori Semua.
          </p>
          <button
            type="button"
            onClick={() => onChangeFilter({ category: 'Semua', query: '' })}
            className="btn-press mt-4 rounded-full bg-[#4C6B32] px-5 py-2 text-sm font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
          >
            Tampilkan semua menu
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => {
            const qty = getQuantityInCart(product.id);
            return (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#24301F]/10 bg-[#FFFDF7] shadow-2xs"
              >
                <div className="relative aspect-[5/5.5] w-full overflow-hidden bg-[#F3E9D2]">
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
                    className={`h-full w-full object-cover ${
                      product.available ? '' : 'opacity-65 grayscale-[30%]'
                    }`}
                  />
                  <span
                    className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      product.category === 'Matcha'
                        ? 'bg-[#4C6B32] text-[#FFFDF7]'
                        : product.category === 'Coffee'
                          ? 'bg-[#7A4A2B] text-[#FFFDF7]'
                          : 'bg-[#24301F] text-[#FFFDF7]'
                    }`}
                  >
                    {product.category}
                  </span>
                  {!product.available ? (
                    <span className="absolute top-3 right-3 rounded-full bg-[#24301F] px-3 py-1 text-xs font-semibold text-[#FFFDF7]">
                      Habis
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-base font-bold text-[#24301F]">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#53604B]">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                    <span className="tabular-nums text-base font-bold text-[#7A4A2B]">
                      {formatRupiah(product.price)}
                    </span>

                    {!product.available ? (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="cursor-not-allowed rounded-full border border-[#24301F]/15 bg-[#F6F1E6] px-4 py-2 text-xs font-semibold text-[#53604B]"
                      >
                        Habis
                      </button>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddToCart(product.id)}
                        className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-2 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3F5929]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tambah</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1 rounded-full bg-[#F3E9D2] p-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCartQuantity(product.id, qty - 1)
                          }
                          aria-label={`Kurangi ${product.name}`}
                          className="btn-press flex h-7 w-7 items-center justify-center rounded-full bg-[#FFFDF7] text-[#24301F] hover:bg-[#4C6B32] hover:text-[#FFFDF7]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="tabular-nums min-w-6 text-center text-xs font-bold text-[#24301F]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCartQuantity(product.id, qty + 1)
                          }
                          aria-label={`Tambah ${product.name}`}
                          className="btn-press flex h-7 w-7 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3F5929]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
