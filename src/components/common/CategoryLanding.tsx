'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { LayoutGrid, List, ChevronDown } from 'lucide-react';
import type { Product } from '@/types';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductCardSkeleton } from '@/components/common/ProductCardSkeleton';
import { SWATCHES, type KidsSection, type SwatchName } from '@/constants/kids';

type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'rating', label: 'Top rated' },
  { key: 'discount', label: 'Biggest discount' },
];

const discountOf = (p: Product) =>
  p.originalPrice && p.originalPrice > p.price ? (p.originalPrice - p.price) / p.originalPrice : 0;

interface CategoryLandingProps {
  title: string;
  blurb: string;
  emoji: string;
  swatch: SwatchName;
  kicker?: string;
  products: Product[];
  isLoading?: boolean;
  /** Sibling sections shown as quick-switch chips (e.g. other age groups). */
  related?: KidsSection[];
  currentHref?: string;
  /** Extra content rendered between the hero and the product grid. */
  children?: ReactNode;
  emptyMessage?: string;
}

export function CategoryLanding({
  title,
  blurb,
  emoji,
  swatch,
  kicker,
  products,
  isLoading,
  related,
  currentHref,
  children,
  emptyMessage = 'Nothing here yet. New goodies are on the way!',
}: CategoryLandingProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState<SortKey>('recommended');
  const sw = SWATCHES[swatch];

  const sorted = useMemo(() => {
    const list = [...products];
    switch (sort) {
      case 'price-asc':
        return list.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return list.sort((a, b) => b.price - a.price);
      case 'rating':
        return list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case 'discount':
        return list.sort((a, b) => discountOf(b) - discountOf(a));
      default:
        return list;
    }
  }, [products, sort]);

  return (
    <div className="min-h-screen pb-8">
      {/* Hero */}
      <section className="container mx-auto px-4 sm:px-6 md:px-12 pt-5 sm:pt-8">
        <div className={`relative overflow-hidden rounded-[2.5rem] ${sw.bg} px-6 sm:px-12 py-9 sm:py-12`}>
          <span className={`absolute -right-12 -top-16 w-56 h-56 sm:w-72 sm:h-72 rounded-full ${sw.solid} opacity-70`} aria-hidden="true" />
          <span className={`absolute right-40 -bottom-14 w-28 h-28 rounded-full ${sw.solid} opacity-30 hidden sm:block`} aria-hidden="true" />
          <span className="absolute right-6 sm:right-16 top-1/2 -translate-y-1/2 text-6xl sm:text-8xl rotate-6 select-none" aria-hidden="true">
            {emoji}
          </span>
          <div className="relative max-w-[65%] sm:max-w-xl">
            {kicker && <p className={`text-xs font-extrabold uppercase tracking-[0.14em] ${sw.text}`}>{kicker}</p>}
            <h1 className="mt-1 font-heading text-4xl sm:text-5xl font-semibold text-gray-900 dark:text-white leading-[1.05]">{title}</h1>
            <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-300">{blurb}</p>
          </div>
        </div>

        {related && related.length > 0 && (
          <nav aria-label="Related sections" className="mt-5 flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 pb-1">
            {related.map((r) => {
              const active = r.href === currentHref;
              return (
                <Link
                  key={r.href}
                  href={r.href}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-extrabold transition-colors ${
                    active
                      ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-2 border-gray-100 dark:border-gray-700 hover:border-brand-200'
                  }`}
                >
                  <span aria-hidden="true">{r.emoji}</span>
                  {r.label}
                </Link>
              );
            })}
          </nav>
        )}
      </section>

      {children && <div className="container mx-auto px-4 sm:px-6 md:px-12 mt-8">{children}</div>}

      {/* Toolbar + grid */}
      <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-8">
        <div className="flex items-center justify-between gap-3 mb-5">
          <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
            {isLoading ? 'Loading…' : `${products.length} ${products.length === 1 ? 'item' : 'items'}`}
          </p>
          <div className="flex items-center gap-2">
            <label className="relative">
              <span className="sr-only">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="appearance-none h-10 pl-4 pr-9 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 text-sm font-bold text-gray-800 dark:text-gray-100 cursor-pointer outline-none focus:border-brand-300"
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
            </label>
            <div className="hidden sm:flex items-center p-1 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700" role="group" aria-label="Layout">
              {([
                ['grid', LayoutGrid],
                ['list', List],
              ] as const).map(([mode, Icon]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  aria-pressed={viewMode === mode}
                  aria-label={`${mode} view`}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    viewMode === mode ? 'bg-brand-600 text-white' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-gray-700 py-16 px-6 text-center">
            <p className="text-5xl" aria-hidden="true">🧺</p>
            <p className="mt-3 font-heading text-xl font-semibold text-gray-900 dark:text-white">{emptyMessage}</p>
            <Link href="/products" className="mt-5 inline-flex h-11 items-center px-6 rounded-full bg-brand-600 text-white font-extrabold text-sm hover:bg-brand-700">
              Browse everything
            </Link>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5'
                : 'grid grid-cols-1 lg:grid-cols-2 gap-4'
            }
          >
            {sorted.map((product) => (
              <ProductCard key={product.id} product={product} viewMode={viewMode} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
