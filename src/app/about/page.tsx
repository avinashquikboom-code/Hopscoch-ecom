import Link from 'next/link';
import { Heart, ShieldCheck, Sparkles, Truck, RotateCcw, CreditCard, Headphones, LayoutGrid, BadgePercent } from 'lucide-react';
import { PageHero } from '@/components/common/PageHero';

const VALUES = [
  { icon: Heart, title: 'Customer first', text: "We prioritize our customers' needs and strive to exceed their expectations with every interaction.", tint: 'bg-brand-100 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300' },
  { icon: ShieldCheck, title: 'Quality assurance', text: 'Every product on our platform goes through rigorous quality checks to ensure customer satisfaction.', tint: 'bg-mint-100 text-mint-700 dark:bg-mint-700/20 dark:text-mint-300' },
  { icon: Sparkles, title: 'Innovation', text: 'We continuously innovate our platform and services to provide the best shopping experience.', tint: 'bg-grape-100 text-grape-600 dark:bg-grape-700/20 dark:text-grape-300' },
];

const REASONS = [
  { icon: LayoutGrid, text: 'Wide range of products across multiple categories' },
  { icon: BadgePercent, text: 'Competitive prices and regular discounts' },
  { icon: Truck, text: 'Fast and reliable shipping' },
  { icon: RotateCcw, text: 'Easy returns and refunds' },
  { icon: CreditCard, text: 'Secure payment options' },
  { icon: Headphones, text: '24/7 customer support' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pb-10 font-sans">
      <PageHero kicker="About us" title="Hello from FCI Seller" blurb="Quality products, fair prices and a shopping experience that puts you first." emoji="🏡" swatch="sunshine" />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 mt-10 max-w-5xl space-y-14">
        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-[2rem] bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 p-7">
            <h2 className="font-heading text-2xl font-semibold text-gray-900 dark:text-white">Our story</h2>
            <p className="mt-3 text-gray-600 dark:text-gray-300 leading-relaxed">
              Founded in 2024, FCISeller has grown from a small startup to one of India&apos;s leading e-commerce platforms. Our mission is to make quality products accessible to everyone at affordable prices. We believe in providing an exceptional shopping experience with a focus on customer satisfaction, product quality, and innovation.
            </p>
          </div>
          <div className="rounded-[2rem] bg-brand-600 text-white p-7 relative overflow-hidden">
            <span className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-sunshine-400" aria-hidden="true" />
            <h2 className="relative font-heading text-2xl font-semibold text-white">Our mission</h2>
            <p className="relative mt-3 text-white/90 leading-relaxed">
              To be the most trusted and customer-centric e-commerce platform, offering a wide range of products at competitive prices while ensuring the highest standards of quality and service.
            </p>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-3xl font-semibold text-gray-900 dark:text-white mb-5">Our values</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {VALUES.map(({ icon: Icon, title, text, tint }) => (
              <div key={title} className="rounded-[2rem] bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 p-6">
                <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${tint}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[2.5rem] bg-sky-50 dark:bg-gray-800 p-7 sm:p-10">
          <h2 className="font-heading text-3xl font-semibold text-gray-900 dark:text-white mb-6">Why shop with us?</h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {REASONS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 bg-white dark:bg-gray-900 rounded-2xl p-4 font-bold text-gray-800 dark:text-gray-100 text-sm">
                <Icon className="w-5 h-5 text-sky-600 dark:text-sky-300 shrink-0" />
                {text}
              </li>
            ))}
          </ul>
          <Link href="/products" className="mt-8 inline-flex items-center h-12 px-7 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm transition-colors">
            Start shopping
          </Link>
        </section>
      </div>
    </div>
  );
}
