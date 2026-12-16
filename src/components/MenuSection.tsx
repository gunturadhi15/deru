import { ArrowUpDown, Minus, Plus, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { ASSETS_PATHS } from '../data/deruData';
import { translateProductDescription } from '../i18n/translations';
import { useLanguage } from '../i18n/useLanguage';
import type { CartItem, ProductItem } from '../types/deru';
import {
  type MenuFilterCategory,
  type MenuFilterState,
} from '../utils/catalogFilter';
import { formatRupiah } from '../utils/formatters';
import { TRANSITION_TAB } from '../utils/motionTokens';
import { EditorialReveal } from './MotionPrimitives';

interface MenuSectionProps {
  filteredProducts: ProductItem[];
  totalVisibleCount: number;
  filter: MenuFilterState;
  onChangeFilter: (next: MenuFilterState) => void;
  cartItems: CartItem[];
  onAddToCart: (productId: string) => void;
  onUpdateCartQuantity: (productId: string, nextQty: number) => void;
  onOpenDetail: (product: ProductItem) => void;
}

const CATEGORY_TABS: MenuFilterCategory[] = [
  'Semua',
  'Matcha',
  'Coffee',
  'Lainnya',
];

type SortOption = 'default' | 'price_asc' | 'price_desc';

export function MenuSection({
  filteredProducts,
  totalVisibleCount,
  filter,
  onChangeFilter,
  cartItems,
  onAddToCart,
  onUpdateCartQuantity,
  onOpenDetail,
}: MenuSectionProps) {
  const { lang, productDescriptions, t } = useLanguage();
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const sortedProducts = useMemo(() => {
    if (sortBy === 'price_asc') {
      return [...filteredProducts].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...filteredProducts].sort((a, b) => b.price - a.price);
    }
    return filteredProducts;
  }, [filteredProducts, sortBy]);

  function getQuantityInCart(productId: string): number {
    return cartItems.find((c) => c.productId === productId)?.quantity ?? 0;
  }

  return (
    <section
      id="menu"
      aria-labelledby="heading-menu"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
    >
      <EditorialReveal>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="heading-menu"
              className="text-2xl font-bold tracking-tight text-[#24301F] sm:text-4xl"
            >
              {t.menu.titleBefore}
              <span className="font-serif-accent text-3xl font-normal text-[#4C6B32] sm:text-[2.65rem]">
                {t.menu.titleAccent}
              </span>
              {t.menu.titleAfter}
            </h2>
            <p className="mt-1.5 text-sm text-[#5A6652] sm:text-base">
              {t.menu.subtitle}
            </p>
          </div>

          <p
            role="status"
            aria-live="polite"
            className="tabular-nums text-xs font-medium text-[#5A6652] sm:text-sm"
          >
            {t.menu.showingCount(sortedProducts.length, totalVisibleCount)}
          </p>
        </div>
      </EditorialReveal>

      {/* Bar Filter Minimalis dengan Garis Bawah Geser */}
      <div className="mt-8 flex flex-col gap-4 border-b border-[#24301F]/12 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter kategori menu"
          className="flex flex-wrap items-center gap-5"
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
                className={`relative pb-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'text-[#24301F]'
                    : 'text-[#5A6652] hover:text-[#24301F]'
                }`}
              >
                <span>{t.categories[category]}</span>
                {active ? (
                  <motion.span
                    layoutId="menu-tab-underline"
                    transition={TRANSITION_TAB}
                    className="absolute right-0 -bottom-[1px] left-0 h-[2px] rounded-full bg-[#4C6B32]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <label htmlFor="cari-menu" className="sr-only">
              {t.menu.searchPlaceholder}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#5A6652]"
              aria-hidden="true"
            />
            <input
              id="cari-menu"
              type="search"
              value={filter.query}
              onChange={(e) =>
                onChangeFilter({ ...filter, query: e.target.value })
              }
              placeholder={t.menu.searchPlaceholder}
              className="w-full rounded-full border border-[#24301F]/14 bg-[#FFFDF7] py-2 ps-10 pe-9 text-sm text-[#24301F] placeholder:text-[#5A6652]/70 focus:border-[#4C6B32] focus:outline-none"
            />
            {filter.query.length > 0 ? (
              <button
                type="button"
                onClick={() => onChangeFilter({ ...filter, query: '' })}
                aria-label={t.menu.clearSearch}
                className="absolute top-1/2 end-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#5A6652] hover:bg-[#F3E9D2] hover:text-[#24301F]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="relative">
            <label htmlFor="urutkan-menu" className="sr-only">
              {t.menu.sortDefault}
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute top-1/2 start-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5A6652]"
              aria-hidden="true"
            />
            <select
              id="urutkan-menu"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full appearance-none rounded-full border border-[#24301F]/14 bg-[#FFFDF7] py-2 ps-9 pe-8 text-xs font-semibold text-[#24301F] focus:border-[#4C6B32] focus:outline-none sm:w-auto"
            >
              <option value="default">{t.menu.sortDefault}</option>
              <option value="price_asc">{t.menu.sortAsc}</option>
              <option value="price_desc">{t.menu.sortDesc}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid Kartu Menu */}
      {sortedProducts.length === 0 ? (
        <div className="editorial-card mt-8 rounded-3xl px-6 py-12 text-center">
          <p className="text-base font-semibold text-[#24301F]">
            {t.menu.notFoundTitle}
          </p>
          <p className="mt-1 text-sm text-[#5A6652]">
            {t.menu.notFoundSubtitle}
          </p>
          <button
            type="button"
            onClick={() => onChangeFilter({ category: 'Semua', query: '' })}
            className="btn-press mt-4 rounded-full bg-[#4C6B32] px-5 py-2 text-sm font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
          >
            {t.menu.showAll}
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sortedProducts.map((product) => {
            const qty = getQuantityInCart(product.id);
            const localizedDesc = translateProductDescription(
              product,
              lang,
              productDescriptions,
            );
            return (
              <article
                key={product.id}
                className="editorial-card editorial-card-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <button
                  type="button"
                  onClick={() => onOpenDetail(product)}
                  className="relative aspect-[5/5.4] w-full overflow-hidden bg-[#F2EFE6] text-start focus-visible:outline-offset-[-2px]"
                >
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
                    className={`editorial-photo-zoom h-full w-full object-cover ${
                      product.available ? '' : 'opacity-60 grayscale-[35%]'
                    }`}
                  />
                  {!product.available ? (
                    <span className="absolute top-3 end-3 rounded-full bg-[#1F2B18] px-3 py-1 text-xs font-semibold text-[#FFFDF7]">
                      {t.menu.soldOut}
                    </span>
                  ) : null}
                </button>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <span className="text-[11px] font-medium text-[#5A6652]">
                      {t.categories[product.category]}
                    </span>

                    <div className="mt-0.5 flex items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(product)}
                        className="text-start text-base font-bold text-[#24301F] transition-colors hover:text-[#4C6B32]"
                      >
                        {product.name}
                      </button>
                      <span className="tabular-nums shrink-0 text-sm font-bold text-[#7A4A2B]">
                        {formatRupiah(product.price)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#5A6652] sm:text-sm">
                      {localizedDesc}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-end border-t border-[#24301F]/8 pt-3">
                    {!product.available ? (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="w-full cursor-not-allowed rounded-full border border-[#24301F]/12 bg-[#F6F1E6] py-2 text-xs font-semibold text-[#5A6652]"
                      >
                        {t.menu.soldOut}
                      </button>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddToCart(product.id)}
                        className="btn-press inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#4C6B32]/30 bg-transparent py-2 text-xs font-semibold text-[#4C6B32] hover:border-[#4C6B32] hover:bg-[#4C6B32] hover:text-[#FFFDF7]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.menu.add}</span>
                      </button>
                    ) : (
                      <div className="flex w-full items-center justify-between rounded-full bg-[#F3E9D2] p-1">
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
                        <span className="tabular-nums text-xs font-bold text-[#24301F]">
                          {t.menu.inOrder(qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCartQuantity(product.id, qty + 1)
                          }
                          aria-label={`Tambah ${product.name}`}
                          className="btn-press flex h-7 w-7 items-center justify-center rounded-full bg-[#4C6B32] text-[#FFFDF7] hover:bg-[#3D5727]"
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
