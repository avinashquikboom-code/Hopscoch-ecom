import type { ReactNode } from 'react';
import { SWATCHES, type SwatchName } from '@/constants/kids';

interface PageHeroProps {
  title: string;
  kicker?: string;
  blurb?: ReactNode;
  emoji: string;
  swatch?: SwatchName;
  children?: ReactNode;
}

/** Colourful rounded hero band used at the top of content pages. */
export function PageHero({ title, kicker, blurb, emoji, swatch = 'sky', children }: PageHeroProps) {
  const sw = SWATCHES[swatch];
  return (
    <section className="container mx-auto px-4 sm:px-6 md:px-12 pt-5 sm:pt-8">
      <div className={`relative overflow-hidden rounded-[2.5rem] ${sw.bg} px-6 sm:px-12 py-9 sm:py-12`}>
        <span className={`absolute -right-12 -top-16 w-56 h-56 sm:w-72 sm:h-72 rounded-full ${sw.solid} opacity-70`} aria-hidden="true" />
        <span className="absolute right-6 sm:right-16 top-1/2 -translate-y-1/2 text-6xl sm:text-8xl rotate-6 select-none" aria-hidden="true">
          {emoji}
        </span>
        <div className="relative max-w-[68%] sm:max-w-xl">
          {kicker && <p className={`text-xs font-extrabold uppercase tracking-[0.14em] ${sw.text}`}>{kicker}</p>}
          <h1 className="mt-1 font-heading text-4xl sm:text-5xl font-semibold text-gray-900 dark:text-white leading-[1.05]">{title}</h1>
          {blurb && <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-300">{blurb}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
