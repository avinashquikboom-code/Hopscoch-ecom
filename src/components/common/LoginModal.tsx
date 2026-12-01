'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Loader2, Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store';
import { useLogin } from '@/hooks';
import { AuthField } from '@/components/auth/AuthShell';

export function LoginModal() {
  const { isLoginModalOpen, closeLoginModal } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shouldShake, setShouldShake] = useState(false);
  const login = useLogin();

  // Reset inputs when modal opens
  useEffect(() => {
    if (isLoginModalOpen) {
      setEmail('');
      setPassword('');
      triggerShake();
    }
  }, [isLoginModalOpen]);

  const triggerShake = () => {
    setShouldShake(true);
    const timer = setTimeout(() => setShouldShake(false), 400);
    return () => clearTimeout(timer);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) triggerShake();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { triggerShake(); return; }
    login.mutate(
      { email, password },
      {
        onSuccess: () => closeLoginModal(),
        onError: () => triggerShake(),
      }
    );
  };

  if (!isLoginModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 font-sans"
      onClick={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
        className={`w-full max-w-3xl rounded-[2.5rem] overflow-hidden grid md:grid-cols-[0.85fr_1.15fr] relative bg-white dark:bg-gray-800 shadow-[var(--shadow-modal)] ${shouldShake ? 'animate-shake' : ''}`}
      >
        <button
          type="button"
          onClick={closeLoginModal}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Playful panel */}
        <div className="hidden md:flex relative overflow-hidden bg-brand-600 text-white p-8 flex-col justify-end min-h-[460px]">
          <span className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-sunshine-400" aria-hidden="true" />
          <span className="absolute -left-10 -bottom-10 w-36 h-36 rounded-full bg-brand-400" aria-hidden="true" />
          <div className="relative">
            <span className="block text-6xl mb-4" aria-hidden="true">👋</span>
            <h2 className="font-heading text-3xl font-semibold text-white leading-tight">Hello again!</h2>
            <p className="mt-2 text-white/85 text-sm">Sign in to see products, save favourites and track your orders.</p>
          </div>
        </div>

        {/* Form */}
        <div className="p-7 sm:p-9 flex flex-col">
          <h2 id="login-modal-title" className="font-heading text-3xl font-semibold text-gray-900 dark:text-white pr-12">Sign in</h2>
          <p className="mt-1.5 mb-6 text-sm font-semibold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/40 rounded-2xl px-4 py-2.5">
            Please sign in to continue.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <AuthField
              id="modal-email"
              label="Email or mobile number"
              type="text"
              autoComplete="username"
              icon={<Mail />}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <AuthField
              id="modal-password"
              label="Password"
              type="password"
              autoComplete="current-password"
              icon={<Lock />}
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aside={
                <Link href="/forgot-password" onClick={closeLoginModal} className="text-sm font-extrabold text-brand-700 dark:text-brand-300 hover:underline">
                  Forgot?
                </Link>
              }
            />
            <Button type="submit" size="lg" disabled={login.isPending} className="w-full !mt-7">
              {login.isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</> : 'Sign in'}
            </Button>
          </form>

          <p className="mt-5 text-xs text-gray-500 leading-relaxed">
            By continuing, you agree to our{' '}
            <Link href="/terms" onClick={closeLoginModal} className="font-bold text-gray-700 dark:text-gray-200 underline underline-offset-2">Terms of Use</Link> and{' '}
            <Link href="/privacy" onClick={closeLoginModal} className="font-bold text-gray-700 dark:text-gray-200 underline underline-offset-2">Privacy Policy</Link>.
          </p>

          <p className="mt-6 pt-5 border-t-2 border-dashed border-gray-100 dark:border-gray-700 text-sm text-center text-gray-600 dark:text-gray-300">
            New here?{' '}
            <Link href="/register" onClick={closeLoginModal} className="font-extrabold text-brand-700 dark:text-brand-300 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
