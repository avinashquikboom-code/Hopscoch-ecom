import type { ReactNode } from 'react';
import Link from 'next/link';

interface AuthShellProps {
  /** Headline on the colourful side panel. */
  panelTitle: ReactNode;
  panelText: string;
  panelEmoji: string;
  /** Form heading. */
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Two-panel playful card used by login, register and password screens. */
export function AuthShell({ panelTitle, panelText, panelEmoji, title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 py-10 sm:py-14 font-sans">
      <div className="w-full max-w-4xl rounded-[2.5rem] overflow-hidden grid md:grid-cols-[0.9fr_1.1fr] bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 shadow-[var(--shadow-modal)]">
        {/* Playful panel */}
        <div className="relative overflow-hidden bg-brand-600 text-white p-8 sm:p-10 flex flex-col justify-between min-h-[200px] md:min-h-[560px]">
          <span className="absolute -right-14 -top-14 w-48 h-48 rounded-full bg-sunshine-400" aria-hidden="true" />
          <span className="absolute -left-10 -bottom-12 w-40 h-40 rounded-full bg-brand-400" aria-hidden="true" />
          <span className="absolute right-10 bottom-16 w-14 h-14 rounded-full bg-mint-400 hidden md:block" aria-hidden="true" />

          <Link href="/" className="relative flex items-center gap-2 w-fit">
            <span className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center -rotate-6">
              <img src="/logo.png" alt="FCI Seller" className="w-7 h-7 object-contain" />
            </span>
            <span className="font-heading text-xl font-semibold text-white">FCI Seller</span>
          </Link>

          <div className="relative mt-8 md:mt-0">
            <span className="block text-6xl md:text-7xl mb-4 select-none" aria-hidden="true">{panelEmoji}</span>
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-white leading-tight">{panelTitle}</h2>
            <p className="mt-3 text-white/85 max-w-xs">{panelText}</p>
          </div>
        </div>

        {/* Form */}
        <div className="p-7 sm:p-10 flex flex-col">
          <div className="mb-7">
            <h1 className="font-heading text-3xl font-semibold text-gray-900 dark:text-white">{title}</h1>
            {subtitle && <p className="mt-1.5 text-gray-600 dark:text-gray-300">{subtitle}</p>}
          </div>
          <div className="flex-1">{children}</div>
          {footer && <div className="mt-8 pt-6 border-t-2 border-dashed border-gray-100 dark:border-gray-700">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

/** Labelled input with a leading icon, styled for the auth screens. */
export function AuthField({
  id,
  label,
  icon,
  aside,
  ...inputProps
}: { id: string; label: string; icon?: ReactNode; aside?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label htmlFor={id} className="text-sm font-bold text-gray-700 dark:text-gray-200">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none [&_svg]:w-4 [&_svg]:h-4">{icon}</span>
        )}
        <input
          id={id}
          {...inputProps}
          className={`w-full h-12 rounded-2xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 ${icon ? 'pl-11' : 'pl-4'} pr-4 text-base sm:text-sm font-semibold text-gray-900 dark:text-white placeholder:text-gray-400 placeholder:font-normal outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15 transition-all ${inputProps.className ?? ''}`}
        />
      </div>
    </div>
  );
}
