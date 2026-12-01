/**
 * Shared theme config for shopping sections (departments, age groups, collections).
 * Each entry carries its route, an emoji mascot and a colour family
 * (Tailwind classes written out in full so they survive purging).
 */

export interface ThemeSwatch {
  /** soft background */
  bg: string;
  /** solid accent (blobs, dots) */
  solid: string;
  /** readable text colour on the soft background */
  text: string;
  /** ring / border colour */
  ring: string;
}

export const SWATCHES = {
  brand: { bg: 'bg-brand-50 dark:bg-brand-950/40', solid: 'bg-brand-400', text: 'text-brand-700 dark:text-brand-300', ring: 'ring-brand-200 dark:ring-brand-800' },
  sunshine: { bg: 'bg-sunshine-50 dark:bg-sunshine-600/15', solid: 'bg-sunshine-400', text: 'text-sunshine-600 dark:text-sunshine-300', ring: 'ring-sunshine-200 dark:ring-sunshine-600/40' },
  mint: { bg: 'bg-mint-50 dark:bg-mint-700/15', solid: 'bg-mint-400', text: 'text-mint-700 dark:text-mint-300', ring: 'ring-mint-200 dark:ring-mint-700/50' },
  sky: { bg: 'bg-sky-50 dark:bg-sky-600/15', solid: 'bg-sky-400', text: 'text-sky-600 dark:text-sky-300', ring: 'ring-sky-200 dark:ring-sky-600/40' },
  grape: { bg: 'bg-grape-50 dark:bg-grape-700/20', solid: 'bg-grape-400', text: 'text-grape-600 dark:text-grape-300', ring: 'ring-grape-200 dark:ring-grape-700/50' },
} satisfies Record<string, ThemeSwatch>;

export type SwatchName = keyof typeof SWATCHES;

export interface KidsSection {
  label: string;
  href: string;
  emoji: string;
  blurb: string;
  swatch: SwatchName;
}

export const AGE_GROUPS: KidsSection[] = [
  { label: 'Newborn', href: '/age/newborn', emoji: '👶', blurb: 'Gentle clothing for your little one', swatch: 'sky' },
  { label: '0–2 years', href: '/age/0-2-years', emoji: '🍼', blurb: 'Comfortable clothes for growing babies', swatch: 'mint' },
  { label: '2–5 years', href: '/age/2-5-years', emoji: '🧸', blurb: 'Fun and colorful clothes for toddlers', swatch: 'sunshine' },
  { label: '5–8 years', href: '/age/5-8-years', emoji: '🎨', blurb: 'Stylish clothes for active kids', swatch: 'brand' },
  { label: '8–12 years', href: '/age/8-12-years', emoji: '🚲', blurb: 'Trendy clothes for pre-teens', swatch: 'grape' },
  { label: 'Teens', href: '/age/teenagers', emoji: '🎧', blurb: 'Fashionable clothes for teenagers', swatch: 'sky' },
];

export const COLLECTIONS: KidsSection[] = [
  { label: 'Party wear', href: '/collections/party-wear', emoji: '🎉', blurb: 'Dress to impress for special occasions', swatch: 'grape' },
  { label: 'Casual wear', href: '/collections/casual-wear', emoji: '👕', blurb: 'Everyday comfort and style', swatch: 'sky' },
  { label: 'Summer', href: '/collections/summer-collection', emoji: '☀️', blurb: 'Beat the heat in style', swatch: 'sunshine' },
  { label: 'Winter', href: '/collections/winter-collection', emoji: '❄️', blurb: 'Stay cozy and warm', swatch: 'mint' },
  { label: 'Ethnic', href: '/collections/ethnic-collection', emoji: '🪔', blurb: 'Traditional charm with modern style', swatch: 'brand' },
  { label: 'School essentials', href: '/collections/school-essentials', emoji: '🎒', blurb: 'Ready for school in style', swatch: 'grape' },
];

export const DEPARTMENTS: KidsSection[] = [
  { label: 'Girls', href: '/girls', emoji: '👗', blurb: 'Stylish and comfy clothing for girls', swatch: 'brand' },
  { label: 'Boys', href: '/boys', emoji: '👕', blurb: 'Cool and comfortable clothing for boys', swatch: 'sky' },
  { label: 'Baby', href: '/baby', emoji: '🍼', blurb: 'Soft and gentle clothing for babies', swatch: 'mint' },
  { label: 'Toys', href: '/toys', emoji: '🧸', blurb: 'Fun and educational toys for kids', swatch: 'sunshine' },
  { label: 'Footwear', href: '/footwear', emoji: '👟', blurb: 'Comfortable shoes for every step', swatch: 'grape' },
  { label: 'Accessories', href: '/accessories', emoji: '👜', blurb: 'Complete the look with accessories', swatch: 'brand' },
  { label: 'Watches', href: '/watches', emoji: '⌚', blurb: 'Discover premium & luxury watches', swatch: 'sky' },
];

/** General storefront sections used as quick-switch chips on sale / new-arrivals pages. */
export const SHOP_SECTIONS: KidsSection[] = [
  { label: 'Women', href: '/products?category=Women', emoji: '👗', blurb: 'Women\'s fashion', swatch: 'brand' },
  { label: 'Men', href: '/products?category=Men', emoji: '👔', blurb: 'Men\'s fashion', swatch: 'sky' },
  { label: 'Kids', href: '/products?category=Kids', emoji: '🧒', blurb: 'Kids\' fashion', swatch: 'sunshine' },
  { label: 'Accessories', href: '/accessories', emoji: '👜', blurb: 'Accessories', swatch: 'grape' },
  { label: 'Footwear', href: '/footwear', emoji: '👟', blurb: 'Footwear', swatch: 'mint' },
  { label: 'Watches', href: '/watches', emoji: '⌚', blurb: 'Watches', swatch: 'sky' },
];
