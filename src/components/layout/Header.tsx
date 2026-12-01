'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, ShoppingBag, Heart, User, Menu, ChevronDown, MapPin, Compass, Plane, ShoppingBasket, Coins, Globe, DollarSign, History, Sparkles, X, Sun, Moon, Camera, Grid, Package, LogOut, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { MobileSearchOverlay } from '@/components/common/MobileSearchOverlay';
import { VisualSearchModal } from '@/components/common/VisualSearchModal';
import { LocationModal } from '@/components/common/LocationModal';
import { useAuthStore, useCartStore, useThemeStore, useLocationStore, useWishlistStore } from '@/store';
import { useAddresses } from '@/hooks/use-addresses';
import { useWishlist } from '@/hooks/use-wishlist';
import { resolveAvatarUrl } from '@/lib/utils';
import { motion } from 'framer-motion';

import { searchKeywordService, SearchKeywordItem } from '@/services/search-keyword.service';

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const searchRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isVisualSearchOpen, setIsVisualSearchOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  
  // Dynamic Search Keywords from API
  const [popularKeywords, setPopularKeywords] = useState<SearchKeywordItem[]>([]);
  const [trendingKeywords, setTrendingKeywords] = useState<SearchKeywordItem[]>([]);
  const [keywordsLoading, setKeywordsLoading] = useState(false);

  // Language & Currency states
  const [language, setLanguage] = useState<'EN' | 'HI'>('EN');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [mounted, setMounted] = useState(false);

  const { user, isAuthenticated, openLoginModal, logout } = useAuthStore();
  const { cart } = useCartStore();
  const { theme, setTheme } = useThemeStore();
  const { pincode, city, formattedLocation, isAutoDetected, setLocation, detectLocation } = useLocationStore();
  const { data: addresses = [] } = useAddresses();
  useWishlist();
  const wishlist = useWishlistStore((s) => s.wishlist);
  const wishlistItemsCount = wishlist?.items?.length || 0;

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    setMounted(true);
    // Auto detect location for guest if never set
    if (!isAutoDetected && pincode === '411001') {
      detectLocation();
    }
  }, []);

  // Sync location from user default address when signed in
  useEffect(() => {
    if (isAuthenticated && Array.isArray(addresses) && addresses.length > 0) {
      const defaultAddr = addresses.find((a: any) => a.isDefault) || addresses[0];
      const pin = defaultAddr.pincode || defaultAddr.zipCode;
      const c = defaultAddr.city;
      const s = defaultAddr.state;
      if (pin && c) {
        setLocation({
          pincode: pin,
          city: c,
          state: s,
          formattedLocation: `${c}, ${pin}`,
        });
      }
    }
  }, [isAuthenticated, addresses]);

  // Load search history from LocalStorage
  useEffect(() => {
    const history = localStorage.getItem('aura_search_history');
    if (history) {
      try {
        setSearchHistory(JSON.parse(history));
      } catch (e) {
        setSearchHistory([]);
      }
    }
  }, []);

  // Handle outside clicks to close search suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch popular & trending keywords from API when search box is focused
  useEffect(() => {
    if (searchFocused && popularKeywords.length === 0 && trendingKeywords.length === 0) {
      setKeywordsLoading(true);
      Promise.all([
        searchKeywordService.getPopularKeywords(),
        searchKeywordService.getTrendingKeywords(),
      ])
        .then(([popular, trending]) => {
          setPopularKeywords(popular);
          setTrendingKeywords(trending);
        })
        .catch(() => {})
        .finally(() => {
          setKeywordsLoading(false);
        });
    }
  }, [searchFocused]);

  // Early return AFTER all hooks
  if (pathname === '/checkout') {
    return null;
  }

  const cartItemsCount = cart?.items.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const handleSearchSubmit = (queryStr: string) => {
    const trimmed = queryStr.trim();
    if (trimmed) {
      // Track search analytics API
      searchKeywordService.trackSearchKeyword(trimmed);

      // Save to history
      const updatedHistory = [trimmed, ...searchHistory.filter(h => h !== trimmed)].slice(0, 5);
      setSearchHistory(updatedHistory);
      localStorage.setItem('aura_search_history', JSON.stringify(updatedHistory));
      
      setSearchFocused(false);
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearchSubmit(searchQuery);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('aura_search_history');
  };

  const removeHistoryItem = (e: React.MouseEvent, item: string) => {
    e.stopPropagation();
    const updated = searchHistory.filter(h => h !== item);
    setSearchHistory(updated);
    localStorage.setItem('aura_search_history', JSON.stringify(updated));
  };

  const displayName = isAuthenticated && user 
    ? `${user.firstName}` 
    : 'Login';

  // Filtered auto suggestions based on input
  const suggestions = searchQuery.trim()
    ? [
        searchQuery,
        `${searchQuery} in Women`,
        `${searchQuery} in Men`,
        `${searchQuery} in Collections`,
      ]
    : [];

  const navLinks = [
    { label: 'Men', href: '/products?category=Men', dot: 'bg-sky-400' },
    { label: 'Women', href: '/products?category=Women', dot: 'bg-brand-400' },
    { label: 'Kids', href: '/products?category=Kids', dot: 'bg-sunshine-400' },
    { label: 'Accessories', href: '/accessories', dot: 'bg-grape-400' },
    { label: 'Watches', href: '/watches', dot: 'bg-mint-400' },
  ];

  const iconBtn =
    'relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full text-gray-700 dark:text-gray-200 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-gray-800 transition-colors cursor-pointer';
  const countBubble =
    'absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full text-[10px] font-extrabold border-2 border-white dark:border-gray-950';

  return (
    <div className="w-full flex flex-col font-sans sticky top-0 z-50">

      {/* 1. TOP STRIP: delivery location + preferences */}
      <div className="w-full bg-gray-900 text-white/85 py-1.5 px-4 sm:px-6 md:px-12 hidden md:block">
        <div className="container mx-auto flex items-center justify-between gap-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-1.5 cursor-pointer group bg-transparent border-none p-0 text-white/85"
          >
            <MapPin className="w-3.5 h-3.5 text-sunshine-400" />
            <span>Delivering to <span className="text-white font-extrabold">{city ? `${city} (${pincode})` : pincode}</span></span>
            <span className="text-sunshine-300 group-hover:underline underline-offset-2 ml-1">Change</span>
          </button>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-white/50" />
              <span className="sr-only">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-transparent border-none outline-none font-bold text-white cursor-pointer focus:ring-0 p-0 text-xs [&>option]:text-gray-900"
              >
                <option value="EN">English</option>
                <option value="HI">हिन्दी</option>
                <option value="AR">العربية</option>
                <option value="MS">Bahasa Melayu</option>
                <option value="NL">Nederlands</option>
                <option value="FR">Français</option>
              </select>
            </label>
            <span className="w-px h-3.5 bg-white/20" />
            <label className="flex items-center gap-1.5">
              <span className="sr-only">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as any)}
                className="bg-transparent border-none outline-none font-bold text-white cursor-pointer focus:ring-0 p-0 text-xs [&>option]:text-gray-900"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="AED">AED (UAE/Dubai)</option>
                <option value="BHD">BHD (Bahrain)</option>
                <option value="MYR">MYR - RM (Malaysia)</option>
                <option value="MUR">MUR ₨ (Mauritius)</option>
                <option value="FJD">FJD FJ$ (Fiji)</option>
                <option value="GYD">GYD G$ (Guyana)</option>
                <option value="SRD">SRD Sr$ (Suriname)</option>
                <option value="TTD">TTD TT$ (Trinidad &amp; Tobago)</option>
                <option value="GBP">GBP (£)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </label>
            <span className="w-px h-3.5 bg-white/20" />
            <span className="flex items-center gap-1.5 text-sunshine-300">
              <Coins className="w-3.5 h-3.5" />
              0 Supercoins
            </span>
          </div>
        </div>
      </div>

      {/* 2. MAIN BAR */}
      <div className="w-full bg-white/90 dark:bg-gray-950/90 backdrop-blur-xl px-4 md:px-12">
        <div className="container mx-auto flex items-center justify-between gap-2 sm:gap-4 md:gap-6 h-16 sm:h-[72px]">

          {/* Hamburger + Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              className={`${iconBtn} lg:hidden`}
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-6 w-6" />
            </button>

            <Link href="/" className="flex items-center gap-2 select-none shrink-0 group">
              <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-sunshine-100 ring-2 ring-sunshine-300 flex items-center justify-center rotate-[-6deg] group-hover:rotate-0 transition-transform">
                <img src="/logo.png" alt="FCI Seller" className="w-7 h-7 object-contain" />
              </span>
              <span className="font-heading font-semibold text-xl sm:text-2xl leading-none tracking-tight text-gray-900 dark:text-white">
                FCI <span className="text-brand-600 dark:text-brand-400">Seller</span>
              </span>
            </Link>
          </div>

          {/* Desktop nav */}
          <nav aria-label="Shop categories" className="hidden lg:flex items-center gap-1 shrink-0">
            {navLinks.map((l) => {
              const active = pathname === l.href.split('?')[0] && !l.href.includes('?');
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-bold transition-colors ${
                    active
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${l.dot}`} aria-hidden="true" />
                  {l.label}
                </Link>
              );
            })}
            <Link
              href="/sale"
              className="ml-1 px-3.5 py-2 rounded-full text-sm font-extrabold bg-sunshine-400 text-gray-900 hover:bg-sunshine-300 transition-colors"
            >
              Sale
            </Link>
          </nav>

          {/* Search (desktop / tablet) */}
          <div ref={searchRef} className="flex-1 max-w-md relative hidden md:block">
            <form onSubmit={handleSearchForm} className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <Input
                type="search"
                placeholder="Search for products, brands and more"
                aria-label="Search products"
                className="w-full pl-11 pr-11 h-11 rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-transparent focus-visible:bg-white dark:focus-visible:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm placeholder:text-gray-500 font-semibold"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                onClick={() => { setSearchFocused(false); setIsVisualSearchOpen(true); }}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full text-gray-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-gray-700 transition-colors cursor-pointer border-none bg-transparent"
                title="Search by photo"
                aria-label="Search by photo"
              >
                <Camera className="h-4 w-4" />
              </button>
            </form>

            {searchFocused && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border-2 border-gray-100 dark:border-gray-800 rounded-3xl shadow-[var(--shadow-modal)] p-5 z-50 text-sm animate-in fade-in slide-in-from-top-1 duration-150">
                {keywordsLoading && (
                  <div className="space-y-3 py-1">
                    <div className="h-3 w-24 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-full" />
                    <div className="flex flex-wrap gap-2">
                      <div className="h-8 w-20 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-full" />
                      <div className="h-8 w-28 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-full" />
                      <div className="h-8 w-16 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-full" />
                    </div>
                  </div>
                )}

                {suggestions.length > 0 && (
                  <div className="mb-4">
                    <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider block mb-2">Suggestions</span>
                    <div className="space-y-0.5">
                      {suggestions.map((s, idx) => (
                        <button
                          type="button"
                          key={idx}
                          onClick={() => handleSearchSubmit(s)}
                          className="w-full flex items-center gap-2.5 py-2 px-3 hover:bg-brand-50 dark:hover:bg-gray-800 hover:text-brand-700 rounded-xl cursor-pointer transition-colors font-semibold text-gray-800 dark:text-gray-200 text-left bg-transparent border-none"
                        >
                          <Search className="w-3.5 h-3.5 text-gray-400" />
                          <span>{s}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {searchHistory.length > 0 && !searchQuery && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider">Recent</span>
                      <button
                        type="button"
                        onClick={clearHistory}
                        className="text-xs font-bold text-brand-600 hover:underline cursor-pointer border-none bg-transparent"
                      >
                        Clear all
                      </button>
                    </div>
                    <div className="space-y-0.5">
                      {searchHistory.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleSearchSubmit(item)}
                          className="flex items-center justify-between py-2 px-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl cursor-pointer group transition-colors"
                        >
                          <div className="flex items-center gap-2.5 text-gray-800 dark:text-gray-200 font-semibold">
                            <History className="w-3.5 h-3.5 text-gray-400" />
                            <span>{item}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => removeHistoryItem(e, item)}
                            className="p-1 text-gray-400 hover:text-brand-600 rounded-full transition-colors bg-transparent border-none cursor-pointer"
                            aria-label={`Remove ${item}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!keywordsLoading && popularKeywords.length > 0 && !searchQuery && (
                  <div className="mb-4">
                    <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider block mb-2">Popular</span>
                    <div className="flex flex-wrap gap-2">
                      {popularKeywords.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => handleSearchSubmit(item.keyword)}
                          className="px-3.5 py-1.5 bg-sky-50 hover:bg-sky-100 dark:bg-gray-800 text-sky-600 dark:text-sky-300 rounded-full font-bold transition-colors cursor-pointer text-xs border-none"
                        >
                          {item.keyword}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!keywordsLoading && trendingKeywords.length > 0 && !searchQuery && (
                  <div>
                    <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-sunshine-500" />
                      Trending
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {trendingKeywords.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => handleSearchSubmit(item.keyword)}
                          className="px-3.5 py-1.5 bg-sunshine-100 hover:bg-sunshine-200 dark:bg-gray-800 text-gray-900 dark:text-sunshine-200 rounded-full font-bold transition-colors cursor-pointer text-xs border-none"
                        >
                          {item.keyword}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(true)}
              className={`${iconBtn} md:hidden bg-transparent border-none`}
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </button>

            {mounted && isAuthenticated && user ? (
              <Link href="/profile" className={iconBtn} aria-label={`Profile: ${displayName}`} title={displayName}>
                {(() => {
                  const avatarUrl = resolveAvatarUrl((user as any).avatar ?? (user as any).avatarUrl);
                  return avatarUrl ? (
                    <span className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-brand-200">
                      <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                    </span>
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-grape-100 text-grape-700 flex items-center justify-center text-xs font-extrabold">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </span>
                  );
                })()}
              </Link>
            ) : (
              <Link href="/login" className={iconBtn} aria-label="Sign in">
                <User className="w-5 h-5" />
              </Link>
            )}

            <Link href="/wishlist" className={iconBtn} aria-label={`Wishlist${wishlistItemsCount ? `, ${wishlistItemsCount} items` : ''}`}>
              <Heart className="w-5 h-5" />
              {mounted && wishlistItemsCount > 0 && (
                <span className={`${countBubble} bg-grape-500 text-white`}>{wishlistItemsCount}</span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className={`${iconBtn} hidden sm:flex bg-transparent border-none`}
              aria-label="Toggle dark mode"
            >
              {mounted && theme === 'dark' ? <Sun className="w-5 h-5 text-sunshine-400" /> : <Moon className="w-5 h-5" />}
            </button>

            <Link
              href="/cart"
              className="relative ml-1 flex items-center gap-2 h-10 sm:h-11 pl-3 pr-3 sm:pr-4 rounded-full bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 transition-colors shadow-[0_3px_0_0_var(--color-brand-800)]"
              aria-label={`Bag${cartItemsCount ? `, ${cartItemsCount} items` : ''}`}
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="hidden sm:inline">Bag</span>
              {mounted && cartItemsCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full bg-sunshine-400 text-gray-900 text-[11px] font-extrabold">
                  {cartItemsCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
      <div className="h-1.5 w-full bg-[linear-gradient(90deg,var(--color-brand-400)_0_20%,var(--color-sunshine-400)_20%_40%,var(--color-mint-400)_40%_60%,var(--color-sky-400)_60%_80%,var(--color-grape-400)_80%_100%)]" aria-hidden="true" />

      {/* Visual Search Modal */}
      <VisualSearchModal
        isOpen={isVisualSearchOpen}
        onClose={() => setIsVisualSearchOpen(false)}
        onResultsReady={(_results, queryStr) => {
          setIsVisualSearchOpen(false);
          router.push(`/products?visualSearch=1&q=${encodeURIComponent(queryStr)}`);
        }}
      />

      {/* 3. REDESIGNED LUXURY MOBILE SIDEBAR */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="left" showCloseButton={false} className="w-[315px] sm:w-[340px] p-0 overflow-y-auto bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-r border-slate-200 dark:border-white/10 shadow-2xl">
          
          {/* Header Card: Luxury Teal Gradient User / Brand Banner */}
          <div className="bg-brand-600 p-5 pt-6 pb-7 text-white relative overflow-hidden rounded-b-[2rem]">
            {/* Ambient Background Lights */}
            <div className="absolute -top-8 -right-6 w-28 h-28 bg-sunshine-400 rounded-full pointer-events-none opacity-90" />
            <div className="absolute -bottom-10 left-10 w-20 h-20 bg-brand-400 rounded-full pointer-events-none" />

            {/* Top Bar: Brand Identifier + Close Button */}
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="flex items-center gap-2">
                <span className="font-heading text-xl font-semibold text-white">FCI Seller</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs"
                aria-label="Close menu"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* User Profile Card */}
            <div
              className="flex items-center gap-3.5 cursor-pointer relative z-10 group"
              onClick={() => {
                setIsMobileMenuOpen(false);
                if (!isAuthenticated) openLoginModal();
                else router.push('/profile');
              }}
            >
              {/* User avatar or initials */}
              {(() => {
                const avatarUrl = resolveAvatarUrl((user as any)?.avatar ?? (user as any)?.avatarUrl);
                return avatarUrl ? (
                  <div className="w-13 h-13 rounded-full overflow-hidden ring-2 ring-white/60 shadow-lg border border-white/30 shrink-0 group-hover:scale-105 transition-transform">
                    <img src={avatarUrl} alt={user?.firstName || 'User'} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-13 h-13 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center text-white text-lg font-black shadow-lg shrink-0 group-hover:scale-105 transition-transform">
                    {isAuthenticated && user ? user.firstName?.[0] : <User className="w-6 h-6" />}
                  </div>
                );
              })()}

              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-white truncate max-w-[160px]">
                    {isAuthenticated && user ? `${user.firstName} ${user.lastName || ''}` : 'Welcome to FCI Seller'}
                  </span>
                </div>
                <span className="text-[11px] text-brand-100/90 font-medium truncate mt-0.5">
                  {isAuthenticated ? user?.email || 'Logged in user' : 'Tap to sign in or register →'}
                </span>
                {isAuthenticated && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-200 mt-1 group-hover:text-white transition-colors">
                    View Profile →
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 space-y-5">
            {/* Quick Category Pills */}
            <div>
              <span className="text-[10px] font-black text-brand-700 dark:text-brand-400 uppercase tracking-widest block mb-2.5">
                Popular departments
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Women', href: '/products?category=Women', icon: '👗' },
                  { label: 'Men', href: '/products?category=Men', icon: '👔' },
                  { label: 'Kids', href: '/products?category=Kids', icon: '🧒' },
                  { label: 'Accessories', href: '/accessories', icon: '🕶️' },
                  { label: 'Watches', href: '/watches', icon: '⌚' },
                  { label: 'Footwear', href: '/footwear', icon: '👟' },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 bg-gray-50 dark:bg-white/5 hover:bg-brand-50 dark:hover:bg-brand-500/15 border-2 border-gray-100 dark:border-white/10 hover:border-brand-200 rounded-2xl p-3 transition-all text-xs font-bold text-slate-800 dark:text-gray-200"
                  >
                    <span className="text-base select-none">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Main Navigation Menu */}
            <div className="border-t border-slate-200 dark:border-white/10 pt-4">
              <span className="text-[10px] font-black text-slate-500 dark:text-gray-400 uppercase tracking-widest block mb-2.5">
                Explore &amp; Shop
              </span>
              <nav className="space-y-1">
                {[
                  { label: 'Home', href: '/', icon: Compass },
                  { label: 'Shop All Products', href: '/products', icon: ShoppingBag },
                  { label: 'All Categories', href: '/categories', icon: Grid },
                  { label: 'Curated Collections', href: '/products?category=Collections', icon: ShoppingBasket },
                ].map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-gray-200 hover:text-brand-600 dark:hover:text-brand-400 font-semibold text-xs transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 text-brand-600 dark:text-brand-500" />
                        <span>{link.label}</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-gray-600" />
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* User Account Access */}
            <div className="border-t border-slate-200 dark:border-white/10 pt-4">
              <span className="text-[10px] font-black text-slate-500 dark:text-gray-400 uppercase tracking-widest block mb-2.5">
                My Account
              </span>
              <nav className="space-y-1">
                <Link
                  href="/wishlist"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-gray-200 hover:text-brand-600 dark:hover:text-brand-400 font-semibold text-xs transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-rose-500" />
                    <span>My Wishlist</span>
                  </div>
                  {wishlistItemsCount > 0 ? (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                      {wishlistItemsCount}
                    </span>
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-gray-600" />
                  )}
                </Link>

                <Link
                  href="/cart"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-gray-200 hover:text-brand-600 dark:hover:text-brand-400 font-semibold text-xs transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <ShoppingBag className="w-4 h-4 text-brand-600 dark:text-brand-500" />
                    <span>Shopping Bag</span>
                  </div>
                  {cartItemsCount > 0 ? (
                    <span className="px-2 py-0.5 rounded-full bg-brand-600 dark:bg-brand-500 text-white text-[10px] font-bold">
                      {cartItemsCount}
                    </span>
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-gray-600" />
                  )}
                </Link>

                <Link
                  href="/orders"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-gray-200 hover:text-brand-600 dark:hover:text-brand-400 font-semibold text-xs transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Package className="w-4 h-4 text-amber-500" />
                    <span>Track Orders</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-gray-600" />
                </Link>

                <Link
                  href="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-gray-200 hover:text-brand-600 dark:hover:text-brand-400 font-semibold text-xs transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                    <span>Profile &amp; Addresses</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-gray-600" />
                </Link>
              </nav>
            </div>

            {/* Regional Preferences & Theme */}
            <div className="border-t border-slate-200 dark:border-white/10 pt-4">
              <span className="text-[10px] font-black text-slate-500 dark:text-gray-400 uppercase tracking-widest block mb-2.5">
                Preferences
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                <div className="bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 rounded-xl p-2.5 flex flex-col gap-1">
                  <span className="text-[10px] text-slate-500 dark:text-gray-400">Language</span>
                  <select 
                    value={language} 
                    onChange={(e) => setLanguage(e.target.value as any)}
                    className="bg-transparent border-none outline-none font-bold text-slate-800 dark:text-white cursor-pointer p-0 text-xs"
                  >
                    <option value="EN" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">English</option>
                    <option value="HI" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">हिन्दी</option>
                    <option value="AR" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">العربية</option>
                    <option value="MS" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">Bahasa Melayu</option>
                    <option value="NL" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">Nederlands</option>
                    <option value="FR" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">Français</option>
                  </select>
                </div>

                <div className="bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 rounded-xl p-2.5 flex flex-col gap-1">
                  <span className="text-[10px] text-slate-500 dark:text-gray-400">Currency</span>
                  <select 
                    value={currency} 
                    onChange={(e) => setCurrency(e.target.value as any)}
                    className="bg-transparent border-none outline-none font-bold text-slate-800 dark:text-white cursor-pointer p-0 text-xs"
                  >
                    <option value="INR" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">INR (₹)</option>
                    <option value="USD" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">USD ($)</option>
                    <option value="AED" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">AED (Dubai)</option>
                    <option value="BHD" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">BHD (Bahrain)</option>
                    <option value="MYR" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">MYR (Malaysia)</option>
                    <option value="GBP" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">GBP (£)</option>
                    <option value="EUR" className="bg-white dark:bg-gray-900 text-slate-900 dark:text-white">EUR (€)</option>
                  </select>
                </div>
              </div>

              {/* Mobile Theme Mode Switcher */}
              <div className="mt-2 bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 rounded-xl p-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                  {theme === 'dark' ? <Moon className="w-4 h-4 text-brand-500" /> : <Sun className="w-4 h-4 text-amber-500" />}
                  <span>Theme</span>
                </div>
                <div className="flex items-center bg-white dark:bg-gray-800 rounded-lg p-0.5 border border-slate-200 dark:border-gray-700 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md transition-colors cursor-pointer ${
                      theme === 'light'
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md transition-colors cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('system')}
                    className={`px-2.5 py-1 text-[10px] font-extrabold rounded-md transition-colors cursor-pointer ${
                      theme === 'system'
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    System
                  </button>
                </div>
              </div>
            </div>

            {/* Logout button */}
            {isAuthenticated && (
              <div className="border-t border-slate-200 dark:border-white/10 pt-4 pb-2">
                <button
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 rounded-xl font-bold text-xs text-rose-500 dark:text-rose-400 uppercase tracking-wider cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout Account</span>
                </button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Mobile Search Overlay */}
      <MobileSearchOverlay
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
      />

      {/* Location Selector Modal */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />

    </div>
  );
}
