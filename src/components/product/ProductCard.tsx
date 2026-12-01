'use client';

import { useState } from 'react';
import { Product } from '@/types';
import { Heart, Star, BadgeCheck, Plus } from 'lucide-react';
import { useAddToCart, useAddToWishlist, useRemoveFromWishlist } from '@/hooks';
import { useWishlistStore, useAuthStore } from '@/store';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { toast } from '@/components/ui/toast';
import { motion } from 'framer-motion';

interface ProductCardProps {
  product: Product;
  viewMode?: 'grid' | 'list';
}

const DEFAULT_SIZES = ['S', 'M', 'L', 'XL'];
// Pastel image backdrops, picked deterministically per product.
const TINTS = ['bg-brand-50', 'bg-sunshine-50', 'bg-mint-50', 'bg-sky-50', 'bg-grape-50'];
function tintFor(id: string | number) {
  const str = String(id);
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return TINTS[h % TINTS.length];
}

export function ProductCard({ product, viewMode = 'grid' }: ProductCardProps) {
  const router = useRouter();
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const isInWishlist = useWishlistStore((state) => state.isInWishlist(product.id));
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const openLoginModal = useAuthStore((state) => state.openLoginModal);
  
  const [wishlistPulse, setWishlistPulse] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : undefined;

  const availableSizes = (product.sizes && product.sizes.length > 0)
    ? product.sizes
    : (product.variants && product.variants.length > 0)
      ? Array.from(new Set(product.variants.map((v: any) => v.size).filter(Boolean))) as string[]
      : DEFAULT_SIZES;

  // === Offer badge priority stack ==========================================
  // Rules: max 2 badges shown, priority: OUT_OF_STOCK > NEW > TRENDING > FEATURED > high_discount > sale
  const topBadges: { label: string; className: string }[] = [];
  if (product.isNew) {
    topBadges.push({ label: 'New', className: 'bg-mint-600 text-white' });
  }
  if (product.isTrending && topBadges.length < 2) {
    topBadges.push({ label: 'Trending', className: 'bg-sunshine-400 text-gray-900' });
  }
  if (product.isFeatured && topBadges.length < 2) {
    topBadges.push({ label: 'Featured', className: 'bg-grape-600 text-white' });
  }
  if (discount && discount >= 40 && topBadges.length < 2) {
    topBadges.push({ label: `${discount}% off`, className: 'bg-brand-600 text-white' });
  }

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Please sign in to save items to your wishlist', {
        action: {
          label: 'Sign In',
          onClick: () => openLoginModal(),
        },
      });
      openLoginModal();
      return;
    }
    setWishlistPulse(true);
    setTimeout(() => setWishlistPulse(false), 600);

    if (isInWishlist) {
      removeFromWishlist.mutate(product.id);
    } else {
      addToWishlist.mutate(product.id);
    }
  };

  const handleQuickAddSize = (e: React.MouseEvent, size: string) => {
    e.stopPropagation();
    if (product.stock === 0) return;
    
    // Find variant for selected size if it exists
    const variant = product.variants?.find(v => v.value.toLowerCase() === size.toLowerCase());
    
    addToCart.mutate(
      { productId: product.id, quantity: 1, variantId: variant?.id, product },
      {
        onSuccess: () => {
          toast.success(`Added size ${size} of ${product.name} to Cart`);
        }
      }
    );
  };

  const handleNavigate = () => {
    if (!isAuthenticated) {
      openLoginModal();
      return;
    }
    router.push(`/products/${product.id}`);
  };

  const tint = tintFor(product.id);
  const outOfStock = product.stock === 0;

  const badgesEl =
    topBadges.length > 0 && !outOfStock ? (
      <div className="absolute top-3 left-3 z-20 flex flex-col items-start gap-1.5">
        {topBadges.map((b, i) => (
          <span key={i} className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm ${b.className}`}>
            {b.label}
          </span>
        ))}
      </div>
    ) : null;

  const outOfStockEl =
    outOfStock ? (
      <div className="absolute inset-0 bg-white/60 dark:bg-gray-950/60 backdrop-blur-[2px] flex items-center justify-center z-10">
        <span className="px-4 py-2 bg-gray-900 text-white text-xs font-extrabold rounded-full">Sold out</span>
      </div>
    ) : null;

  const fallbackEl = (
    <div className="w-full h-full flex items-center justify-center text-5xl" aria-hidden="true">🛍️</div>
  );

  if (viewMode === 'grid') {
    return (
      <motion.div
        whileHover={{ y: -6 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        onClick={handleNavigate}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative flex flex-col h-full bg-white dark:bg-gray-800 rounded-[1.75rem] p-2 border-2 border-gray-100 dark:border-gray-700 hover:border-brand-200 dark:hover:border-brand-800 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-hover)] cursor-pointer transition-[border-color,box-shadow]"
      >
        {/* Image */}
        <div className={`relative aspect-[4/5] w-full overflow-hidden rounded-[1.35rem] ${tint} dark:bg-gray-900`}>
          {!imgError ? (
            <Image
              src={isHovered && product.images[1] ? product.images[1] : product.images[0]}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              onError={() => setImgError(true)}
            />
          ) : fallbackEl}

          {outOfStockEl}
          {badgesEl}

          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleAddToWishlist}
            className={`absolute top-3 right-3 z-20 w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-gray-900 shadow-md transition-all cursor-pointer ${
              isInWishlist ? 'text-brand-600' : 'text-gray-500 hover:text-brand-600'
            } ${wishlistPulse ? 'scale-125' : 'scale-100'}`}
            aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={isInWishlist}
          >
            <Heart className={`w-[18px] h-[18px] ${isInWishlist ? 'fill-current' : ''}`} />
          </motion.button>

          {product.rating > 0 && (
            <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 bg-white/95 dark:bg-gray-900/95 text-gray-900 dark:text-white text-xs font-extrabold px-2.5 py-1 rounded-full shadow-sm group-hover:opacity-0 transition-opacity">
              <Star className="w-3.5 h-3.5 text-sunshine-500 fill-sunshine-400" />
              {product.rating.toFixed(1)}
              {product.reviewCount ? <span className="text-gray-500 font-bold">({product.reviewCount})</span> : null}
            </div>
          )}

          {/* Quick add sizes */}
          {!outOfStock && (
            <div className="absolute inset-x-2 bottom-2 z-20 bg-white/95 dark:bg-gray-900/95 backdrop-blur rounded-2xl p-2.5 translate-y-[120%] group-hover:translate-y-0 transition-transform duration-300 ease-out">
              <p className="text-[11px] font-extrabold text-gray-500 mb-2 flex items-center gap-1">
                <Plus className="w-3 h-3" /> Quick add a size
              </p>
              <div className="flex gap-1.5">
                {availableSizes.slice(0, 5).map((size) => (
                  <button
                    key={size}
                    onClick={(e) => handleQuickAddSize(e, size)}
                    className="flex-1 min-h-[34px] px-1 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-brand-600 hover:text-white text-gray-800 dark:text-gray-200 text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="px-2.5 pt-3 pb-2 flex flex-col flex-1 gap-1">
          <p className="text-[11px] font-extrabold text-grape-600 dark:text-grape-300 uppercase tracking-wider truncate">
            {product.brand || 'FCI Seller'}
          </p>
          <h3 className="font-sans text-sm font-bold text-gray-800 dark:text-gray-100 line-clamp-2 leading-snug group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
            {product.name}
          </h3>
          <div className="mt-auto pt-2 flex items-center gap-2 flex-wrap">
            <span className="font-heading text-lg font-semibold text-gray-900 dark:text-white">₹{product.price}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-xs text-gray-400 line-through">₹{product.originalPrice}</span>
                <span className="text-[11px] font-extrabold text-mint-700 dark:text-mint-300 bg-mint-50 dark:bg-mint-700/20 px-2 py-0.5 rounded-full">
                  {discount}% off
                </span>
              </>
            )}
          </div>
          {product.isFeatured && (
            <span className="inline-flex w-fit items-center gap-1 text-[11px] font-extrabold text-sky-600 dark:text-sky-300 mt-1">
              <BadgeCheck className="w-3.5 h-3.5" /> Assured quality
            </span>
          )}
        </div>
      </motion.div>
    );
  }

  // List mode
  return (
    <motion.div
      whileHover={{ y: -3 }}
      onClick={handleNavigate}
      className="group flex gap-4 sm:gap-6 bg-white dark:bg-gray-800 rounded-[1.75rem] p-2.5 sm:p-3 border-2 border-gray-100 dark:border-gray-700 hover:border-brand-200 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-hover)] cursor-pointer transition-[border-color,box-shadow]"
    >
      <div className={`relative w-32 sm:w-44 aspect-[4/5] flex-shrink-0 overflow-hidden rounded-[1.35rem] ${tint} dark:bg-gray-900`}>
        {!imgError ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="176px"
            className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : fallbackEl}
        {outOfStockEl}
        {badgesEl}
      </div>

      <div className="flex-1 flex flex-col min-w-0 py-2 pr-2">
        <p className="text-[11px] font-extrabold text-grape-600 dark:text-grape-300 uppercase tracking-wider">
          {product.brand || 'FCI Seller'}
        </p>
        <h3 className="font-heading text-lg sm:text-xl font-semibold text-gray-900 dark:text-white leading-snug mt-1 line-clamp-2 group-hover:text-brand-700 transition-colors">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1.5 leading-relaxed">{product.description}</p>
        )}
        {product.rating > 0 && (
          <div className="flex items-center gap-1.5 mt-2.5 text-sm font-bold text-gray-700 dark:text-gray-200">
            <Star className="w-4 h-4 text-sunshine-500 fill-sunshine-400" />
            {product.rating.toFixed(1)}
            {product.reviewCount ? <span className="text-gray-500 font-semibold">· {product.reviewCount} ratings</span> : null}
          </div>
        )}
        <div className="mt-auto pt-3 flex items-center gap-2.5 flex-wrap">
          <span className="font-heading text-2xl font-semibold text-gray-900 dark:text-white">₹{product.price}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <>
              <span className="text-sm text-gray-400 line-through">₹{product.originalPrice}</span>
              <span className="text-xs font-extrabold text-mint-700 bg-mint-50 dark:bg-mint-700/20 dark:text-mint-300 px-2.5 py-0.5 rounded-full">
                {discount}% off
              </span>
            </>
          )}
          {product.isFeatured && (
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 dark:text-sky-300">
              <BadgeCheck className="w-3.5 h-3.5" /> Assured
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
