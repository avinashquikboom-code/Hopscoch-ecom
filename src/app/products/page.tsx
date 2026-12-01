'use client';
import { useProducts, useCategories } from '@/hooks/use-products';
import { ProductFilters } from '@/types';


import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/button';
import {
  SlidersHorizontal, X, ChevronDown,
  Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  LayoutGrid, List, Star, Sparkles, Camera
} from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest' },
  { value: 'popular',   label: 'Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc',label: 'Price: High to Low' },
];

const PRICE_RANGES = [
  { label: 'Under ₹500',     min: 0,    max: 500  },
  { label: '₹500 – ₹1000',   min: 500,  max: 1000  },
  { label: '₹1000 – ₹2000',  min: 1000, max: 2000  },
  { label: 'Over ₹2000',     min: 2000, max: Infinity },
];

const RATING_OPTIONS = [
  { value: 4, label: '4★ & above'  },
  { value: 3, label: '3★ & above'  },
];

const SIZES = [
  'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', '5XL',
  'Free Size', 'One Size',
  '28', '30', '32', '34', '36', '38', '40',
  '5', '6', '7', '8', '9', '10', '11', '12',
];
const COLORS = ['Teal', 'Slate', 'Blue', 'Red', 'Green', 'White'];
const MATERIALS = ['Cotton', 'Linen', 'Silk', 'Wool', 'Leather'];
const FABRICS = ['Pashmina', 'Velvet', 'Crepe', 'Georgette', 'Denim'];
const FITS = ['Regular', 'Slim', 'Oversized', 'Tailored'];
const OCCASIONS = ['Wedding', 'Casual', 'Formal', 'Party'];
const DISCOUNTS = [
  { label: '10% and above', value: 10 },
  { label: '20% and above', value: 20 },
  { label: '30% and above', value: 30 },
  { label: '40% and above', value: 40 },
];

// === CATEGORY HERO BANNERS CONFIG =========================================
const CATEGORY_BANNERS: Record<string, { title: string; subtitle: string; bg: string; badge: string; emoji: string }> = {
  Women: { title: "Women's couture & ethnic", subtitle: 'Sarees, lehengas, kurtis and western wear', bg: 'bg-brand-100 dark:bg-brand-950/40', badge: "Women's special", emoji: '👗' },
  Men: { title: "Men's modern & ethnic wardrobe", subtitle: 'Suits, sherwanis, casual shirts and jeans', bg: 'bg-sky-100 dark:bg-sky-600/15', badge: "Men's edition", emoji: '👔' },
  Kids: { title: "Kids' fashion & celebration wear", subtitle: 'Vibrant, comfortable outfits for all age groups', bg: 'bg-sunshine-100 dark:bg-sunshine-600/15', badge: "Kids' zone", emoji: '🧒' },
  Accessories: { title: 'Handbags, jewellery & accessories', subtitle: 'Complete your look with handcrafted pieces', bg: 'bg-grape-100 dark:bg-grape-700/20', badge: 'Crafted accessories', emoji: '👜' },
  Footwear: { title: 'Footwear collection', subtitle: 'Juttis, heels, formal shoes and sneakers', bg: 'bg-mint-100 dark:bg-mint-700/15', badge: 'Footwear spotlight', emoji: '👟' },
  Collections: { title: 'GenZ & runway drops', subtitle: 'Fresh street style and runway drops updated weekly', bg: 'bg-grape-100 dark:bg-grape-700/20', badge: 'New drops', emoji: '✨' },
};

const ITEMS_PER_PAGE = 12;

/* ─── Filter Checkbox (Flipkart Style) ────────────────────────────────── */
function FilterCheck({
  id, checked, onChange, label,
}: { id: string; checked: boolean; onChange: () => void; label: string }) {
  return (
    <label
      htmlFor={id}
      className="flex items-center gap-2.5 cursor-pointer py-1.5 px-2 -mx-2 rounded-xl hover:bg-brand-50 dark:hover:bg-gray-800 transition-colors select-none"
    >
      <input
        id={id}
        type="checkbox"
        className="h-4 w-4 rounded-md border-2 border-gray-300 accent-brand-600 cursor-pointer"
        checked={checked}
        onChange={onChange}
      />
      <span className={`text-sm leading-none ${checked ? 'font-extrabold text-gray-900 dark:text-white' : 'font-semibold text-gray-700 dark:text-gray-300'}`}>{label}</span>
    </label>
  );
}

/* ─── Collapsible Filter Section ────────────────────────────────────────── */
function FilterSection({ title, children, defaultOpen = false }: {
  title: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b-2 border-dashed border-gray-100 dark:border-gray-800 py-3 last:border-none">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center justify-between w-full py-1 font-heading text-base font-semibold text-gray-900 dark:text-white hover:text-brand-700 cursor-pointer"
      >
        <span>{title}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pt-2 space-y-1">{children}</div>}
    </div>
  );
}

/* ─── Pagination Control (Flipkart Style) ────────────────────────────── */
function Pagination({
  currentPage, totalPages, onPageChange,
}: { currentPage: number; totalPages: number; onPageChange: (p: number) => void }) {
  const getPageNumbers = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-2 mt-10 flex-wrap">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
        className="h-10 px-4 bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 text-sm font-extrabold text-gray-800 dark:text-gray-100 rounded-full disabled:opacity-40 disabled:cursor-not-allowed hover:border-brand-200 flex items-center gap-1 cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" /> Previous
      </button>

      <div className="flex items-center gap-1">
        {getPageNumbers().map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p as number)}
              aria-current={currentPage === p ? 'page' : undefined}
              className={`w-10 h-10 rounded-full text-sm font-extrabold transition-all cursor-pointer
                ${currentPage === p
                  ? 'bg-brand-600 text-white shadow-[0_3px_0_0_var(--color-brand-800)]'
                  : 'bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-brand-200'
                }`}
            >
              {p}
            </button>
          )
        )}
      </div>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
        className="h-10 px-4 bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 text-sm font-extrabold text-gray-800 dark:text-gray-100 rounded-full disabled:opacity-40 disabled:cursor-not-allowed hover:border-brand-200 flex items-center gap-1 cursor-pointer"
      >
        Next <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
}

/* ─── Active Filter Chip ─────────────────────────────────────────────────── */
function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 h-8 pl-3.5 pr-1.5 bg-brand-50 dark:bg-brand-950/40 text-brand-800 dark:text-brand-200 rounded-full text-xs font-extrabold animate-fade-in">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove ${label}`} className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-brand-200 dark:hover:bg-brand-800 transition-colors cursor-pointer">
        <X className="w-3 h-3" />
      </button>
    </span>
  );
}

/* ─── Main Products Content ─────────────────────────────────────────────── */
function ProductsContent() {
  const { data: categoriesData } = useCategories();
  const mockCategories = categoriesData || [];

  const searchParams = useSearchParams();
  const router = useRouter();

  // Basic Filter states
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<number[]>([]);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);

  // New specific filter states (FCISeller enhancements)
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedFits, setSelectedFits] = useState<string[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedDiscount, setSelectedDiscount] = useState<number | null>(null);

  // UI state
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch catalog with active category & sort filters
  const activeFilters: ProductFilters = {
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    sortBy: sortBy as ProductFilters['sortBy'],
  };
  const { data: productsData } = useProducts(activeFilters, 1, 500);
  const mockProducts = productsData?.data || [];

  // Visual search state
  const [visualSearchResults, setVisualSearchResults] = useState<{
    exactMatches: any[];
    similarMatches: any[];
    extractedAttributes: any;
    wasFallback: boolean;
  } | null>(null);

  // Read from URL params and visual search results on mount
  useEffect(() => {
    const category = searchParams.get('category');
    if (category) setSelectedCategory(category);
    const search = searchParams.get('search') || searchParams.get('q');
    if (search) setSearchQuery(search.toLowerCase());
    // Check if this is a visual search landing
    const isVisual = searchParams.get('visualSearch') === '1';
    if (isVisual) {
      try {
        const stored = sessionStorage.getItem('visual_search_results');
        if (stored) {
          const parsed = JSON.parse(stored);
          setVisualSearchResults(parsed);
        }
      } catch { /* ignore */ }
    } else {
      // Clear any stale visual results
      setVisualSearchResults(null);
    }
  }, [searchParams]);

  // Reset to page 1 whenever filters change
  const resetPage = useCallback(() => setCurrentPage(1), []);

  const brandsList = Array.from(new Set(mockProducts.map(p => p.brand).filter(Boolean))) as string[];

  // ── Filter & Sort ────────────────────────────────────────────────────────
  let filtered = [...mockProducts];

  if (selectedCategory !== 'all' && selectedCategory.toLowerCase() !== 'collections' && selectedCategory.toLowerCase() !== 'all-products' && selectedCategory.toLowerCase() !== 'all products') {
    const targetLower = selectedCategory.toLowerCase().trim();
    // Normalize target category name (e.g. "MEN'S EDITION" -> "men", "WOMEN'S SPECIAL" -> "women", etc.)
    const cleanTarget = targetLower
      .replace(/['’]s\b/g, '')
      .replace(/special|edition|zone|spotlight|collection|crafted/g, '')
      .trim();

    // Map Men/Women/Kids category queries
    const isMenTarget = cleanTarget === 'men' || cleanTarget === 'boy' || cleanTarget === 'boys' || cleanTarget === 'male';
    const isWomenTarget = cleanTarget === 'women' || cleanTarget === 'girl' || cleanTarget === 'girls' || cleanTarget === 'female';
    const isKidsTarget = cleanTarget === 'kids' || cleanTarget === 'kid' || cleanTarget === 'children' || cleanTarget === 'baby';

    filtered = filtered.filter(p => {
      const getCatStr = (cat: any) => typeof cat === 'string' ? cat : (cat?.name || cat?.title || cat?.slug || '');
      const pCatLower = getCatStr(p.category).toLowerCase().trim();
      const pSubCatLower = getCatStr((p as any).subcategory).toLowerCase().trim();
      const pParentCatLower = getCatStr((p as any).parentCategory).toLowerCase().trim();
      const pCatIdStr = String((p as any).categoryId || (typeof p.category === 'object' ? (p.category as any)?.id : '')).toLowerCase().trim();
      const pParentCatIdStr = String((p as any).parentCategoryId || '').toLowerCase().trim();
      const pGenderUpper = String((p as any).gender || '').toUpperCase().trim();
      const pAgeGroupUpper = String((p as any).ageGroup || '').toUpperCase().trim();

      // Gender alias matching (strictly for Men & Women categories)
      if (isMenTarget) {
        return pGenderUpper === 'MALE' || pGenderUpper === 'UNISEX' || (pCatLower.length > 0 && (pCatLower.includes('boy') || pCatLower.includes('men'))) || (pSubCatLower.length > 0 && (pSubCatLower.includes('boy') || pSubCatLower.includes('men')));
      }
      if (isWomenTarget) {
        return pGenderUpper === 'FEMALE' || pGenderUpper === 'UNISEX' || (pCatLower.length > 0 && (pCatLower.includes('girl') || pCatLower.includes('women'))) || (pSubCatLower.length > 0 && (pSubCatLower.includes('girl') || pSubCatLower.includes('women')));
      }
      if (isKidsTarget) {
        return pAgeGroupUpper === 'KID' || pAgeGroupUpper === 'INFANT' || (pCatLower.length > 0 && pCatLower.includes('kid')) || (pSubCatLower.length > 0 && pSubCatLower.includes('kid'));
      }

      // 1. Direct or partial match on category name, subcategory name, parent category name, or IDs
      if (
        (pCatLower.length > 0 && pCatLower === targetLower) ||
        (pSubCatLower.length > 0 && pSubCatLower === targetLower) ||
        (pParentCatLower.length > 0 && pParentCatLower === targetLower) ||
        (pCatIdStr.length > 0 && pCatIdStr === targetLower) ||
        (pParentCatIdStr.length > 0 && pParentCatIdStr === targetLower)
      ) {
        return true;
      }

      if (cleanTarget.length > 2) {
        if (pCatLower.length > 2 && (pCatLower.includes(cleanTarget) || cleanTarget.includes(pCatLower))) return true;
        if (pSubCatLower.length > 2 && (pSubCatLower.includes(cleanTarget) || cleanTarget.includes(pSubCatLower))) return true;
        if (pParentCatLower.length > 2 && (pParentCatLower.includes(cleanTarget) || cleanTarget.includes(pParentCatLower))) return true;
      }

      // 2. Check if selectedCategory matches a category in mockCategories
      const parentCat = mockCategories.find((c: any) => {
        const cName = (c.name || '').toLowerCase().trim();
        const cSlug = (c.slug || '').toLowerCase().trim();
        const cId = String(c.id || '').toLowerCase().trim();
        return cName === targetLower || cSlug === targetLower || cId === targetLower || (cleanTarget.length > 2 && cName.includes(cleanTarget));
      });

      if (parentCat) {
        const parentName = parentCat.name.toLowerCase().trim();
        const parentIdStr = String(parentCat.id).toLowerCase().trim();
        if (
          (pCatLower.length > 0 && pCatLower === parentName) ||
          (pSubCatLower.length > 0 && pSubCatLower === parentName) ||
          (pParentCatLower.length > 0 && pParentCatLower === parentName) ||
          (pCatIdStr.length > 0 && pCatIdStr === parentIdStr) ||
          (pParentCatIdStr.length > 0 && pParentCatIdStr === parentIdStr)
        ) {
          return true;
        }

        // Gather all subcategories from flat list (by parentId), subcategories array, and children array
        const childCatsFromFlat = mockCategories.filter((c: any) =>
          String(c.parentId) === parentIdStr || String(c.parent?.id) === parentIdStr
        );
        const childCatsFromSub = Array.isArray((parentCat as any).subcategories) ? (parentCat as any).subcategories : [];
        const childCatsFromChild = Array.isArray((parentCat as any).children) ? (parentCat as any).children : [];
        const allChildCategories = [...childCatsFromFlat, ...childCatsFromSub, ...childCatsFromChild];

        if (allChildCategories.length > 0) {
          const isChildMatch = allChildCategories.some((child: any) => {
            const childName = (child.name || '').toLowerCase().trim();
            const childIdStr = String(child.id || '').toLowerCase().trim();
            return (childName.length > 0 && (pCatLower === childName || pSubCatLower === childName)) ||
                   (childIdStr.length > 0 && pCatIdStr === childIdStr);
          });
          if (isChildMatch) return true;
        }
      }

      return false;
    });
  }
  if (searchQuery) {
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(searchQuery) ||
      p.description.toLowerCase().includes(searchQuery) ||
      p.tags.some(t => t.toLowerCase().includes(searchQuery))
    );
  }
  if (selectedPriceRanges.length > 0) {
    filtered = filtered.filter(p =>
      selectedPriceRanges.some(idx => {
        const r = PRICE_RANGES[idx];
        return p.price >= r.min && p.price <= r.max;
      })
    );
  }
  if (selectedRating !== null) {
    filtered = filtered.filter(p => p.rating >= selectedRating);
  }
  if (selectedBrands.length > 0) {
    filtered = filtered.filter(p => p.brand && selectedBrands.includes(p.brand));
  }
  if (inStockOnly) {
    filtered = filtered.filter(p => p.stock > 0);
  }

  // Filter by size, color, material, fabric, fit, occasion, and discount
  if (selectedSizes.length > 0) {
    filtered = filtered.filter(p => 
      selectedSizes.some(s => p.sizes?.some(sz => sz.toLowerCase() === s.toLowerCase())) ||
      selectedSizes.some(s => p.variants?.some(v => v.size?.toLowerCase() === s.toLowerCase())) ||
      selectedSizes.some(s => p.tags.some(t => t.toLowerCase() === s.toLowerCase())) || 
      selectedSizes.some(s => p.name.toLowerCase().includes(s.toLowerCase()))
    );
  }
  if (selectedColors.length > 0) {
    filtered = filtered.filter(p => 
      selectedColors.some(c => p.colors?.some(col => col.toLowerCase() === c.toLowerCase())) ||
      selectedColors.some(c => p.variants?.some(v => v.color?.toLowerCase() === c.toLowerCase())) ||
      selectedColors.some(c => p.tags.some(t => t.toLowerCase() === c.toLowerCase())) ||
      selectedColors.some(c => p.name.toLowerCase().includes(c.toLowerCase()))
    );
  }
  if (selectedMaterials.length > 0) {
    filtered = filtered.filter(p => 
      selectedMaterials.some(m => p.description.toLowerCase().includes(m.toLowerCase()))
    );
  }
  if (selectedFabrics.length > 0) {
    filtered = filtered.filter(p => 
      selectedFabrics.some(f => p.description.toLowerCase().includes(f.toLowerCase()))
    );
  }
  if (selectedFits.length > 0) {
    filtered = filtered.filter(p => 
      selectedFits.some(f => p.description.toLowerCase().includes(f.toLowerCase()) || p.name.toLowerCase().includes(f.toLowerCase()))
    );
  }
  if (selectedOccasions.length > 0) {
    filtered = filtered.filter(p => 
      selectedOccasions.some(o => p.tags.some(t => t.toLowerCase() === o.toLowerCase()) || p.description.toLowerCase().includes(o.toLowerCase()))
    );
  }
  if (selectedDiscount !== null) {
    filtered = filtered.filter(p => {
      const disc = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
      return disc >= selectedDiscount;
    });
  }

  // Sort
  switch (sortBy) {
    case 'price_asc':  filtered.sort((a, b) => a.price - b.price); break;
    case 'price_desc': filtered.sort((a, b) => b.price - a.price); break;
    case 'popular':    filtered.sort((a, b) => b.reviewCount - a.reviewCount); break;
    case 'newest':
    default:           filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // ── Pagination ───────────────────────────────────────────────────────────
  const totalProducts = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIdx = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginated = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const handlePageChange = (p: number) => {
    setCurrentPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Clear filters ────────────────────────────────────────────────────────
  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedPriceRanges([]);
    setSelectedRating(null);
    setSelectedBrands([]);
    setInStockOnly(false);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedMaterials([]);
    setSelectedFabrics([]);
    setSelectedFits([]);
    setSelectedOccasions([]);
    setSelectedDiscount(null);
    resetPage();
  };

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    selectedPriceRanges.length +
    (selectedRating ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    selectedBrands.length +
    selectedSizes.length +
    selectedColors.length +
    selectedMaterials.length +
    selectedFabrics.length +
    selectedFits.length +
    selectedOccasions.length +
    (selectedDiscount ? 1 : 0);

  // ── Sidebar Filters Panel (Flipkart Inspired) ──────────────────────────────
  const FiltersPanel = () => (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between pb-1">
        <span className="font-heading text-xl font-semibold text-gray-900 dark:text-white">Filters</span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-sm text-brand-700 dark:text-brand-300 hover:underline font-extrabold transition-colors cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category */}
      <FilterSection title="Categories" defaultOpen={true}>
        <FilterCheck
          id="cat-all"
          checked={selectedCategory === 'all'}
          onChange={() => { setSelectedCategory('all'); resetPage(); }}
          label="Everything"
        />
        {mockCategories.map(cat => (
          <FilterCheck
            key={cat.id}
            id={`cat-${cat.id}`}
            checked={selectedCategory === cat.name}
            onChange={() => { setSelectedCategory(cat.name); resetPage(); }}
            label={cat.name}
          />
        ))}
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price" defaultOpen={true}>
        {PRICE_RANGES.map((range, idx) => (
          <FilterCheck
            key={idx}
            id={`price-${idx}`}
            checked={selectedPriceRanges.includes(idx)}
            onChange={() => {
              setSelectedPriceRanges(prev =>
                prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
              );
              resetPage();
            }}
            label={range.label}
          />
        ))}
      </FilterSection>

      {/* Brand */}
      <FilterSection title="Brand" defaultOpen={true}>
        {brandsList.map(brand => (
          <FilterCheck
            key={brand}
            id={`brand-${brand}`}
            checked={selectedBrands.includes(brand)}
            onChange={() => {
              setSelectedBrands(prev =>
                prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
              );
              resetPage();
            }}
            label={brand}
          />
        ))}
      </FilterSection>

      {/* Sizes */}
      <FilterSection title="Sizes">
        {SIZES.map(sz => (
          <FilterCheck
            key={sz}
            id={`size-${sz}`}
            checked={selectedSizes.includes(sz)}
            onChange={() => {
              setSelectedSizes(prev =>
                prev.includes(sz) ? prev.filter(s => s !== sz) : [...prev, sz]
              );
              resetPage();
            }}
            label={sz}
          />
        ))}
      </FilterSection>

      {/* Colors */}
      <FilterSection title="Colors">
        {COLORS.map(col => (
          <FilterCheck
            key={col}
            id={`color-${col}`}
            checked={selectedColors.includes(col)}
            onChange={() => {
              setSelectedColors(prev =>
                prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
              );
              resetPage();
            }}
            label={col}
          />
        ))}
      </FilterSection>

      {/* Materials */}
      <FilterSection title="Materials">
        {MATERIALS.map(mat => (
          <FilterCheck
            key={mat}
            id={`mat-${mat}`}
            checked={selectedMaterials.includes(mat)}
            onChange={() => {
              setSelectedMaterials(prev =>
                prev.includes(mat) ? prev.filter(m => m !== mat) : [...prev, mat]
              );
              resetPage();
            }}
            label={mat}
          />
        ))}
      </FilterSection>

      {/* Fabric */}
      <FilterSection title="Fabric">
        {FABRICS.map(fab => (
          <FilterCheck
            key={fab}
            id={`fab-${fab}`}
            checked={selectedFabrics.includes(fab)}
            onChange={() => {
              setSelectedFabrics(prev =>
                prev.includes(fab) ? prev.filter(f => f !== fab) : [...prev, fab]
              );
              resetPage();
            }}
            label={fab}
          />
        ))}
      </FilterSection>

      {/* Fit */}
      <FilterSection title="Fit">
        {FITS.map(fit => (
          <FilterCheck
            key={fit}
            id={`fit-${fit}`}
            checked={selectedFits.includes(fit)}
            onChange={() => {
              setSelectedFits(prev =>
                prev.includes(fit) ? prev.filter(f => f !== fit) : [...prev, fit]
              );
              resetPage();
            }}
            label={fit}
          />
        ))}
      </FilterSection>

      {/* Occasion */}
      <FilterSection title="Occasion">
        {OCCASIONS.map(occ => (
          <FilterCheck
            key={occ}
            id={`occ-${occ}`}
            checked={selectedOccasions.includes(occ)}
            onChange={() => {
              setSelectedOccasions(prev =>
                prev.includes(occ) ? prev.filter(o => o !== occ) : [...prev, occ]
              );
              resetPage();
            }}
            label={occ}
          />
        ))}
      </FilterSection>

      {/* Discount */}
      <FilterSection title="Discounts">
        {DISCOUNTS.map(disc => (
          <FilterCheck
            key={disc.value}
            id={`disc-${disc.value}`}
            checked={selectedDiscount === disc.value}
            onChange={() => {
              setSelectedDiscount(selectedDiscount === disc.value ? null : disc.value);
              resetPage();
            }}
            label={disc.label}
          />
        ))}
      </FilterSection>

      {/* Customer Rating */}
      <FilterSection title="Customer Ratings">
        {RATING_OPTIONS.map(opt => (
          <FilterCheck
            key={opt.value}
            id={`rating-${opt.value}`}
            checked={selectedRating === opt.value}
            onChange={() => { setSelectedRating(selectedRating === opt.value ? null : opt.value); resetPage(); }}
            label={opt.label}
          />
        ))}
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability">
        <FilterCheck
          id="in-stock"
          checked={inStockOnly}
          onChange={() => { setInStockOnly(!inStockOnly); resetPage(); }}
          label="Exclude Out of Stock"
        />
      </FilterSection>
    </div>
  );

  return (
    <div className="min-h-screen pb-16 font-sans">

      {/* Title / category banner */}
      <div className="container mx-auto px-4 sm:px-6 md:px-12 pt-5 sm:pt-8 mb-6">
        {(() => {
          const cb = CATEGORY_BANNERS[selectedCategory];
          const heading = searchQuery
            ? `Results for “${searchQuery}”`
            : cb
              ? cb.title
              : selectedCategory === 'all'
                ? 'Shop everything'
                : selectedCategory;
          return (
            <div className={`relative overflow-hidden rounded-[2.5rem] ${cb ? cb.bg : 'bg-grape-100 dark:bg-grape-700/20'} px-6 sm:px-12 py-8 sm:py-10`}>
              <span className="absolute -right-12 -top-16 w-56 h-56 rounded-full bg-white/50 dark:bg-white/5" aria-hidden="true" />
              <span className="absolute right-6 sm:right-14 top-1/2 -translate-y-1/2 text-6xl sm:text-7xl rotate-6 select-none" aria-hidden="true">
                {cb ? cb.emoji : searchQuery ? '🔎' : '🛍️'}
              </span>
              <div className="relative max-w-[70%]">
                {cb && <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-gray-600 dark:text-gray-300">{cb.badge}</p>}
                <h1 className="mt-1 font-heading text-3xl sm:text-5xl font-semibold text-gray-900 dark:text-white leading-tight break-words">{heading}</h1>
                <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  {cb ? `${cb.subtitle} · ` : ''}
                  {totalProducts === 0 ? 'No items' : `Showing ${startIdx + 1}–${Math.min(startIdx + ITEMS_PER_PAGE, totalProducts)} of ${totalProducts} items`}
                </p>
              </div>
            </div>
          );
        })()}
      </div>

      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="flex gap-6 items-start">

          {/* Desktop filters */}
          <aside aria-label="Filters" className="hidden lg:block w-64 xl:w-72 bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 p-5 shrink-0 rounded-[2rem] sticky top-[120px] max-h-[calc(100vh-140px)] overflow-y-auto scrollbar-hide">
            <FiltersPanel />
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">

            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 py-1" role="group" aria-label="Sort by">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => { setSortBy(opt.value); resetPage(); }}
                    aria-pressed={sortBy === opt.value}
                    className={`shrink-0 h-10 px-4 rounded-full text-sm font-extrabold transition-colors cursor-pointer ${
                      sortBy === opt.value
                        ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-2 border-gray-100 dark:border-gray-700 hover:border-brand-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden flex items-center gap-2 h-10 px-4 rounded-full bg-brand-600 text-white text-sm font-extrabold cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                  {activeFilterCount > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-sunshine-400 text-gray-900 text-[11px] flex items-center justify-center">{activeFilterCount}</span>
                  )}
                </button>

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

            {/* Active Filters Chips */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {selectedCategory !== 'all' && (
                  <FilterChip
                    label={selectedCategory}
                    onRemove={() => { setSelectedCategory('all'); resetPage(); }}
                  />
                )}
                {selectedPriceRanges.map(idx => (
                  <FilterChip
                    key={idx}
                    label={PRICE_RANGES[idx].label}
                    onRemove={() => { setSelectedPriceRanges(prev => prev.filter(i => i !== idx)); resetPage(); }}
                  />
                ))}
                {selectedBrands.map(brand => (
                  <FilterChip
                    key={brand}
                    label={brand}
                    onRemove={() => { setSelectedBrands(prev => prev.filter(b => b !== brand)); resetPage(); }}
                  />
                ))}
                {selectedRating && (
                  <FilterChip
                    label={`${selectedRating}★ & above`}
                    onRemove={() => { setSelectedRating(null); resetPage(); }}
                  />
                )}
                {inStockOnly && (
                  <FilterChip label="In Stock Only" onRemove={() => { setInStockOnly(false); resetPage(); }} />
                )}
                {selectedSizes.map(sz => (
                  <FilterChip key={sz} label={`Size: ${sz}`} onRemove={() => { setSelectedSizes(prev => prev.filter(s => s !== sz)); resetPage(); }} />
                ))}
                {selectedColors.map(col => (
                  <FilterChip key={col} label={`Color: ${col}`} onRemove={() => { setSelectedColors(prev => prev.filter(c => c !== col)); resetPage(); }} />
                ))}
                {selectedMaterials.map(mat => (
                  <FilterChip key={mat} label={`Material: ${mat}`} onRemove={() => { setSelectedMaterials(prev => prev.filter(m => m !== mat)); resetPage(); }} />
                ))}
                {selectedFabrics.map(fab => (
                  <FilterChip key={fab} label={`Fabric: ${fab}`} onRemove={() => { setSelectedFabrics(prev => prev.filter(f => f !== fab)); resetPage(); }} />
                ))}
                {selectedFits.map(fit => (
                  <FilterChip key={fit} label={`Fit: ${fit}`} onRemove={() => { setSelectedFits(prev => prev.filter(f => f !== fit)); resetPage(); }} />
                ))}
                {selectedOccasions.map(occ => (
                  <FilterChip key={occ} label={`Occasion: ${occ}`} onRemove={() => { setSelectedOccasions(prev => prev.filter(o => o !== occ)); resetPage(); }} />
                ))}
                {selectedDiscount && (
                  <FilterChip label={`Discount: ${selectedDiscount}% & above`} onRemove={() => { setSelectedDiscount(null); resetPage(); }} />
                )}
              </div>
            )}

            {/* ══ VISUAL SEARCH RESULTS BANNER ══════════════════════════════ */}
            {visualSearchResults && typeof visualSearchResults === 'object' && (
              <div className="mb-6 rounded-[2rem] bg-grape-50 dark:bg-grape-700/20 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4.5 h-4.5 text-brand-600" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-brand-900 dark:text-brand-200">
                        AI Visual Search Results
                      </p>
                      <p className="text-xs text-brand-700 dark:text-brand-400 mt-0.5">
                        {(Array.isArray(visualSearchResults.exactMatches) ? visualSearchResults.exactMatches.length : 0) +
                         (Array.isArray(visualSearchResults.similarMatches) ? visualSearchResults.similarMatches.length : 0)} styles matched
                        {visualSearchResults.wasFallback ? ' (similar items)' : ''} by Gemini Vision
                      </p>
                      {/* Attribute pills */}
                      {visualSearchResults.extractedAttributes && typeof visualSearchResults.extractedAttributes === 'object' && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {Object.entries(visualSearchResults.extractedAttributes)
                            .filter(([k, v]) => v && k !== 'confidence')
                            .map(([key, val]) => (
                              <span key={key} className="px-2 py-0.5 rounded-full bg-brand-100 dark:bg-brand-800/40 text-[10px] font-bold text-brand-800 dark:text-brand-300 capitalize">
                                {key}: {String(val)}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      sessionStorage.removeItem('visual_search_results');
                      setVisualSearchResults(null);
                      router.push('/products');
                    }}
                    className="shrink-0 p-1.5 rounded-lg hover:bg-brand-100 dark:hover:bg-brand-900/40 text-brand-600 transition-colors cursor-pointer border-none bg-transparent"
                    title="Clear visual search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Visual search product sections */}
                {(Array.isArray(visualSearchResults.exactMatches) && visualSearchResults.exactMatches.length > 0) ||
                 (Array.isArray(visualSearchResults.similarMatches) && visualSearchResults.similarMatches.length > 0) ? (
                  <div className="mt-4 space-y-5">
                    {Array.isArray(visualSearchResults.exactMatches) && visualSearchResults.exactMatches.length > 0 && (
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-400 mb-2.5">
                          Exact Matches ({visualSearchResults.exactMatches.length})
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
                          {visualSearchResults.exactMatches.slice(0, 10).map((product: any) => (
                            <ProductCard key={product.id || product.name} product={product} viewMode="grid" />
                          ))}
                        </div>
                      </div>
                    )}
                    {Array.isArray(visualSearchResults.similarMatches) && visualSearchResults.similarMatches.length > 0 && (
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-500 mb-2.5">
                          Similar Styles ({visualSearchResults.similarMatches.length})
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
                          {visualSearchResults.similarMatches.slice(0, 10).map((product: any) => (
                            <ProductCard key={product.id || product.name} product={product} viewMode="grid" />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 py-6 text-center">
                    <Camera className="w-8 h-8 text-brand-300 mx-auto mb-2" />
                    <p className="text-sm text-brand-700 dark:text-brand-400 font-semibold">No matching products found</p>
                    <p className="text-xs text-brand-600/70 dark:text-brand-500 mt-0.5">Browse all catalog products below or try uploading a clearer item image</p>
                  </div>
                )}
              </div>
            )}

            {/* Products Listing Grid */}
            {paginated.length === 0 ? (
              <div className="text-center py-16 px-6 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-gray-700">
                <p className="text-5xl" aria-hidden="true">🙈</p>
                <p className="mt-3 font-heading text-xl font-semibold text-gray-900 dark:text-white">Nothing matches those filters</p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">Try removing a filter or two.</p>
                <Button onClick={clearAllFilters} className="mt-5">Reset filters</Button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5'
                    : 'flex flex-col gap-4'
                }
              >
                {paginated.map((product) => (
                  <ProductCard key={product.id} product={product} viewMode={viewMode} />
                ))}
              </div>
            )}

            {/* Pagination Control */}
            <Pagination
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />

          </div>
        </div>
      </div>

      {/* Mobile Drawer Filters */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 bg-gray-900/50 z-[60] lg:hidden flex justify-end" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="w-[320px] max-w-[88vw] bg-white dark:bg-gray-900 h-full flex flex-col rounded-l-[2rem] animate-in slide-in-from-right duration-250">
            <div className="p-5 flex items-center justify-between">
              <span className="font-heading text-xl font-semibold text-gray-900 dark:text-white">Filters {activeFilterCount > 0 && `(${activeFilterCount})`}</span>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters" className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-4 scrollbar-hide">
              <FiltersPanel />
            </div>
            <div className="p-4 border-t-2 border-gray-100 dark:border-gray-800 flex gap-3">
              <Button variant="outline" onClick={clearAllFilters} className="flex-1">
                Clear all
              </Button>
              <Button onClick={() => setMobileFiltersOpen(false)} className="flex-1">
                Show {totalProducts} items
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
          <p className="text-sm text-gray-500 font-bold">Loading products…</p>
        </div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  );
}
