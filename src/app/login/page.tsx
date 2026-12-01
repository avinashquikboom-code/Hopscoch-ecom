'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Loader2, Mail, Lock, ArrowLeft } from 'lucide-react';
import { auth } from '@/lib/firebase/config';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { useLogin } from '@/hooks';
import { Button } from '@/components/ui/button';
import { AuthShell, AuthField } from '@/components/auth/AuthShell';

export default function LoginPage() {
  const [loginMode, setLoginMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [phone, setPhone]         = useState('');
  const [otp, setOtp]             = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  const loginMutation = useLogin();

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    loginMutation.mutate({ email, password });
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      alert('Please enter a valid phone number');
      return;
    }
    setIsLoading(true);

    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
        });
      }

      const formattedPhone = `+91${phone}`;
      const result = await signInWithPhoneNumber(auth, formattedPhone, window.recaptchaVerifier);
      setConfirmationResult(result);
      setIsOtpSent(true);
    } catch (error: any) {
      alert(error.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 4) {
      alert('Please enter a 4-digit OTP');
      return;
    }
    if (!confirmationResult) {
      alert('Please send OTP first');
      return;
    }
    setIsLoading(true);

    try {
      await confirmationResult.confirm(otp);
      alert('OTP verified successfully!');
      window.location.href = '/';
    } catch (error: any) {
      alert(error.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { key: 'email', label: 'Email', icon: Mail },
    { key: 'phone', label: 'Phone OTP', icon: Phone },
  ] as const;

  return (
    <AuthShell
      panelEmoji="👋"
      panelTitle={<>Welcome<br />back!</>}
      panelText="Sign in to see your orders, wishlist and personalised recommendations."
      title="Sign in"
      subtitle="Good to see you again."
      footer={
        <p className="text-sm text-center text-gray-600 dark:text-gray-300">
          New here?{' '}
          <Link href="/register" className="font-extrabold text-brand-700 dark:text-brand-300 hover:underline">
            Create an account
          </Link>
        </p>
      }
    >
      <div id="recaptcha-container"></div>

      {/* Mode switch */}
      <div className="grid grid-cols-2 p-1 rounded-full bg-gray-100 dark:bg-gray-900 mb-7" role="tablist" aria-label="Sign-in method">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={loginMode === key}
            onClick={() => setLoginMode(key)}
            className={`h-11 rounded-full flex items-center justify-center gap-2 text-sm font-extrabold transition-all cursor-pointer ${
              loginMode === key ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {loginMode === 'email' ? (
        <form onSubmit={handleEmailLogin} className="space-y-5">
          <AuthField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            icon={<Mail />}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <AuthField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            icon={<Lock />}
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            aside={
              <Link href="/forgot-password" className="text-sm font-extrabold text-brand-700 dark:text-brand-300 hover:underline">
                Forgot?
              </Link>
            }
          />
          <Button type="submit" size="lg" disabled={loginMutation.isPending} className="w-full !mt-7">
            {loginMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign in'}
          </Button>
        </form>
      ) : !isOtpSent ? (
        <form onSubmit={handleSendOTP} className="space-y-5">
          <AuthField
            id="phone"
            label="Mobile number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            icon={<Phone />}
            placeholder="10-digit mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            required
            maxLength={10}
          />
          <Button type="submit" size="lg" disabled={isLoading} className="w-full !mt-7">
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send OTP'}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOTP} className="space-y-5">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            We sent a code to <span className="font-extrabold text-gray-900 dark:text-white">+91 {phone}</span>
          </p>
          <AuthField
            id="otp"
            label="Enter OTP"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="••••"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            required
            maxLength={4}
            className="text-center !text-2xl tracking-[0.6em] font-extrabold"
          />
          <Button type="submit" size="lg" disabled={isLoading} className="w-full !mt-7">
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & sign in'}
          </Button>
          <button
            type="button"
            onClick={() => {
              setIsOtpSent(false);
              setOtp('');
            }}
            className="w-full flex items-center justify-center gap-1.5 text-sm font-extrabold text-brand-700 dark:text-brand-300 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Change number
          </button>
        </form>
      )}

      <p className="mt-6 text-xs text-gray-500 leading-relaxed">
        By continuing, you agree to our{' '}
        <Link href="/terms" className="font-bold text-gray-700 dark:text-gray-200 underline underline-offset-2">Terms of Use</Link> and{' '}
        <Link href="/privacy" className="font-bold text-gray-700 dark:text-gray-200 underline underline-offset-2">Privacy Policy</Link>.
      </p>
    </AuthShell>
  );
}
