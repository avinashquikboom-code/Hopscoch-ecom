'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, Package, MapPin, ArrowRight, ShoppingBag, Share2, Download, ChevronRight } from 'lucide-react';
import { orderService } from '@/services';

// Confetti particle component
function ConfettiParticle({ delay, x, color }: { delay: number; x: number; color: string }) {
  return (
    <div
      className="absolute top-0 w-2 h-2 rounded-xl opacity-0 animate-confetti"
      style={{
        left: `${x}%`,
        backgroundColor: color,
        animationDelay: `${delay}s`,
        animationDuration: `${1.2 + Math.random() * 0.8}s`,
      }}
    />
  );
}

const CONFETTI_COLORS = ['#14B8A6', '#FFC83D', '#2BB596', '#4DA8FF', '#7C5CFF', '#2DD4BF'];

import { Suspense } from 'react';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const rawId = searchParams.get('orderId') || searchParams.get('orderNumber') || '';
  const orderId = rawId ? rawId.replace('#', '') : '';
  const total = searchParams.get('total') || '0';

  const [confettiPieces] = useState(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      delay: Math.random() * 1.5,
      x: Math.random() * 100,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    }))
  );

  const estimatedDate = new Date();
  estimatedDate.setDate(estimatedDate.getDate() + 5);
  const deliveryDate = estimatedDate.toLocaleDateString('en-IN', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  const steps = [
    { label: 'Order Placed', desc: 'Just now', done: true },
    { label: 'Processing', desc: 'Within 2 hours', done: false },
    { label: 'Packed & Shipped', desc: 'Tomorrow', done: false },
    { label: 'Out for Delivery', desc: `${deliveryDate}`, done: false },
    { label: 'Delivered', desc: `By ${deliveryDate}`, done: false },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Confetti */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
        {confettiPieces.map((p) => (
          <ConfettiParticle key={p.id} delay={p.delay} x={p.x} color={p.color} />
        ))}
      </div>

      {/* Soft bg blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-brand-500/8 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-20 w-full max-w-lg">
        {/* Success Card */}
        <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] border-2 border-gray-100 dark:border-gray-700 shadow-[var(--shadow-modal)] overflow-hidden">
          {/* Top gradient band */}
          <div className="h-2 bg-[linear-gradient(90deg,var(--color-brand-400)_0_20%,var(--color-sunshine-400)_20%_40%,var(--color-mint-400)_40%_60%,var(--color-sky-400)_60%_80%,var(--color-grape-400)_80%_100%)]" />

          <div className="p-8 text-center">
            {/* Success icon */}
            <div className="flex items-center justify-center w-24 h-24 bg-mint-100 dark:bg-mint-700/20 rounded-full mx-auto mb-5 animate-success-pop">
              <CheckCircle className="w-12 h-12 text-mint-600" strokeWidth={2} />
            </div>

            <h1 className="font-heading font-semibold text-4xl text-foreground mb-1 animate-slide-up-fade" style={{ animationDelay: '0.3s' }}>
              Yay! Order placed 🎉
            </h1>
            <p className="text-muted-foreground text-sm mb-5 animate-slide-up-fade" style={{ animationDelay: '0.4s' }}>
              Thank you for shopping with Fashion City India Ltd
            </p>

            {/* Order details pill */}
            <div className="bg-brand-50 dark:bg-brand-950/30 rounded-3xl px-5 py-4 mb-6 animate-slide-up-fade" style={{ animationDelay: '0.5s' }}>
              <div className="flex justify-between items-center">
                <div className="text-left">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-0.5">Order ID</p>
                  <p className="font-heading text-xl font-semibold text-brand-700 dark:text-brand-300">#{orderId}</p>
                </div>
                <div className="w-px h-10 bg-brand-200" />
                <div className="text-right">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-0.5">Amount Paid</p>
                  <p className="font-heading text-xl font-semibold text-foreground">₹{Number(total).toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Delivery info */}
            <div className="flex items-center gap-3 bg-sunshine-50 dark:bg-sunshine-600/15 rounded-3xl px-4 py-3.5 mb-8 text-left animate-slide-up-fade" style={{ animationDelay: '0.6s' }}>
              <div className="w-10 h-10 bg-white dark:bg-gray-900 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Package className="w-4 h-4 text-sunshine-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-600 dark:text-gray-300">Estimated delivery</p>
                <p className="text-sm font-extrabold text-gray-900 dark:text-white">{deliveryDate}</p>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-3 animate-slide-up-fade" style={{ animationDelay: '0.7s' }}>
              <Link
                href={`/orders/${orderId}`}
                className="flex items-center justify-center gap-2 w-full h-12 bg-brand-600 hover:bg-brand-700 text-white font-extrabold rounded-full transition-colors text-sm shadow-[0_4px_0_0_var(--color-brand-800)]"
              >
                <Package className="w-4 h-4" />
                Track your order
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products"
                className="flex items-center justify-center gap-2 w-full h-12 border-2 border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-brand-200 text-gray-800 dark:text-gray-100 font-extrabold rounded-full transition-colors text-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                Keep shopping
              </Link>
            </div>
          </div>

          {/* Order timeline preview */}
          <div className="border-t-2 border-dashed border-gray-100 dark:border-gray-700 px-8 py-6">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Order Progress</p>
            <div className="space-y-3">
              {steps.map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${step.done ? 'bg-mint-600' : 'border-2 border-border bg-white dark:bg-gray-900'}`}>
                    {step.done && <CheckCircle className="w-3 h-3 text-white fill-white" />}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${step.done ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>{step.label}</p>
                    <p className="text-xs text-gray-400">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Share & Invoice row */}
          <div className="border-t-2 border-dashed border-gray-100 dark:border-gray-700 px-8 py-4 flex flex-wrap gap-3">
            <button className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-brand-700 transition-colors">
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
            <span className="text-gray-300" aria-hidden="true">·</span>
            <button
              onClick={() => orderService.downloadInvoice(orderId || rawId)}
              className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-brand-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download Invoice
            </button>
            <span className="text-gray-300" aria-hidden="true">·</span>
            <Link href="/orders" className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-brand-700 transition-colors">
              <MapPin className="w-3.5 h-3.5" /> All Orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <>
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        .animate-confetti { animation: confetti-fall linear forwards; }
        @keyframes success-pop {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.15); }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-success-pop { animation: success-pop 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) 0.2s both; }
        @keyframes slide-up-fade {
          from { transform: translateY(24px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up-fade { animation: slide-up-fade 0.5s ease-out both; }
      `}</style>
      <Suspense fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-pulse text-sm font-semibold text-muted-foreground">Confirming order details...</div>
        </div>
      }>
        <OrderSuccessContent />
      </Suspense>
    </>
  );
}
