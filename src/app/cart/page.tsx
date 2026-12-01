'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, ShoppingBag, ArrowRight, Truck, Tag, Gift, Percent, Check, AlertCircle } from 'lucide-react';
import { useCart, useUpdateCartItem, useRemoveFromCart, useApplyCoupon, useRemoveCoupon, useGiftWrapConfig } from '@/hooks';
import { toast } from '@/components/ui/toast';

const AVAILABLE_COUPONS = [
  { code: 'FCI10', description: 'Get 10% off on your entire purchase' },
  { code: 'WELCOME200', description: 'Flat ₹200 off for your first order' },
  { code: 'FESTIVE30', description: 'Get 30% off on couture collections' }
];

export default function CartPage() {
  const { data: giftWrapConfig } = useGiftWrapConfig();
  const router = useRouter();
  const { data: cart, isLoading } = useCart();
  const updateCartItemMutation = useUpdateCartItem();
  const removeFromCartMutation = useRemoveFromCart();
  const applyCouponMutation = useApplyCoupon();
  const removeCouponMutation = useRemoveCoupon();

  const [couponCode, setCouponCode] = useState('');
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');

  const cartItems = cart?.items || [];
  
  // Totals calculations
  const subtotal = Number(cart?.subtotal || 0);
  const discount = Number(cart?.discount || 0);
  const shipping = Number(cart?.shippingAmount !== undefined ? cart.shippingAmount : (subtotal > 999 || subtotal === 0 ? 0 : 99));
  const totalExclusiveTax = Number((cart as any)?.totalExclusiveTax || 0);
  const totalInclusiveTax = Number((cart as any)?.totalInclusiveTax || 0);
  const taxAmount = Number(cart?.taxAmount || 0);
  const giftWrapEnabled = giftWrapConfig?.enabled ?? true;
  const giftWrapCharge = giftWrapConfig?.charge ?? 49;
  const giftWrapCost = giftWrap ? giftWrapCharge : 0;
  const total = Number((cart as any)?.total !== undefined ? (cart as any).total + giftWrapCost : (subtotal - discount + shipping + totalExclusiveTax + giftWrapCost));

  const handleQtyChange = (itemId: string, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    if (newQty < 1) return;
    updateCartItemMutation.mutate({ itemId, quantity: newQty });
  };

  const handleRemoveItem = (itemId: string) => {
    removeFromCartMutation.mutate(itemId);
  };

  const handleApplyCoupon = (code: string) => {
    applyCouponMutation.mutate(code, {
      onSuccess: () => {
        setCouponCode('');
        toast.success(`Coupon ${code} applied!`);
      }
    });
  };

  const handleRemoveCoupon = () => {
    removeCouponMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success('Coupon removed');
      }
    });
  };

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 4);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
          <p className="text-sm text-gray-500 font-bold">Opening your bag…</p>
        </div>
      </div>
    );
  }

  const itemCount = cartItems.reduce((n, i) => n + i.quantity, 0);

  return (
    <div className="min-h-screen pt-6 sm:pt-10 pb-10 px-4 sm:px-6 md:px-12 font-sans">
      <div className="container mx-auto max-w-6xl">

        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-gray-900 dark:text-white">Your bag</h1>
            {cartItems.length > 0 && (
              <p className="mt-1 text-gray-600 dark:text-gray-300 font-semibold">
                {itemCount} {itemCount === 1 ? 'item' : 'items'} ready to go
              </p>
            )}
          </div>
          {cartItems.length > 0 && (
            <Link href="/products" className="hidden sm:inline text-sm font-extrabold text-brand-700 dark:text-brand-300 hover:underline">
              Keep shopping
            </Link>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="max-w-lg mx-auto text-center py-16 px-8 rounded-[2.5rem] bg-sunshine-50 dark:bg-gray-800">
            <div className="w-24 h-24 mx-auto rounded-full bg-white dark:bg-gray-900 flex items-center justify-center text-5xl shadow-sm" aria-hidden="true">🛍️</div>
            <h2 className="mt-5 font-heading text-2xl font-semibold text-gray-900 dark:text-white">Your bag is empty</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300 max-w-xs mx-auto">
              Looks like you haven&apos;t added anything yet. Explore our latest collections.
            </p>
            <Link href="/products" className="inline-block mt-7">
              <Button size="lg">Start shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">

            {/* Items */}
            <div className="space-y-4">
              <ul className="space-y-3">
                {cartItems.map((item) => {
                  const itemDiscount = item.product.originalPrice
                    ? Math.round(((item.product.originalPrice - item.product.price) / item.product.originalPrice) * 100)
                    : undefined;

                  return (
                    <li key={item.id} className="flex gap-4 bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] p-3 sm:p-4">
                      <Link href={`/products/${item.product.id}`} className="w-24 sm:w-28 aspect-[4/5] rounded-[1.25rem] overflow-hidden bg-sunshine-50 dark:bg-gray-900 shrink-0">
                        <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover object-top" />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[11px] font-extrabold uppercase text-grape-600 dark:text-grape-300 tracking-wider">{item.product.brand || 'FCI Seller'}</p>
                            <Link href={`/products/${item.product.id}`}>
                              <h3 className="font-bold text-gray-900 dark:text-white hover:text-brand-700 transition-colors line-clamp-2 mt-0.5">{item.product.name}</h3>
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            aria-label={`Remove ${item.product.name}`}
                            className="w-9 h-9 shrink-0 rounded-full text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-gray-700 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {item.variant && (
                          <span className="mt-2 text-xs font-extrabold text-sky-600 dark:text-sky-300 bg-sky-50 dark:bg-sky-600/15 px-2.5 py-1 w-fit rounded-full">
                            Size {item.variant.value}
                          </span>
                        )}

                        <div className="mt-auto pt-3 flex items-end justify-between gap-3 flex-wrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-heading text-xl font-semibold text-gray-900 dark:text-white">₹{item.product.price}</span>
                            {item.product.originalPrice && item.product.originalPrice > item.product.price && (
                              <>
                                <span className="text-gray-400 line-through text-sm">₹{item.product.originalPrice}</span>
                                <span className="text-xs font-extrabold text-mint-700 dark:text-mint-300 bg-mint-50 dark:bg-mint-700/20 px-2 py-0.5 rounded-full">{itemDiscount}% off</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-900 rounded-full p-1" role="group" aria-label="Quantity">
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item.id, item.quantity, -1)}
                              disabled={item.quantity <= 1}
                              aria-label="Decrease quantity"
                              className="h-8 w-8 font-extrabold bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 flex items-center justify-center rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              −
                            </button>
                            <span className="w-8 text-center text-sm font-extrabold text-gray-900 dark:text-white" aria-live="polite">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item.id, item.quantity, 1)}
                              aria-label="Increase quantity"
                              className="h-8 w-8 font-extrabold bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 flex items-center justify-center rounded-full cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="flex items-center gap-3 bg-sky-50 dark:bg-sky-600/15 rounded-3xl p-4">
                <span className="w-11 h-11 rounded-2xl bg-white dark:bg-gray-900 text-sky-600 flex items-center justify-center shrink-0">
                  <Truck className="h-5 w-5" />
                </span>
                <div className="text-sm">
                  <p className="font-extrabold text-gray-900 dark:text-white">Estimated delivery</p>
                  <p className="text-gray-600 dark:text-gray-300 font-semibold">
                    {estimatedDelivery.toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>

              {giftWrapEnabled && (
                <div className="bg-grape-50 dark:bg-grape-700/20 rounded-3xl p-4 sm:p-5">
                  <label htmlFor="gift-wrap-check" className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      id="gift-wrap-check"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="h-5 w-5 mt-0.5 rounded-md accent-grape-600 cursor-pointer"
                    />
                    <span className="text-sm flex-1">
                      <span className="font-extrabold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <Gift className="w-4 h-4 text-grape-600" />
                        Add gift wrap (+₹{giftWrapCharge})
                      </span>
                      <span className="block text-gray-600 dark:text-gray-300 mt-0.5">We&apos;ll pack it in a gift box with your personal message.</span>
                    </span>
                  </label>
                  {giftWrap && (
                    <Input
                      placeholder="Your gift message (optional)"
                      aria-label="Gift message"
                      value={giftMessage}
                      onChange={(e) => setGiftMessage(e.target.value)}
                      className="mt-3"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Summary */}
            <aside className="lg:sticky lg:top-[120px] bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] p-5 sm:p-6">
              <h2 className="font-heading text-2xl font-semibold text-gray-900 dark:text-white mb-4">Order summary</h2>
              <dl className="space-y-3 text-sm text-gray-600 dark:text-gray-300 font-semibold">
                <div className="flex justify-between">
                  <dt>Items ({cartItems.length})</dt>
                  <dd className="text-gray-900 dark:text-white font-extrabold">₹{subtotal.toFixed(2)}</dd>
                </div>

                {cart?.coupon && (
                  <div className="flex justify-between items-center gap-2 bg-mint-50 dark:bg-mint-700/20 p-3 rounded-2xl border-2 border-dashed border-mint-300 dark:border-mint-700">
                    <dt className="flex items-center gap-2 text-mint-700 dark:text-mint-300">
                      <Tag className="w-4 h-4" />
                      <span>
                        <span className="block font-extrabold uppercase text-xs">{cart.coupon.code}</span>
                        <span className="block text-xs">Coupon applied</span>
                      </span>
                    </dt>
                    <dd>
                      <button type="button" onClick={handleRemoveCoupon} className="text-xs font-extrabold text-brand-700 hover:underline cursor-pointer">
                        Remove
                      </button>
                    </dd>
                  </div>
                )}

                {discount > 0 && (
                  <div className="flex justify-between text-mint-700 dark:text-mint-300 font-extrabold">
                    <dt>Discount</dt>
                    <dd>−₹{discount.toFixed(2)}</dd>
                  </div>
                )}

                <div className="flex justify-between">
                  <dt>Delivery</dt>
                  <dd>{shipping === 0 ? <span className="text-mint-700 dark:text-mint-300 font-extrabold">Free</span> : `₹${shipping}`}</dd>
                </div>

                {totalExclusiveTax > 0 ? (
                  <div className="flex justify-between">
                    <dt>GST</dt>
                    <dd>+₹{totalExclusiveTax.toFixed(2)}</dd>
                  </div>
                ) : totalInclusiveTax > 0 ? (
                  <div className="flex justify-between text-xs">
                    <dt>Taxes</dt>
                    <dd>Included (₹{totalInclusiveTax.toFixed(2)} GST)</dd>
                  </div>
                ) : taxAmount > 0 ? (
                  <div className="flex justify-between">
                    <dt>Estimated tax</dt>
                    <dd>₹{taxAmount.toFixed(2)}</dd>
                  </div>
                ) : null}

                {giftWrap && (
                  <div className="flex justify-between text-grape-600 dark:text-grape-300">
                    <dt>Gift wrap</dt>
                    <dd>₹{giftWrapCharge.toFixed(2)}</dd>
                  </div>
                )}

                <div className="border-t-2 border-dashed border-gray-100 dark:border-gray-700 pt-4 mt-2 flex justify-between items-baseline">
                  <dt className="text-base font-extrabold text-gray-900 dark:text-white">Total</dt>
                  <dd className="font-heading text-3xl font-semibold text-gray-900 dark:text-white">₹{total.toFixed(2)}</dd>
                </div>
              </dl>

              <Button
                size="lg"
                onClick={() => {
                  // Persist gift-wrap selection so checkout can include it in order payload
                  sessionStorage.setItem('cart_gift_wrap', JSON.stringify({ giftWrap, giftMessage }));
                  router.push('/checkout');
                }}
                className="w-full mt-6"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Button>
              <Link href="/products" className="block text-center mt-4 text-sm text-brand-700 dark:text-brand-300 hover:underline font-extrabold sm:hidden">
                Keep shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
