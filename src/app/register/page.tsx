'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRegister } from '@/hooks';
import { Loader2, Mail, Lock, User, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthShell, AuthField } from '@/components/auth/AuthShell';

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const register = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate({
      email,
      password,
      firstName,
      lastName,
      phone,
    });
  };

  return (
    <AuthShell
      panelEmoji="🎈"
      panelTitle={<>Create your<br />account</>}
      panelText="Create an account to track orders, save favourites to your wishlist and check out faster."
      title="Create your account"
      subtitle="It only takes a minute."
      footer={
        <p className="text-sm text-center text-gray-600 dark:text-gray-300">
          Already have an account?{' '}
          <Link href="/login" className="font-extrabold text-brand-700 dark:text-brand-300 hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <AuthField id="firstName" label="First name" type="text" autoComplete="given-name" icon={<User />} placeholder="Aarav" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
          <AuthField id="lastName" label="Last name" type="text" autoComplete="family-name" icon={<User />} placeholder="Sharma" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </div>
        <AuthField id="email" label="Email" type="email" autoComplete="email" icon={<Mail />} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <AuthField id="phone" label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" icon={<Phone />} placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        <AuthField id="password" label="Password" type="password" autoComplete="new-password" icon={<Lock />} placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <p className="text-xs text-gray-500 leading-relaxed">
          By continuing, you agree to our{' '}
          <Link href="/terms" className="font-bold text-gray-700 dark:text-gray-200 underline underline-offset-2">Terms of Use</Link> and{' '}
          <Link href="/privacy" className="font-bold text-gray-700 dark:text-gray-200 underline underline-offset-2">Privacy Policy</Link>.
        </p>

        <Button type="submit" size="lg" disabled={register.isPending} className="w-full">
          {register.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Creating account…
            </>
          ) : (
            'Create account'
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
