'use client';
import { useProducts, useCategories } from '@/hooks/use-products';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight, Mail, Sparkles, Truck, RotateCcw, ShieldCheck } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { motion, AnimatePresence } from 'framer-motion';
import { resolveImageUrl } from '@/lib/utils';

import { API_BASE } from '@/constants';
import { COLLECTIONS, SWATCHES } from '@/constants/kids';
import { SectionHeading } from '@/components/common/SectionHeading';

export default function Home() {
  const { data: categoriesData } = useCategories();
  const mockCategories = categoriesData || [];
  const { data: productsData } = useProducts();
  const mockProducts = productsData?.data || [];

  const [activeSlide, setActiveSlide] = useState(0);
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [banners, setBanners] = useState<any[]>([]);
  const [isBannersLoading, setIsBannersLoading] = useState(true);
  const [failedBannerImages, setFailedBannerImages] = useState<Record<string | number, boolean>>({});
  const [failedCategoryImages, setFailedCategoryImages] = useState<Record<string | number, boolean>>({});

  // Fetch active banners from backend
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/web/banners`);
        if (res.ok) {
          const json = await res.json();
          const raw = json.data ?? json ?? [];
          setBanners(Array.isArray(raw) ? raw.filter((b: any) => b.isActive) : []);
        }
      } catch (e) {
        console.error('Error fetching banners:', e);
      } finally {
        setIsBannersLoading(false);
      }
    };
    fetchBanners();
  }, []);
  
  // Carousel slide change loop
  useEffect(() => {
    if (banners.length <= 1) return;
    const slideLoop = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(slideLoop);
  }, [banners.length]);

  const dealProducts = mockProducts
    .filter((p) => p.originalPrice && p.originalPrice > p.price)
    .slice(0, 8);
  const newArrivalsProducts = (mockProducts.filter((p) => p.isNew).length >= 4
    ? mockProducts.filter((p) => p.isNew)
    : mockProducts
  ).slice(0, 8);
  const trendingProducts = (mockProducts.filter((p) => p.isTrending).length >= 4
    ? mockProducts.filter((p) => p.isTrending)
    : [...mockProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0))
  ).slice(0, 8);

  const banner = banners[activeSlide];
  const bannerHref = banner && banner.link && banner.link !== '/offer' && banner.link !== '/offers' ? banner.link : '/deals';

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setIsSubscribed(true);
      setEmail('');
    }
  };

  return (
    <div className="flex flex-col min-h-screen font-sans relative overflow-x-clip">

      {/* ── 1. HERO ─────────────────────────────────────────── */}
      <section className="container mx-auto px-4 sm:px-6 md:px-12 pt-5 sm:pt-8">
        {isBannersLoading ? (
          <div className="h-[420px] sm:h-[460px] rounded-[2.5rem] bg-gray-100 dark:bg-gray-800 animate-pulse" />
        ) : banner ? (
          /* Admin-managed banners */
          <div className="relative h-[440px] sm:h-[480px] rounded-[2.5rem] overflow-hidden bg-gray-900 group">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0"
              >
                <Image
                  src={
                    failedBannerImages[banner.id] || !banner.imageUrl
                      ? 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=90&auto=format&fit=crop'
                      : resolveImageUrl(banner.imageUrl)
                  }
                  alt={banner.title || ''}
                  fill
                  priority
                  unoptimized
                  sizes="100vw"
                  className="object-cover"
                  onError={() => setFailedBannerImages((prev) => ({ ...prev, [banner.id]: true }))}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-gray-900/75 via-gray-900/30 to-transparent" />
                <div className="absolute inset-y-0 left-0 flex flex-col justify-center gap-4 px-7 sm:px-14 max-w-xl text-white">
                  <span className="w-fit px-3.5 py-1.5 rounded-full bg-sunshine-400 text-gray-900 text-xs font-extrabold">
                    {banner.type ? `${banner.type} collection` : 'Exclusive collection'}
                  </span>
                  <h1 className="font-heading text-4xl sm:text-6xl font-semibold leading-[1.02] text-white">{banner.title}</h1>
                  {banner.description && <p className="text-base sm:text-lg text-white/85 max-w-md">{banner.description}</p>}
                  <Link
                    href={bannerHref}
                    className="mt-2 w-fit inline-flex items-center gap-2 h-12 px-7 rounded-full bg-white text-gray-900 font-extrabold text-sm hover:bg-sunshine-300 transition-colors"
                  >
                    Shop now <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            {banners.length > 1 && (
              <>
                <div className="absolute bottom-6 left-7 sm:left-14 flex gap-2 z-10">
                  {banners.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveSlide(i)}
                      aria-label={`Show slide ${i + 1}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${activeSlide === i ? 'w-8 bg-sunshine-400' : 'w-2.5 bg-white/50'}`}
                    />
                  ))}
                </div>
                <div className="absolute bottom-5 right-5 sm:right-8 hidden sm:flex gap-2 z-10">
                  <button
                    onClick={() => setActiveSlide((p) => (p - 1 + banners.length) % banners.length)}
                    aria-label="Previous slide"
                    className="w-11 h-11 rounded-full bg-white/90 text-gray-900 flex items-center justify-center hover:bg-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setActiveSlide((p) => (p + 1) % banners.length)}
                    aria-label="Next slide"
                    className="w-11 h-11 rounded-full bg-white/90 text-gray-900 flex items-center justify-center hover:bg-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          /* Built-in playful hero when no banners are configured */
          <div className="relative overflow-hidden rounded-[2.5rem] bg-brand-600 text-white px-7 sm:px-14 py-12 sm:py-16 min-h-[420px] flex items-center">
            <div className="absolute -right-16 -top-20 w-80 h-80 rounded-full bg-sunshine-400" aria-hidden="true" />
            <div className="absolute right-40 bottom-[-5rem] w-56 h-56 rounded-full bg-brand-400" aria-hidden="true" />
            <div className="absolute right-10 bottom-10 w-24 h-24 rounded-full bg-mint-400 hidden md:block" aria-hidden="true" />
            <div className="absolute right-[18%] top-1/2 -translate-y-1/2 text-[9rem] leading-none hidden lg:block select-none" aria-hidden="true">
              🛍️
            </div>
            <div className="relative max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 text-sm font-extrabold">
                <Sparkles className="w-4 h-4 text-sunshine-300" /> New season is here
              </span>
              <h1 className="mt-5 font-heading text-5xl sm:text-7xl font-semibold leading-[0.98] text-white">
                Style that<br />feels like you.
              </h1>
              <p className="mt-5 text-lg text-white/85 max-w-md">
                Fresh fashion, footwear and accessories for everyone, delivered across India.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/new-arrivals" className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-white text-brand-700 font-extrabold text-sm hover:bg-sunshine-100 transition-colors">
                  Shop new arrivals <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/sale" className="inline-flex items-center h-12 px-7 rounded-full bg-sunshine-400 text-gray-900 font-extrabold text-sm hover:bg-sunshine-300 transition-colors">
                  View sale
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ── 3. CATEGORIES (from API) ────────────────────────── */}
      {mockCategories.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-12 sm:mt-16">
          <SectionHeading kicker="Something for everyone" title="Shop by category" href="/categories" />
          <div className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide snap-x py-2 -mx-2 px-2 scroll-px-2">
            {mockCategories.map((category, i) => {
              const ringColours = ['ring-brand-300', 'ring-sunshine-300', 'ring-mint-300', 'ring-sky-300', 'ring-grape-300'];
              return (
                <Link
                  key={category.id}
                  href={`/products?category=${encodeURIComponent(category.name)}`}
                  className="group snap-start shrink-0 flex flex-col items-center gap-3.5 w-28 sm:w-32 px-2 pt-2"
                >
                  <span className={`block relative w-24 h-24 sm:w-28 sm:h-28 aspect-square shrink-0 rounded-full overflow-hidden isolate ring-4 ${ringColours[i % ringColours.length]} ring-offset-4 ring-offset-background bg-gray-100 dark:bg-gray-800`}>
                    <Image
                      src={
                        failedCategoryImages[category.id] || !category.image
                          ? 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300'
                          : category.image
                      }
                      alt=""
                      fill
                      sizes="(min-width: 640px) 112px, 96px"
                      className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                      onError={() =>
                        setFailedCategoryImages((prev) =>
                          prev[category.id] ? prev : { ...prev, [category.id]: true }
                        )
                      }
                    />
                  </span>
                  <span className="text-sm font-extrabold text-gray-800 dark:text-gray-100 text-center leading-tight line-clamp-2 group-hover:text-brand-700">
                    {category.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ── 4. DEALS ────────────────────────────────────────── */}
      {dealProducts.length > 0 && (
        <section className="mt-12 sm:mt-16 bg-sunshine-100 dark:bg-gray-900">
          <div className="text-background"><div className="hs-wave rotate-180" /></div>
          <div className="container mx-auto px-4 sm:px-6 md:px-12 py-10 sm:py-12">
            <SectionHeading kicker="Grab them while they last" emoji="🏷️" title="Super deals" href="/deals" linkLabel="All deals" />
            <div className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-hide snap-x pb-3 -mx-1 px-1">
              {dealProducts.map((product) => (
                <div key={product.id} className="snap-start shrink-0 w-[46%] sm:w-[30%] lg:w-[23%]">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
          <div className="text-background"><div className="hs-wave" /></div>
        </section>
      )}

      {/* ── 5. COLLECTIONS ──────────────────────────────────── */}
      <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-12 sm:mt-16">
        <SectionHeading kicker="Dressed for every moment" title="Collections" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {COLLECTIONS.map((c) => {
            const sw = SWATCHES[c.swatch];
            return (
              <Link
                key={c.href}
                href={c.href}
                className={`group relative overflow-hidden rounded-[2rem] ${sw.bg} p-5 sm:p-7 min-h-[150px] sm:min-h-[180px] flex flex-col justify-between hover:-translate-y-1 transition-transform`}
              >
                <span className={`absolute -right-8 -bottom-8 w-32 h-32 sm:w-40 sm:h-40 rounded-full ${sw.solid} opacity-60 group-hover:scale-110 transition-transform`} aria-hidden="true" />
                <span className="absolute right-4 bottom-3 sm:right-6 sm:bottom-5 text-5xl sm:text-6xl group-hover:rotate-12 transition-transform" aria-hidden="true">
                  {c.emoji}
                </span>
                <div className="relative max-w-[70%]">
                  <h3 className="font-heading text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">{c.label}</h3>
                  <p className="mt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-300 hidden sm:block">{c.blurb}</p>
                </div>
                <span className={`relative mt-4 inline-flex items-center gap-1 text-sm font-extrabold ${sw.text}`}>
                  Explore <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── 6. NEW ARRIVALS ─────────────────────────────────── */}
      {newArrivalsProducts.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-12 sm:mt-16">
          <SectionHeading kicker="Fresh off the hanger" emoji="✨" title="New arrivals" href="/new-arrivals" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {newArrivalsProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* ── 7. WHY SHOP WITH US ─────────────────────────────── */}
      <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-12 sm:mt-16">
        <div className="rounded-[2.5rem] bg-grape-600 text-white p-7 sm:p-12 grid md:grid-cols-[1.1fr_2fr] gap-8 items-center relative overflow-hidden">
          <span className="absolute -left-10 -bottom-16 w-48 h-48 rounded-full bg-grape-500" aria-hidden="true" />
          <div className="relative">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white leading-tight">Shop with<br />confidence.</h2>
            <p className="mt-3 text-white/80">Everything you need for a smooth, worry-free shopping experience.</p>
          </div>
          <ul className="relative grid sm:grid-cols-3 gap-3">
            {[
              { icon: Truck, title: 'Speedy delivery', text: 'Tracked right to your door' },
              { icon: RotateCcw, title: '7-day returns', text: 'Wrong size? Swap it easily' },
              { icon: ShieldCheck, title: 'Safe payments', text: 'UPI, cards and more' },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="bg-white/10 rounded-3xl p-5">
                <span className="w-11 h-11 rounded-2xl bg-sunshine-400 text-gray-900 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
                <p className="mt-3 font-heading text-lg font-semibold text-white">{title}</p>
                <p className="text-sm text-white/75">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 8. TRENDING ─────────────────────────────────────── */}
      {trendingProducts.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-12 sm:mt-16">
          <SectionHeading kicker="Customer favourites" emoji="🔥" title="Trending now" href="/products?sort=popular" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {trendingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* ── 9. NEWSLETTER ───────────────────────────────────── */}
      <section className="container mx-auto px-4 sm:px-6 md:px-12 mt-12 sm:mt-16 mb-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-mint-100 dark:bg-mint-700/20 px-6 sm:px-12 py-10 sm:py-14 text-center">
          <span className="absolute left-6 top-6 text-4xl rotate-[-12deg] hidden sm:block" aria-hidden="true">💌</span>
          <span className="absolute right-8 bottom-6 text-4xl rotate-12 hidden sm:block" aria-hidden="true">🎁</span>
          <div className="max-w-lg mx-auto">
            <span className="w-14 h-14 mx-auto rounded-2xl bg-white dark:bg-gray-900 text-mint-700 flex items-center justify-center shadow-sm">
              <Mail className="w-6 h-6" />
            </span>
            <h2 className="mt-4 font-heading text-3xl sm:text-4xl font-semibold text-gray-900 dark:text-white">Join our newsletter</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300">New drops, private previews and exclusive offers, straight to your inbox.</p>
            {!isSubscribed ? (
              <form onSubmit={handleSubscribe} className="mt-7 flex flex-col sm:flex-row gap-3">
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 h-12 px-5 rounded-full bg-white dark:bg-gray-900 border-2 border-transparent focus:border-mint-500 outline-none text-sm font-semibold text-gray-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="h-12 px-7 rounded-full bg-mint-600 hover:bg-mint-700 text-white font-extrabold text-sm cursor-pointer shadow-[0_4px_0_0_var(--color-mint-700)] transition-colors"
                >
                  Subscribe
                </button>
              </form>
            ) : (
              <motion.p
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-7 p-4 rounded-full bg-white dark:bg-gray-900 text-mint-700 dark:text-mint-300 font-extrabold text-sm"
              >
                🎉 You&apos;re in! Watch your inbox for goodies.
              </motion.p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
