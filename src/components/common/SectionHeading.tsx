import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  title: string;
  kicker?: string;
  emoji?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}

/** Playful section title with an optional "see all" link. */
export function SectionHeading({ title, kicker, emoji, href, linkLabel = 'See all', className = '' }: SectionHeadingProps) {
  return (
    <div className={`flex items-end justify-between gap-4 mb-5 sm:mb-6 ${className}`}>
      <div>
        {kicker && (
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400 mb-1">{kicker}</p>
        )}
        <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          {emoji && <span aria-hidden="true">{emoji}</span>}
          {title}
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className="shrink-0 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-700 dark:text-brand-300 hover:gap-2.5 transition-all"
        >
          {linkLabel}
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
