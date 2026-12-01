'use client';
import { useProducts, useCategories } from '@/hooks/use-products';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { COLLECTIONS, SWATCHES } from '@/constants/kids';
import { SectionHeading } from '@/components/common/SectionHeading';

const TILE_SWATCHES = ['brand', 'sunshine', 'mint', 'sky', 'grape'] as const;

function isImageUrl(str?: string | null): boolean {
  if (!str || typeof str !== 'string') return false;
  const s = str.trim();
  return (
    s.startsWith('http://') ||
    s.startsWith('https://') ||
    s.startsWith('/') ||
    /\.(jpg|jpeg|png|webp|svg|gif)($|\?)/i.test(s)
  );
}

export default function CategoriesPage() {
  const { data: categoriesData, isLoading: isCategoriesLoading } = useCategories();
  const categories = categoriesData || [];
  const { data: productsData } = useProducts();
  const products = productsData?.data || [];

  return (
    <div className="min-h-screen pb-8">
      <section className="container mx-auto px-4 sm:px-6 md:px-12 pt-5 sm:pt-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-sky-100 dark:bg-sky-600/15 px-6 sm:px-12 py-10 sm:py-14">
          <span className="absolute -right-10 -top-16 w-64 h-64 rounded-full bg-sky-300 opacity-70" aria-hidden="true" />
          <span className="absolute right-6 sm:right-20 top-1/2 -translate-y-1/2 text-7xl sm:text-8xl -rotate-6 select-none" aria-hidden="true">🛍️</span>
          <div className="relative max-w-[65%] sm:max-w-xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-300">Explore</p>
            <h1 className="mt-1 font-heading text-4xl sm:text-5xl font-semibold text-gray-900 dark:text-white">All categories</h1>
            <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-300">Explore curated fashion collections and trending drops.</p>
          </div>
        </div>
      </section>

      {/* Categories from the catalogue */}
      <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-12">
        <SectionHeading title="Shop by category" />
        {isCategoriesLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="aspect-square bg-gray-100 dark:bg-gray-800 animate-pulse rounded-[2rem]" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-300">No categories yet.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {categories.map((category, i) => {
              const categoryProductsCount = products.filter(
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (p) => p.category?.toLowerCase() === category.name.toLowerCase() || (p as any).subcategory?.toLowerCase() === category.name.toLowerCase()
              ).length;
              const productCount = category.productCount || categoryProductsCount;
              const displayImg = isImageUrl(category.image) ? category.image : isImageUrl(category.icon) ? category.icon : undefined;
              const sw = SWATCHES[TILE_SWATCHES[i % TILE_SWATCHES.length]];

              return (
                <Link
                  key={category.id}
                  href={`/products?category=${encodeURIComponent(category.name)}`}
                  className={`group relative flex flex-col rounded-[2rem] ${sw.bg} p-2.5 hover:-translate-y-1 transition-transform`}
                >
                  <div className="relative aspect-square rounded-[1.6rem] overflow-hidden bg-white/60 dark:bg-gray-900 flex items-center justify-center">
                    {displayImg ? (
                      <img
                        src={displayImg}
                        alt=""
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <span className="text-6xl group-hover:scale-110 transition-transform" aria-hidden="true">{category.icon || '🧸'}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 pt-3 pb-1.5">
                    <div className="min-w-0">
                      <h3 className="font-heading text-lg font-semibold text-gray-900 dark:text-white truncate">{category.name}</h3>
                      <p className={`text-xs font-bold ${sw.text}`}>{productCount} {productCount === 1 ? 'item' : 'items'}</p>
                    </div>
                    <span className="w-9 h-9 shrink-0 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center group-hover:bg-gray-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-gray-900 transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Age + collections */}
      <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-14">
        {[
          { title: 'Shop by occasion', items: COLLECTIONS },
        ].map((group) => (
          <div key={group.title}>
            <SectionHeading title={group.title} />
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.items.map((item) => {
                const sw = SWATCHES[item.swatch];
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`group flex items-center gap-4 rounded-3xl ${sw.bg} p-3 pr-4 hover:-translate-y-0.5 transition-transform`}
                    >
                      <span className="w-14 h-14 shrink-0 rounded-2xl bg-white dark:bg-gray-900 flex items-center justify-center text-3xl" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-heading text-lg font-semibold text-gray-900 dark:text-white">{item.label}</span>
                        <span className="block text-xs text-gray-600 dark:text-gray-300 truncate">{item.blurb}</span>
                      </span>
                      <ArrowRight className={`w-4 h-4 shrink-0 ${sw.text} group-hover:translate-x-1 transition-transform`} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
