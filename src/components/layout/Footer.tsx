'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, Phone, MapPin, ChevronDown, ShieldCheck, Truck, RotateCcw, Award } from 'lucide-react';

const SOCIALS = [
                  { 
                    name: 'Instagram', 
                    href: 'https://instagram.com', 
                    icon: (
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                    ) 
                  },
                  { 
                    name: 'Facebook', 
                    href: 'https://facebook.com', 
                    icon: (
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                    ) 
                  },
                  { 
                    name: 'X (Twitter)', 
                    href: 'https://x.com', 
                    icon: (
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    ) 
                  },
                  { 
                    name: 'LinkedIn', 
                    href: 'https://linkedin.com', 
                    icon: (
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                      </svg>
                    ) 
                  },
                  { 
                    name: 'YouTube', 
                    href: 'https://youtube.com', 
                    icon: (
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                      </svg>
                    ) 
                  },];

const PILLARS = [
  { icon: Truck, title: 'Speedy delivery', text: 'Real-time tracking on every order', tint: 'bg-sky-100 text-sky-600' },
  { icon: RotateCcw, title: 'Easy 7-day returns', text: 'Hassle-free exchanges', tint: 'bg-mint-100 text-mint-700' },
  { icon: ShieldCheck, title: 'Secure checkout', text: 'Encrypted payments', tint: 'bg-grape-100 text-grape-600' },
  { icon: Award, title: '100% genuine', text: 'Authentic products, always', tint: 'bg-sunshine-100 text-sunshine-600' },
];

const COLUMNS = [
  {
    key: 'shop',
    title: 'Shop',
    links: [
      { label: "Women's fashion", href: '/products?category=Women' },
      { label: "Men's apparel", href: '/products?category=Men' },
      { label: 'Kids wear', href: '/products?category=Kids' },
      { label: 'Accessories', href: '/accessories' },
      { label: 'Footwear', href: '/footwear' },
      { label: 'Watches', href: '/watches' },
      { label: 'Sale', href: '/sale' },
    ],
  },
  {
    key: 'help',
    title: 'Help',
    links: [
      { label: 'My orders', href: '/orders' },
      { label: 'Track an order', href: '/orders' },
      { label: 'Returns & exchanges', href: '/orders' },
      { label: 'Refund policy', href: '/return-policy' },
      { label: 'Help centre', href: '/help' },
      { label: 'FAQs', href: '/faq' },
      { label: 'Contact us', href: '/contact' },
    ],
  },
  {
    key: 'company',
    title: 'Company',
    links: [
      { label: 'About us', href: '/about' },
      { label: 'Policies', href: '/policies' },
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms of service', href: '/terms' },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();
  const [open, setOpen] = useState<Record<string, boolean>>({});

  if (pathname === '/checkout') return null;

  return (
    <footer className="w-full font-sans relative z-10 mt-16">
      {/* Trust pillars */}
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 md:px-12 relative z-10 -mb-12">
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {PILLARS.map(({ icon: Icon, title, text, tint }) => (
            <li
              key={title}
              className="flex items-center gap-3 bg-white dark:bg-gray-800 p-4 rounded-3xl border-2 border-gray-100 dark:border-gray-700 shadow-[var(--shadow-card)]"
            >
              <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${tint}`}>
                <Icon className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-heading text-[15px] font-semibold text-gray-900 dark:text-white leading-tight">{title}</span>
                <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="text-gray-900 dark:text-gray-950"><div className="hs-wave" /></div>
      <div className="bg-gray-900 dark:bg-gray-950 text-white/75 pt-20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 md:px-12 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-8 lg:gap-12">
            {/* Brand */}
            <div className="space-y-5">
              <Link href="/" className="flex items-center gap-2.5 w-max">
                <span className="w-11 h-11 rounded-2xl bg-sunshine-100 ring-2 ring-sunshine-300 flex items-center justify-center -rotate-6">
                  <img src="/logo.png" alt="FCI Seller" className="w-7 h-7 object-contain" />
                </span>
                <span className="font-heading text-2xl font-semibold text-white">
                  FCI <span className="text-brand-400">Seller</span>
                </span>
              </Link>
              <p className="text-sm leading-relaxed max-w-sm">
                India's fashion destination for curated apparel, footwear and lifestyle accessories, delivered to your doorstep.
              </p>
              <div className="flex items-center gap-2">
                {SOCIALS.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-brand-500 hover:-translate-y-0.5 transition-all"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns (accordion on mobile) */}
            {COLUMNS.map((col) => (
              <div key={col.key} className="border-b border-white/10 md:border-none pb-3 md:pb-0">
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [col.key]: !o[col.key] }))}
                  aria-expanded={!!open[col.key]}
                  className="w-full flex items-center justify-between py-2 md:py-0 md:mb-4 md:pointer-events-none bg-transparent border-none text-left cursor-pointer"
                >
                  <span className="font-heading text-lg font-semibold text-white">{col.title}</span>
                  <ChevronDown className={`w-5 h-5 text-sunshine-300 md:hidden transition-transform ${open[col.key] ? 'rotate-180' : ''}`} />
                </button>
                <ul className={`space-y-2.5 text-sm ${open[col.key] ? 'block pt-2' : 'hidden md:block'}`}>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="hover:text-sunshine-300 transition-colors">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div className="mt-10 grid sm:grid-cols-3 gap-3 text-sm">
            <a href="tel:+919601511596" className="flex items-center gap-3 bg-white/5 hover:bg-white/10 rounded-2xl p-4 transition-colors">
              <Phone className="w-4 h-4 text-brand-400 shrink-0" />
              <span className="font-bold text-white">+91 96015 11596</span>
            </a>
            <a href="mailto:fashioncityinidia18@gmail.com" className="flex items-center gap-3 bg-white/5 hover:bg-white/10 rounded-2xl p-4 transition-colors min-w-0">
              <Mail className="w-4 h-4 text-mint-400 shrink-0" />
              <span className="font-bold text-white truncate">fashioncityinidia18@gmail.com</span>
            </a>
            <div className="flex items-start gap-3 bg-white/5 rounded-2xl p-4">
              <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span className="text-xs leading-relaxed">F/7 Jethabhai Park, Narayan Nagar Road, Paldi, Ahmedabad, Gujarat 380007</span>
            </div>
          </div>

          {/* Payments & partners */}
          <div className="mt-10 pt-8 border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="text-xs font-bold text-white/50 mr-1">We accept</span>
              {['Visa', 'Mastercard', 'RuPay', 'UPI', 'Razorpay', 'Google Pay', 'PhonePe', 'Paytm'].map((pay) => (
                <span key={pay} className="px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-white/85">{pay}</span>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2">
              <span className="text-xs font-bold text-white/50 mr-1">Shipped by</span>
              {['Shiprocket', 'Blue Dart', 'Delhivery', 'DTDC', 'Ekart'].map((p) => (
                <span key={p} className="px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-white/85">{p}</span>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/50">
            <p>© {new Date().getFullYear()} FCI Seller. Made with ❤️ in India.</p>
            <div className="flex items-center gap-4 font-semibold">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
