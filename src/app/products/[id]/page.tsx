'use client';

import { useProducts, useProduct, useProductReviews, useAddReview } from '@/hooks/use-products';
import { useState, use, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product/ProductCard';
import {
  Heart, Share2, Star, ChevronRight, ChevronLeft, Tag, MapPin, Truck,
  HelpCircle, X, Check, ShieldCheck, RotateCcw,
  ChevronDown, ChevronUp, Package, Clock, CreditCard,
  BadgeCheck, MessageSquare, ThumbsUp, Download, ZoomIn, Loader2, AlertCircle
} from 'lucide-react';
import { useAddToCart, useAddToWishlist, useRemoveFromWishlist } from '@/hooks';
import { useWishlistStore, useAuthStore, useLocationStore } from '@/store';
import { toast } from '@/components/ui/toast';
import { getColorCode } from '@/services/product.service';

export default function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  const { data: product, isLoading, isError } = useProduct(id);
  const { data: productsData } = useProducts();
  const { data: reviewsData, isLoading: isReviewsLoading } = useProductReviews(id, 1, 50);
  const addReviewMutation = useAddReview();

  const relatedProducts = (productsData?.data || []).filter((p) => String(p.id) !== String(id));
  const reviewsList = reviewsData?.data || [];
  const totalReviewsCount = reviewsData?.total || reviewsList.length;

  const { pincode: defaultPincode, city: defaultCity } = useLocationStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize]   = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [pincode, setPincode]             = useState(defaultPincode || '');
  const [pincodeMsg, setPincodeMsg]       = useState<{ text: string; ok: boolean } | null>(null);
  const [flyStyle, setFlyStyle]           = useState<React.CSSProperties | null>(null);
  const [sizeChart, setSizeChart]         = useState(false);
  const [shareOpen, setShareOpen]         = useState(false);
  const [showAllSpecs, setShowAllSpecs]   = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [descOpen, setDescOpen]           = useState(false);
  const [zoom, setZoom]                   = useState(false);
  const [zoomXY, setZoomXY]              = useState({ x: 50, y: 50 });
  const [touchStart, setTouchStart]       = useState<number | null>(null);
  const [touchEnd, setTouchEnd]           = useState<number | null>(null);

  const minSwipeDistance = 40;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd || !product?.images?.length) return;
    const distance = touchStart - touchEnd;
    if (Math.abs(distance) > minSwipeDistance) {
      if (distance > 0) {
        setSelectedImage((prev) => (prev + 1) % product.images.length);
      } else {
        setSelectedImage((prev) => (prev - 1 + product.images.length) % product.images.length);
      }
    }
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product?.images?.length && product.images.length > 1) {
      setSelectedImage((prev) => (prev - 1 + product.images.length) % product.images.length);
    }
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product?.images?.length && product.images.length > 1) {
      setSelectedImage((prev) => (prev + 1) % product.images.length);
    }
  };

  // ── Review submission modal state ──
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating]           = useState(5);
  const [reviewHoverRating, setReviewHoverRating] = useState(0);
  const [reviewTitle, setReviewTitle]             = useState('');
  const [reviewComment, setReviewComment]         = useState('');
  const [submitError, setSubmitError]             = useState<string | null>(null);

  const addToCart    = useAddToCart();
  const addWishlist  = useAddToWishlist();
  const removeWishlist = useRemoveFromWishlist();
  const isInWishlist = useWishlistStore((s) => s.isInWishlist(product?.id ?? ''));
  const isAuth       = useAuthStore((s) => s.isAuthenticated);
  const openLogin    = useAuthStore((s) => s.openLoginModal);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || '');
      setSelectedColor(product.colors?.[0] || '');
    }
  }, [product]);

  // ── Dynamic Rating Distribution ──
  const ratingDist = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviewsList.filter((r) => Math.round(r.rating) === stars).length;
    const pct = totalReviewsCount > 0 ? Math.round((count / totalReviewsCount) * 100) : 0;
    const color = stars >= 4 ? '#16A34A' : stars === 3 ? '#F59E0B' : '#14B8A6';
    return { label: String(stars), count, pct, color };
  });

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-brand-600/20 border-t-brand-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-500 font-bold">Loading…</p>
      </div>
    </div>
  );

  if (isError || !product) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center px-6">
        <p className="text-5xl" aria-hidden="true">🧐</p>
        <p className="mt-3 font-heading text-2xl font-semibold text-gray-900 dark:text-white">We couldn&apos;t find that item</p>
        <p className="mt-1 text-gray-500 mb-5">It may have sold out or moved.</p>
        <Link href="/products"><Button>Browse products</Button></Link>
      </div>
    </div>
  );

  // ── Derived ──────────────────────────────────────────────────────────────
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const matchedVariant = () =>
    product.variants?.find(v =>
      v.size?.toLowerCase() === selectedSize.toLowerCase() &&
      v.color?.toLowerCase() === selectedColor.toLowerCase()
    );

  // ── Handlers ───────────────────────────────────────────────────────────
  const doAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    setFlyStyle({
      position: 'fixed', zIndex: 9999, pointerEvents: 'none',
      left: `${e.clientX}px`, top: `${e.clientY}px`,
      width: 44, height: 56, borderRadius: 4, overflow: 'hidden',
      border: '2px solid #0F766E',
      animation: 'flyCart 0.85s cubic-bezier(.2,.6,.4,1) forwards',
    });
    addToCart.mutate(
      { productId: product.id, quantity: 1, variantId: matchedVariant()?.id, product },
      { onSuccess: () => { toast.success('Added to cart!'); setTimeout(() => setFlyStyle(null), 900); } }
    );
  };

  const doBuyNow = () =>
    addToCart.mutate(
      { productId: product.id, quantity: 1, variantId: matchedVariant()?.id, product },
      { onSuccess: () => router.push('/checkout') }
    );

  const doWishlist = () => {
    if (!isAuth) { toast.info('Please sign in'); openLogin(); return; }
    isInWishlist ? removeWishlist.mutate(product.id) : addWishlist.mutate(product.id);
  };

  const doCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode)) {
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 4);
      const dateStr = deliveryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      setPincodeMsg({ text: `Expected to deliver on ${dateStr} · FREE Delivery`, ok: true });
    } else {
      setPincodeMsg({ text: 'Enter a valid 6-digit pincode', ok: false });
    }
  };

  const doMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoomXY({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
    setZoom(true);
  };

  const doDownload = () => {
    const a = document.createElement('a');
    a.href = product.images[selectedImage];
    a.download = product.name.replace(/\s+/g, '_') + '.jpg';
    a.click();
    toast.success('Image saved!');
  };

  const handleOpenRateModal = () => {
    if (!isAuth) {
      toast.info('Please sign in to rate this product');
      openLogin();
      return;
    }
    setSubmitError(null);
    setIsReviewModalOpen(true);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    addReviewMutation.mutate(
      {
        productId: product.id,
        review: {
          rating: reviewRating,
          title: reviewTitle.trim() || undefined,
          comment: reviewComment.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success('Review submitted successfully!');
          setIsReviewModalOpen(false);
          setReviewTitle('');
          setReviewComment('');
          setReviewRating(5);
        },
        onError: (err: any) => {
          const errMsg = err.message || 'Failed to submit review';
          setSubmitError(errMsg);
          toast.error(errMsg);
        },
      }
    );
  };

  const specMap: Record<string, string> = {
    'Brand': product.brand || 'FCISeller',
  };
  if (product.category) specMap['Category'] = product.category;
  if (product.subcategory) specMap['Subcategory'] = product.subcategory;
  if (product.gender) specMap['Ideal For'] = product.gender;
  if (product.hsnCode) specMap['HSN Code'] = product.hsnCode;

  if (product.specifications && Object.keys(product.specifications).length > 0) {
    Object.entries(product.specifications).forEach(([k, v]) => {
      if (v) specMap[k] = String(v);
    });
  } else {
    specMap['Country of Origin'] = 'India';
  }

  const specEntries = Object.entries(specMap);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pb-10">

      {/* ═══════════ TOP BREADCRUMB ═══════════ */}
      <nav aria-label="Breadcrumb">
        <div className="container mx-auto px-4 sm:px-6 md:px-12 pt-5 flex items-center gap-1.5 text-sm font-semibold text-gray-500 overflow-hidden">
          <Link href="/" className="hover:text-brand-600 transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3 text-gray-300" />
          <Link href="/products" className="hover:text-brand-600 transition-colors">Shop</Link>
          <ChevronRight className="w-3 h-3 text-gray-300" />
          {product.brand && <>
            <span className="hover:text-brand-600 cursor-pointer">{product.brand}</span>
            <ChevronRight className="w-3 h-3 text-gray-300" />
          </>}
          <span className="text-gray-900 dark:text-white truncate max-w-[240px]">{product.name}</span>
        </div>
      </nav>

      {/* ═══════════ MAIN AREA ═══════════ */}
      <div className="container mx-auto px-4 sm:px-6 md:px-12 py-5">

        {/* TOP PRODUCT ROW */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">

          {/* LEFT — IMAGE GALLERY */}
          <div className="w-full lg:w-[46%] xl:w-[44%] flex-shrink-0">
            <div className="lg:sticky lg:top-[120px] space-y-4">

              {/* IMAGE CARD */}
              <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] p-2.5 overflow-hidden">

                {/* Top: Gallery (Vertical Thumbnails + Main Image) */}
                <div className="flex flex-col sm:flex-row">
                  {/* Desktop & Tablet Vertical Thumbnails */}
                  {product.images && product.images.length > 0 && (
                    <div className="hidden sm:flex flex-col gap-2 pr-2.5 max-h-[560px] overflow-y-auto scrollbar-hide shrink-0">
                      {product.images.map((img, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedImage(i)}
                          onMouseEnter={() => setSelectedImage(i)}
                          aria-label={`Show image ${i + 1}`}
                          className={`w-16 h-20 rounded-2xl border-[3px] overflow-hidden cursor-pointer shrink-0 transition-all ${
                            selectedImage === i ? 'border-brand-500' : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover object-top" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Main image */}
                  <div className="relative flex-1 min-w-0">
                    {/* Wishlist + Share — top right overlay */}
                    <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
                      <button
                        onClick={doWishlist}
                        aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                        aria-pressed={isInWishlist}
                        className={`w-11 h-11 rounded-full bg-white dark:bg-gray-900 shadow-md flex items-center justify-center cursor-pointer transition-all hover:scale-105 ${
                          isInWishlist ? 'text-brand-600' : 'text-gray-500 hover:text-brand-600'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        onClick={() => setShareOpen(!shareOpen)}
                        aria-label="Share"
                        className="w-11 h-11 rounded-full bg-white dark:bg-gray-900 shadow-md text-gray-500 flex items-center justify-center cursor-pointer hover:text-brand-600 transition-all hover:scale-105"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Share dropdown */}
                    {shareOpen && (
                      <div className="absolute top-3 right-16 z-30 bg-white dark:bg-gray-900 rounded-2xl shadow-[var(--shadow-modal)] p-4 w-60 animate-in fade-in slide-in-from-top-1 duration-150">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-bold text-gray-900 dark:text-white uppercase">Share</span>
                          <button onClick={() => setShareOpen(false)} className="text-gray-500 dark:text-gray-400 cursor-pointer border-none bg-transparent"><X className="w-3.5 h-3.5" /></button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(product.name + ' ' + window.location.href)}`)} className="flex items-center gap-1 h-8 px-3 rounded-full bg-[#25d366] text-white text-xs font-bold cursor-pointer border-none">WhatsApp</button>
                          <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Copied!'); setShareOpen(false); }} className="flex items-center gap-1 h-8 px-3 rounded-full bg-gray-100 text-gray-900 text-xs font-bold cursor-pointer border-none">Copy Link</button>
                          <button onClick={doDownload} className="flex items-center gap-1 h-8 px-3 rounded-full bg-brand-50 text-brand-700 text-xs font-bold cursor-pointer border-none"><Download className="w-3 h-3" /> Save</button>
                        </div>
                      </div>
                    )}

                    {/* Main image with zoom & swipe */}
                    <div
                      className="relative overflow-hidden cursor-zoom-in touch-pan-y rounded-[1.6rem] bg-sunshine-50 dark:bg-gray-900"
                      style={{ aspectRatio: '5/6' }}
                      onMouseMove={doMouseMove}
                      onMouseLeave={() => setZoom(false)}
                      onTouchStart={onTouchStart}
                      onTouchMove={onTouchMove}
                      onTouchEnd={onTouchEnd}
                    >
                      <img
                        src={product.images[selectedImage]}
                        alt={product.name}
                        className="w-full h-full object-cover object-top select-none transition-all duration-300"
                        style={zoom ? { transform: 'scale(2)', transformOrigin: `${zoomXY.x}% ${zoomXY.y}%`, transition: 'transform 0.1s' } : { transition: 'transform 0.3s' }}
                      />

                      {/* Navigation Arrows for direct sliding */}
                      {product.images && product.images.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={handlePrevImage}
                            aria-label="Previous Image"
                            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-gray-900 dark:text-white shadow border border-gray-200 dark:border-gray-600 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
                          >
                            <ChevronLeft className="w-5 h-5 text-gray-900 dark:text-white" />
                          </button>
                          <button
                            type="button"
                            onClick={handleNextImage}
                            aria-label="Next Image"
                            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-gray-900 dark:text-white shadow border border-gray-200 dark:border-gray-600 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
                          >
                            <ChevronRight className="w-5 h-5 text-gray-900 dark:text-white" />
                          </button>
                        </>
                      )}

                      {/* Image Counter Badge */}
                      {product.images && product.images.length > 1 && (
                        <div className="absolute bottom-3 right-3 z-10 bg-gray-900/80 text-white text-xs font-bold px-3 py-1 rounded-full">
                          {selectedImage + 1} / {product.images.length}
                        </div>
                      )}

                      {discount > 0 && (
                        <div className="absolute top-3 left-3 bg-brand-600 text-white text-xs font-extrabold px-3 py-1.5 rounded-full">
                          {discount}% off
                        </div>
                      )}
                      {!zoom && (
                        <div className="absolute bottom-3 left-3 bg-white/90 text-gray-700 text-xs font-bold px-2.5 py-1 hidden sm:flex items-center gap-1 rounded-full">
                          <ZoomIn className="w-2.5 h-2.5" /> Hover to zoom
                        </div>
                      )}
                    </div>

                    {/* Mobile thumbnails */}
                    <div className="sm:hidden flex gap-2 pt-2.5 overflow-x-auto scrollbar-hide">
                      {product.images.map((img, i) => (
                        <button key={i} onClick={() => setSelectedImage(i)}
                          aria-label={`Show image ${i + 1}`}
                          className={`flex-shrink-0 w-14 h-16 rounded-xl border-[3px] overflow-hidden cursor-pointer ${selectedImage === i ? 'border-brand-500' : 'border-transparent opacity-70'}`}>
                          <img src={img} alt="" className="w-full h-full object-cover object-top" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Colour image strip (variant selector with image thumbnails) */}
                {product.colors && product.colors.length > 0 && (
                  <div className="px-2 pt-4 pb-1">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">
                      Colour: <span className="text-gray-900 dark:text-white font-semibold capitalize">{selectedColor}</span>
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      {product.colors.map((c, i) => {
                        const thumb = product.images[i] ?? product.images[0];
                        const sel = selectedColor === c;
                        return (
                          <button
                            key={i}
                            onClick={() => { setSelectedColor(c); setSelectedImage(i < product.images.length ? i : 0); }}
                            title={c}
                            className={`flex flex-col items-center cursor-pointer border-[3px] rounded-2xl overflow-hidden w-[58px] flex-shrink-0 transition-all ${
                              sel ? 'border-brand-500' : 'border-gray-100 dark:border-gray-700 hover:border-brand-200'
                            }`}
                          >
                            <div className="w-full h-[52px] overflow-hidden">
                              <img src={thumb} alt={c} className="w-full h-full object-cover object-top" />
                            </div>
                            <span className={`text-[9px] w-full text-center py-0.5 leading-none truncate px-0.5 ${sel ? 'bg-brand-600 text-white font-bold' : 'bg-white text-gray-500 dark:text-gray-400'}`}>
                              {c}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ADD TO CART + BUY NOW */}
                <div className="grid grid-cols-2 gap-2.5 pt-3">
                  <button
                    onClick={doAddToCart}
                    disabled={addToCart.isPending || product.stock === 0}
                    className="flex items-center justify-center gap-2 h-14 rounded-full bg-sunshine-400 hover:bg-sunshine-300 text-gray-900 font-extrabold text-sm cursor-pointer transition-colors shadow-[0_4px_0_0_var(--color-sunshine-600)] active:translate-y-0.5 active:shadow-none disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Package className="w-4 h-4" />
                    {addToCart.isPending ? 'Adding…' : 'Add to bag'}
                  </button>
                  <button
                    onClick={doBuyNow}
                    disabled={addToCart.isPending || product.stock === 0}
                    className="flex items-center justify-center gap-2 h-14 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm cursor-pointer transition-colors shadow-[0_4px_0_0_var(--color-brand-800)] active:translate-y-0.5 active:shadow-none disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Truck className="w-4 h-4" />
                    {product.stock === 0 ? 'Sold out' : 'Buy now'}
                  </button>
                </div>
              </div>

              {/* SELLER + ASSURANCE */}
              <div className="bg-mint-50 dark:bg-mint-700/15 rounded-[2rem] px-5 py-4">
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-medium mb-1">Sold by</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-brand-600 font-semibold cursor-pointer hover:underline">{product.brand || 'FCISeller'} Official</span>
                  <span className="flex items-center gap-0.5 bg-mint-600 rounded-full text-white text-xs font-bold px-1.5 py-0.5">
                    {(product.rating || 0).toFixed(1)} <Star className="w-2.5 h-2.5 fill-current ml-0.5" />
                  </span>
                </div>
                <div className="grid grid-cols-2 mt-3 gap-2">
                  {[
                    { Icon: RotateCcw,   label: 'Easy exchange' },
                    { Icon: Truck,       label: 'Free delivery' },
                  ].map(({ Icon, label }) => (
                    <div key={label} className="flex items-center gap-2.5 bg-white dark:bg-gray-900 rounded-2xl p-3">
                      <Icon className="w-5 h-5 text-mint-700 shrink-0" />
                      <span className="text-xs text-gray-700 dark:text-gray-200 font-extrabold leading-tight">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* RIGHT — PRODUCT INFO */}
          <div className="flex-1 min-w-0 space-y-4">

            {/* TITLE + RATING CARD */}
            <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] px-5 sm:px-7 pt-6 pb-2">

              {/* Brand */}
              <p className="text-xs text-grape-600 dark:text-grape-300 font-extrabold uppercase tracking-wider mb-1">{product.brand || 'FCI Seller'}</p>

              {/* Name */}
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-gray-900 dark:text-white leading-tight mb-3">
                {product.name}
              </h1>

              {/* Rating row */}
              <div className="flex items-center gap-3 flex-wrap pb-3 border-b-2 border-dashed border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-1.5">
                  <span className="flex items-center gap-1 bg-sunshine-100 text-gray-900 text-sm font-extrabold px-2.5 py-1 rounded-full">
                    {(product.rating || 0).toFixed(1)} <Star className="w-3 h-3 fill-current" />
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {(product.reviewCount || 0).toLocaleString()} Ratings &amp; {totalReviewsCount.toLocaleString()} Reviews
                  </span>
                </div>
                <span className="flex items-center gap-1 bg-sky-50 text-sky-600 text-xs font-extrabold px-2.5 py-1 rounded-full">
                  <BadgeCheck className="w-3 h-3" /> Assured
                </span>
              </div>

              {/* PRICE */}
              <div className="py-3 border-b-2 border-dashed border-gray-100 dark:border-gray-700">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="font-heading text-4xl font-semibold text-gray-900 dark:text-white">₹{product.price.toLocaleString()}</span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <>
                      <span className="text-lg text-gray-400 line-through">₹{product.originalPrice.toLocaleString()}</span>
                      <span className="text-sm font-extrabold text-mint-700 bg-mint-50 dark:bg-mint-700/20 dark:text-mint-300 px-3 py-1 rounded-full">{discount}% off</span>
                    </>
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {product.taxPercent && product.taxPercent > 0
                    ? `+ ${product.taxPercent}% GST${product.taxType === 'INCLUSIVE' ? ' (inclusive)' : ''}`
                    : 'inclusive of all taxes'}
                  {product.hsnCode && <span className="ml-2 font-mono">· HSN {product.hsnCode}</span>}
                </p>
              </div>

              {/* SIZE SELECTOR */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="py-3 border-b-2 border-dashed border-gray-100 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">Size</span>
                      {selectedSize && <span className="text-sm text-gray-500 dark:text-gray-400">: {selectedSize}</span>}
                    </div>
                    <button onClick={() => setSizeChart(true)} className="text-sm text-brand-600 font-bold hover:underline cursor-pointer border-none bg-transparent flex items-center gap-0.5">
                      Size Chart <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(sz)}
                        aria-pressed={selectedSize === sz}
                        className={`min-w-[56px] h-14 px-4 rounded-2xl border-2 text-sm font-extrabold cursor-pointer transition-all ${
                          selectedSize === sz
                            ? 'border-brand-600 bg-brand-600 text-white shadow-[0_3px_0_0_var(--color-brand-800)]'
                            : 'border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 hover:border-brand-300 bg-white dark:bg-gray-900'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 7-day size exchange available
                  </p>
                </div>
              )}

              {/* DELIVERY CHECKER */}
              <div className="py-3 border-b-2 border-dashed border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-gray-900 dark:text-white" />
                  <span className="text-sm font-bold text-gray-900 dark:text-white">Delivery</span>
                </div>
                <form onSubmit={doCheckPin} className="flex items-center gap-2">
                  <input
                    value={pincode}
                    onChange={e => setPincode(e.target.value)}
                    placeholder="Enter Pincode"
                    maxLength={6}
                    aria-label="Pincode" inputMode="numeric" className="h-11 rounded-full border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 text-sm font-semibold focus:outline-none focus:border-brand-400 w-44"
                  />
                  <button type="submit" className="h-11 px-5 rounded-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-extrabold text-sm cursor-pointer border-none">Check</button>
                </form>
                {pincodeMsg ? (
                  <p className={`text-sm mt-1.5 flex items-center gap-1.5 font-semibold ${pincodeMsg.ok ? 'text-mint-700 dark:text-mint-300' : 'text-red-500'}`}>
                    <Truck className="w-3.5 h-3.5 shrink-0" /> {pincodeMsg.text}
                  </p>
                ) : (
                  <p className="text-sm mt-1.5 flex items-center gap-1.5 font-semibold text-mint-700 dark:text-mint-300">
                    <Truck className="w-3.5 h-3.5 shrink-0" /> Expected to deliver in 3 - 4 Days · FREE Delivery
                  </p>
                )}
              </div>

              {/* DESCRIPTION */}
              <div className="py-3">
                <p className="text-sm font-bold text-gray-900 dark:text-white mb-1.5">Description</p>
                <div className={`relative overflow-hidden transition-all ${descOpen ? '' : 'max-h-[72px]'}`}>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{product.description}</p>
                  {!descOpen && <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white to-transparent" />}
                </div>
                <button onClick={() => setDescOpen(!descOpen)} className="text-sm text-brand-600 font-bold hover:underline cursor-pointer border-none bg-transparent flex items-center gap-0.5 mt-1">
                  {descOpen ? <><ChevronUp className="w-3 h-3" /> Read less</> : <><ChevronDown className="w-3 h-3" /> Read more</>}
                </button>
              </div>

            </div>

            {/* SPECIFICATIONS */}
            <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] px-4 sm:px-5 py-4">
              <p className="text-[15px] font-bold text-gray-900 dark:text-white mb-3">Specifications</p>
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {(showAllSpecs ? specEntries : specEntries.slice(0, 5)).map(([k, v]) => (
                  <div key={k} className="flex py-2.5 gap-4">
                    <span className="w-[45%] text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">{k}</span>
                    <span className="text-sm text-gray-900 dark:text-white font-medium">{v}</span>
                  </div>
                ))}
              </div>
              {specEntries.length > 5 && (
                <button onClick={() => setShowAllSpecs(!showAllSpecs)} className="mt-2 text-sm text-brand-600 font-bold hover:underline cursor-pointer flex items-center gap-1 border-none bg-transparent">
                  {showAllSpecs ? <><ChevronUp className="w-3 h-3" /> Show fewer</> : <><ChevronDown className="w-3 h-3" /> View all {specEntries.length} specs</>}
                </button>
              )}
            </div>

            {/* DYNAMIC RATINGS & REVIEWS SECTION */}
            <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] px-4 sm:px-5 py-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[15px] font-bold text-gray-900 dark:text-white">Ratings &amp; Reviews</p>
                <button
                  onClick={handleOpenRateModal}
                  className="text-sm text-brand-600 font-bold border border-brand-600 px-3 py-1.5 hover:bg-brand-600/5 cursor-pointer transition-colors"
                >
                  Rate Product
                </button>
              </div>

              {/* Dynamic Summary */}
              <div className="flex items-center gap-8 mb-5">
                <div className="text-center flex-shrink-0">
                  <p className="text-[42px] font-bold text-gray-900 dark:text-white leading-none">{(product.rating || 0).toFixed(1)}</p>
                  <div className="flex gap-0.5 justify-center my-1.5">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= Math.round(product.rating || 0) ? 'fill-mint-600 text-mint-700 dark:text-mint-300' : 'fill-[#e0e0e0] text-gray-300'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{(product.reviewCount || totalReviewsCount).toLocaleString()} ratings &amp; reviews</p>
                </div>
                <div className="flex-1 space-y-1.5">
                  {ratingDist.map(({ label, pct, color }) => (
                    <div key={label} className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400 w-3 text-right flex-shrink-0">{label}</span>
                      <Star className="w-3 h-3 fill-[#878787] text-gray-500 dark:text-gray-400 flex-shrink-0" />
                      <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                        <div className="h-full" style={{ width: `${pct}%`, backgroundColor: color, transition: 'width 0.8s ease' }} />
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 w-7 text-right flex-shrink-0">{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Review List */}
              {isReviewsLoading ? (
                <div className="py-8 text-center text-gray-500 dark:text-gray-400 text-xs flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-600" /> Loading reviews...
                </div>
              ) : reviewsList.length === 0 ? (
                <div className="py-8 text-center border-t-2 border-dashed border-gray-100 dark:border-gray-700">
                  <p className="text-sm text-gray-900 dark:text-white font-semibold mb-1">No reviews yet</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Be the first to rate and review this product!</p>
                  <button
                    onClick={handleOpenRateModal}
                    className="text-sm bg-brand-600 text-white font-bold px-4 py-2 hover:bg-brand-700 transition-colors"
                  >
                    Write a Review
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(showAllReviews ? reviewsList : reviewsList.slice(0, 3)).map((r) => {
                    const userName = r.user?.firstName
                      ? `${r.user.firstName} ${r.user.lastName || ''}`.trim()
                      : 'Customer';
                    const dateStr = new Date(r.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    });

                    return (
                      <div key={r.id} className="py-4">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className={`flex items-center gap-0.5 text-white text-xs font-bold px-1.5 py-0.5 ${r.rating >= 4 ? 'bg-mint-600 rounded-full' : r.rating === 3 ? 'bg-sunshine-500 rounded-full' : 'bg-brand-500 rounded-full'}`}>
                            {r.rating} <Star className="w-2.5 h-2.5 fill-current" />
                          </span>
                          {r.title && <span className="text-sm font-bold text-gray-900 dark:text-white">{r.title}</span>}
                        </div>
                        {r.comment && <p className="text-sm text-gray-900 dark:text-white mb-2 leading-relaxed">{r.comment}</p>}
                        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                          <span className="font-semibold text-gray-900 dark:text-white">{userName}</span>
                          {r.isVerifiedPurchase && (
                            <span className="flex items-center gap-0.5 text-mint-700 dark:text-mint-300 font-semibold">
                              <Check className="w-3 h-3" /> Certified Buyer
                            </span>
                          )}
                          <span>{dateStr}</span>
                        </div>
                        <div className="flex gap-4 mt-2">
                          <button className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 cursor-pointer border-none bg-transparent hover:text-gray-900 dark:text-white">
                            <ThumbsUp className="w-3 h-3" /> {r.helpfulCount || 0} Helpful
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {reviewsList.length > 3 && (
                <button onClick={() => setShowAllReviews(!showAllReviews)} className="w-full mt-3 py-2.5 border border-brand-600 text-brand-600 font-bold text-sm hover:bg-brand-600/5 cursor-pointer transition-colors flex items-center justify-center gap-1.5">
                  {showAllReviews ? <><ChevronUp className="w-4 h-4" /> Show less</> : <>View all {reviewsList.length} reviews <ChevronDown className="w-4 h-4" /></>}
                </button>
              )}
            </div>

            {/* Q&A */}
            <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] px-4 sm:px-5 py-4">
              <p className="text-[15px] font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-gray-500 dark:text-gray-400" /> Questions &amp; Answers
              </p>
              <div className="space-y-4">
                {[
                  { q: 'Is the colour same as shown in pictures?',    a: 'Yes, colours are accurate. Minor variation may occur due to screen settings.' },
                  { q: 'What is the return policy?',                   a: 'Return only if defective product deliever please send percel opening video 360 degree on whatsApp 9601511596 for return' },
                ].map(({ q, a }, i) => (
                  <div key={i} className="border-t-2 border-dashed border-gray-100 dark:border-gray-700 pt-4 first:border-0 first:pt-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white flex gap-2 mb-1">
                      <span className="text-brand-600 font-bold flex-shrink-0">Q.</span> {q}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex gap-2 pl-5">
                      <span className="text-mint-700 dark:text-mint-300 font-bold flex-shrink-0">A.</span> {a}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* PAYMENT */}
            <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] px-4 sm:px-5 py-4">
              <p className="text-[15px] font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-gray-500 dark:text-gray-400" /> Payment &amp; EMI Options
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {['Credit Card', 'Debit Card', 'Net Banking', 'UPI / QR', 'No Cost EMI', 'Cash on Delivery'].map(m => (
                  <div key={m} className="flex items-center gap-1.5 border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-2.5 py-2 text-sm text-gray-900 dark:text-white font-medium">
                    <Check className="w-3 h-3 text-mint-700 dark:text-mint-300 shrink-0" /> {m}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* RELATED PRODUCTS */}
        {[
          { title: 'You might also like', data: relatedProducts.slice(0, 4) },
          { title: 'More to explore', data: relatedProducts.slice(4, 8) },
        ].filter(s => s.data.length > 0).map(({ title, data }) => (
          <div key={title} className="mt-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-gray-900 dark:text-white">{title}</h2>
              <Link href="/products" className="text-sm text-brand-600 font-bold hover:underline flex items-center gap-0.5">
                View All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {data.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        ))}
      </div>

      {/* ═══════════ RATE PRODUCT / REVIEW SUBMISSION MODAL ═══════════ */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setIsReviewModalOpen(false)}>
          <div className="bg-white dark:bg-gray-900 w-full max-w-md shadow-2xl rounded-[2rem] overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-dashed border-gray-100 dark:border-gray-700">
              <p className="text-[15px] font-bold text-gray-900 dark:text-white">Write a Review</p>
              <button onClick={() => setIsReviewModalOpen(false)} className="p-1 hover:bg-gray-100 cursor-pointer border-none">
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="p-5 space-y-4">
              {/* Product Info */}
              <div className="flex items-center gap-3 pb-3 border-b-2 border-dashed border-gray-100 dark:border-gray-700">
                <img src={product.images[0]} alt={product.name} className="w-12 h-14 object-cover object-top border border-gray-200 dark:border-gray-600" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold">{product.brand || 'FCISeller'}</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">{product.name}</p>
                </div>
              </div>

              {/* Star Rating Picker */}
              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-white mb-1.5">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (reviewHoverRating || reviewRating) >= star;
                    return (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        onMouseEnter={() => setReviewHoverRating(star)}
                        onMouseLeave={() => setReviewHoverRating(0)}
                        className="p-1 cursor-pointer border-none bg-transparent transition-transform hover:scale-110"
                      >
                        <Star className={`w-7 h-7 ${active ? 'fill-mint-600 text-mint-700 dark:text-mint-300' : 'fill-[#e0e0e0] text-gray-300'}`} />
                      </button>
                    );
                  })}
                  <span className="text-sm font-bold text-mint-700 dark:text-mint-300 ml-2">
                    {reviewHoverRating || reviewRating} / 5 Stars
                  </span>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-white mb-1">Review Title</label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Excellent quality & perfect fit"
                  className="w-full border border-gray-200 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:border-brand-600"
                />
              </div>

              {/* Comment */}
              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-white mb-1">Review Details</label>
                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details about the quality, material, sizing, or overall experience..."
                  className="w-full border border-gray-200 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:border-brand-600 resize-none"
                />
              </div>

              {/* Error Message Alert */}
              {submitError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="flex-1 text-sm h-10 border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={addReviewMutation.isPending}
                  className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm h-10"
                >
                  {addReviewMutation.isPending ? (
                    <span className="flex items-center gap-1">
                      <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                    </span>
                  ) : (
                    'Submit Review'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════ SIZE CHART MODAL ═══════════ */}
      {sizeChart && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSizeChart(false)}>
          <div className="bg-white dark:bg-gray-900 w-full max-w-lg shadow-2xl rounded-[2rem] overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-dashed border-gray-100 dark:border-gray-700">
              <p className="text-[14px] font-bold text-gray-900 dark:text-white">Size Chart</p>
              <button onClick={() => setSizeChart(false)} className="p-1 hover:bg-gray-100 cursor-pointer border-none"><X className="w-5 h-5 text-gray-500 dark:text-gray-400" /></button>
            </div>
            <div className="p-5">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">All measurements in inches (body dimensions).</p>
              <table className="w-full border-collapse border border-gray-200 dark:border-gray-600 text-sm">
                <thead>
                  <tr className="bg-brand-600 text-white font-bold uppercase text-[11px]">
                    {['Size', 'Chest', 'Waist', 'Hips', 'Length'].map(h => <th key={h} className="px-3 py-2 text-center border border-[#0b8278]">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[['XS','32–34','26–28','34–36','26'],['S','34–36','28–30','36–38','27'],['M','38–40','32–34','40–42','27.5'],['L','42–44','36–38','44–46','28'],['XL','46–48','40–42','48–50','28.5'],['2XL','50–52','44–46','52–54','29']].map(([sz,...v]) => (
                    <tr key={sz} className={`text-center border border-gray-100 dark:border-gray-700 ${selectedSize === sz ? 'bg-brand-600/10 font-bold' : 'hover:bg-gray-50 dark:bg-gray-900'}`}>
                      <td className="px-3 py-2 font-bold text-brand-600 border border-gray-100 dark:border-gray-700">{sz}</td>
                      {v.map((val, i) => <td key={i} className="px-3 py-2 border border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white">{val}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-3 bg-amber-50 border border-amber-200 p-3 flex gap-2">
                <HelpCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700">Between sizes? We recommend sizing up for comfort.</p>
              </div>
            </div>
            <div className="px-5 py-3 border-t-2 border-dashed border-gray-100 dark:border-gray-700">
              <Button onClick={() => setSizeChart(false)} className="w-full">Close</Button>
            </div>
          </div>
        </div>
      )}



      {/* Fly-to-cart */}
      {flyStyle && (
        <div style={flyStyle}>
          <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <style>{`
        @keyframes flyCart {
          0%   { transform: scale(1); opacity: 1; }
          40%  { transform: scale(1.2) translateY(-30px); }
          100% { left: calc(100vw - 70px); top: 16px; transform: scale(0.08); opacity: 0; }
        }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
