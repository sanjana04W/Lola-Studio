'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

function GoogleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function CreateAccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams?.get('redirect') || '/profile';
  const { customerSignUp, customerGoogleAuth } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('Please enter your full name and email address.');
      return;
    }
    if (!hasMinLength) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const res = await customerSignUp({ name, email, phone, password });
    setLoading(false);

    if (res.success) {
      router.push(redirectTo);
    } else {
      setError(res.error || 'Could not create account.');
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    const res = await customerGoogleAuth();
    setGoogleLoading(false);
    if (res.success) {
      router.push(redirectTo);
    } else {
      setError(res.error || 'Google sign-in failed.');
    }
  };

  const loginHref =
    redirectTo && redirectTo !== '/profile'
      ? `/login?redirect=${encodeURIComponent(redirectTo)}`
      : '/login';

  return (
    <div className="min-h-[calc(100vh-120px)] grid grid-cols-1 lg:grid-cols-2 bg-[#FAF7F2]">
      {/* Left Visual Brand Panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-[#2d1e17] text-white overflow-hidden">
        <Image
          src="/about-artisan-workshop.jpg"
          alt="Lola Studio Artisan Workshop"
          fill
          className="object-cover opacity-35"
          priority
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(45,30,23,0.72) 0%, rgba(34,32,30,0.9) 100%)',
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/95 p-1.5 flex items-center justify-center shadow-sm">
            <Image src="/logo.png" alt="Lola Studio" width={32} height={32} className="object-contain" />
          </div>
          <div>
            <p className="font-serif font-bold tracking-[0.14em] text-sm uppercase text-white">
              Lola Studio
            </p>
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#d6bfa0]">
              Negombo, Sri Lanka
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#d6bfa0]">
            Member Benefits
          </p>
          <h2 className="font-serif text-2xl font-bold text-white leading-snug">
            Handcrafted pieces, effortless tracking.
          </h2>
          <ul className="space-y-2.5 text-xs text-[#e7d8c3]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#d6bfa0] flex-shrink-0" />
              Track your Cash on Delivery orders &amp; dispatch status
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#d6bfa0] flex-shrink-0" />
              Save your delivery address for faster future checkouts
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#d6bfa0] flex-shrink-0" />
              Early access to limited-batch sculptures &amp; gift sets
            </li>
          </ul>
        </div>
      </div>

      {/* Right Create Account Form Panel */}
      <div className="flex items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#543c2f] mb-1">
              Join Us
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#22201E]">Create Account</h1>
            <p className="text-xs text-[#6E6B65] mt-1">
              Already have an account?{' '}
              <Link href={loginHref} className="font-semibold text-[#543c2f] hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Google Button */}
          <button
            type="button"
            onClick={handleGoogle}
            disabled={googleLoading}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-[#F4EDE1]/60 border border-[#E8E4DC] text-[#22201E] text-xs font-semibold flex items-center justify-center gap-2.5 transition-all shadow-xs disabled:opacity-60"
          >
            <GoogleIcon />
            <span>{googleLoading ? 'Connecting with Google…' : 'Continue with Google'}</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[#E8E4DC] w-full" />
            <span className="bg-[#FAF7F2] px-3 text-[11px] text-[#6E6B65] whitespace-nowrap">
              or create with email
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#22201E] mb-1">
                Full Name <span className="text-[#543c2f]">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#6E6B65] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full text-xs bg-white border border-[#E8E4DC] rounded-xl py-2.5 pl-10 pr-4 text-[#22201E] placeholder-[#6E6B65]/60 focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#22201E] mb-1">
                Email Address <span className="text-[#543c2f]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6E6B65] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full text-xs bg-white border border-[#E8E4DC] rounded-xl py-2.5 pl-10 pr-4 text-[#22201E] placeholder-[#6E6B65]/60 focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#22201E] mb-1">
                Phone Number <span className="text-[#6E6B65] font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#6E6B65] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 077 123 4567"
                  className="w-full text-xs bg-white border border-[#E8E4DC] rounded-xl py-2.5 pl-10 pr-4 text-[#22201E] placeholder-[#6E6B65]/60 focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#22201E] mb-1">
                Password <span className="text-[#543c2f]">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E6B65] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full text-xs bg-white border border-[#E8E4DC] rounded-xl py-2.5 pl-10 pr-10 text-[#22201E] placeholder-[#6E6B65]/60 focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-2.5 text-[#6E6B65] hover:text-[#22201E]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10px] text-[#6E6B65]">
                <span className={`flex items-center gap-1 ${hasMinLength ? 'text-emerald-700 font-semibold' : ''}`}>
                  <CheckCircle2 className="w-3 h-3" /> At least 8 characters
                </span>
                <span className={`flex items-center gap-1 ${hasUppercase ? 'text-emerald-700 font-semibold' : ''}`}>
                  <CheckCircle2 className="w-3 h-3" /> One uppercase letter
                </span>
                <span className={`flex items-center gap-1 ${hasNumber ? 'text-emerald-700 font-semibold' : ''}`}>
                  <CheckCircle2 className="w-3 h-3" /> One number
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#22201E] mb-1">
                Confirm Password <span className="text-[#543c2f]">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E6B65] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full text-xs bg-white border border-[#E8E4DC] rounded-xl py-2.5 pl-10 pr-4 text-[#22201E] placeholder-[#6E6B65]/60 focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-soft transition-all disabled:opacity-60 mt-1"
            >
              <span>{loading ? 'Creating Account…' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function CreateAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF7F2]">
          <div className="w-7 h-7 border-2 border-[#543c2f] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CreateAccountContent />
    </Suspense>
  );
}
