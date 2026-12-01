'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useWishlistStore } from '@/store';
import { useWishlist, useAddToCart, useRemoveFromWishlist } from '@/hooks';
import { Heart, Trash2, ShoppingCart, Share2, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/toast';

function WishlistCardImage({ src, alt, href }: { src?: string; alt: string; href: string }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link href={href} className="relative aspect-[4/5] block w-full overflow-hidden">
      {!imgError && src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 150px, 240px"
          className="object-cover object-top transition-transform duration-500 group-hover:scale-102"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex flex-col items-center justify-center text-gray-400 gap-1.5 p-4 text-center">
          <span className="text-3xl">🛍️</span>
          <span className="text-xs font-medium text-gray-400">Image unavailable</span>
        </div>
      )}
    </Link>
  );
}

export default function WishlistPage() {
  const { isLoading } = useWishlist();
  const items = useWishlistStore((state) => state.wishlist?.items || []);
  const wishlistItems = items.map(item => item.product).filter(Boolean);

  const addToCartMutation = useAddToCart();
  const removeFromWishlistMutation = useRemoveFromWishlist();

  const handleMoveToCart = (productId: string) => {
    addToCartMutation.mutate(
      { productId, quantity: 1 },
      {
        onSuccess: () => {
          removeFromWishlistMutation.mutate(productId);
          toast.success('Moved item to Cart successfully!');
        }
      }
    );
  };

  const handleRemove = (productId: string) => {
    removeFromWishlistMutation.mutate(productId);
    toast.success('Removed from Wishlist');
  };

  const handleShare = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/products/${productId}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Copied link to clipboard!');
  };

  return (
    <div className="min-h-screen pt-6 sm:pt-10 pb-10 px-4 sm:px-6 md:px-12 font-sans">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-gray-900 dark:text-white flex items-center gap-3">
            Wishlist <span aria-hidden="true">💖</span>
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-300 font-semibold">
            {wishlistItems.length === 0
              ? 'Save the things you love here.'
              : `${wishlistItems.length} saved ${wishlistItems.length === 1 ? 'item' : 'items'}`}
          </p>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="max-w-lg mx-auto text-center py-16 px-8 rounded-[2.5rem] bg-grape-50 dark:bg-gray-800">
            <div className="w-24 h-24 mx-auto rounded-full bg-white dark:bg-gray-900 flex items-center justify-center shadow-sm">
              <Heart className="h-10 w-10 text-brand-500 fill-brand-200" />
            </div>
            <h2 className="mt-5 font-heading text-2xl font-semibold text-gray-900 dark:text-white">Nothing saved yet</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300 max-w-xs mx-auto">
              Tap the heart on anything you like and it&apos;ll wait for you here.
            </p>
            <Link href="/products" className="inline-block mt-7">
              <Button size="lg">Explore products</Button>
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {wishlistItems.map((product) => {
              const discount = product.originalPrice
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : undefined;

              return (
                <li
                  key={product.id}
                  className="relative flex flex-col bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[1.75rem] p-2 hover:border-brand-200 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => handleRemove(product.id)}
                    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white dark:bg-gray-900 shadow-md text-gray-500 hover:text-brand-600 z-10 flex items-center justify-center cursor-pointer transition-colors"
                    aria-label={`Remove ${product.name} from wishlist`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="rounded-[1.35rem] overflow-hidden bg-sunshine-50 dark:bg-gray-900">
                    <WishlistCardImage src={product.images[0]} alt={product.name} href={`/products/${product.id}`} />
                  </div>

                  <div className="px-2.5 pt-3 pb-2 flex-1 flex flex-col">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-grape-600 dark:text-grape-300">{product.brand || 'FCI Seller'}</p>
                    <Link href={`/products/${product.id}`}>
                      <h3 className="text-sm text-gray-800 dark:text-gray-100 font-bold line-clamp-2 hover:text-brand-700 transition-colors mt-0.5">{product.name}</h3>
                    </Link>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className="font-heading text-lg font-semibold text-gray-900 dark:text-white">₹{product.price}</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <>
                          <span className="text-xs text-gray-400 line-through">₹{product.originalPrice}</span>
                          <span className="text-[11px] font-extrabold text-mint-700 dark:text-mint-300 bg-mint-50 dark:bg-mint-700/20 px-2 py-0.5 rounded-full">{discount}% off</span>
                        </>
                      )}
                    </div>

                    <div className="mt-auto pt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleShare(e, product.id)}
                        className="w-10 h-10 shrink-0 rounded-full bg-gray-100 dark:bg-gray-900 hover:bg-gray-200 text-gray-600 dark:text-gray-300 flex items-center justify-center cursor-pointer transition-colors"
                        aria-label="Copy link"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveToCart(product.id)}
                        className="flex-1 h-10 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Move to bag
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
