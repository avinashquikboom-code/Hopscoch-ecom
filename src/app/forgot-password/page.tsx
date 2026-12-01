'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { auth } from '@/lib/firebase/config';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { AuthShell, AuthField } from '@/components/auth/AuthShell';

export default function ForgotPasswordPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      alert('Please enter a valid phone number');
      return;
    }
    setIsPending(true);

    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container-forgot', {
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
      setIsPending(false);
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
    setIsPending(true);

    try {
      await confirmationResult.confirm(otp);
      alert('OTP verified successfully! You can now reset your password.');
      window.location.href = '/login';
    } catch (error: any) {
      alert(error.message || 'Invalid OTP');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <AuthShell
      panelEmoji="🔑"
      panelTitle={<>Forgot your<br />password?</>}
      panelText="No worries! We'll verify your mobile number so you can get back in."
      title={isOtpSent ? 'Enter the code' : 'Reset password'}
      subtitle={isOtpSent ? `We sent an OTP to +91 ${phone}` : 'Enter the mobile number linked to your account.'}
      footer={
        <Link href="/login" className="flex items-center justify-center gap-1.5 text-sm font-extrabold text-brand-700 dark:text-brand-300 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to sign in
        </Link>
      }
    >
      <div id="recaptcha-container-forgot"></div>
      {!isOtpSent ? (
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
          <Button type="submit" size="lg" disabled={isPending} className="w-full !mt-7">
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send OTP'}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOTP} className="space-y-5">
          <AuthField
            id="otp"
            label="OTP"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            icon={<CheckCircle2 />}
            placeholder="••••"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            required
            maxLength={4}
            className="tracking-[0.5em] font-extrabold"
          />
          <Button type="submit" size="lg" disabled={isPending} className="w-full !mt-7">
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify OTP'}
          </Button>
          <button
            type="button"
            onClick={() => {
              setIsOtpSent(false);
              setOtp('');
            }}
            className="w-full text-sm font-extrabold text-brand-700 dark:text-brand-300 hover:underline cursor-pointer"
          >
            Change number
          </button>
        </form>
      )}
    </AuthShell>
  );
}
