'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';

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

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams?.get('redirect') || '/profile';
  const { customerSignIn, customerGoogleAuth } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await customerSignIn(email, password);
    setLoading(false);
    if (res.success) {
      router.push(redirectTo);
    } else {
      setError(res.error || 'Could not sign in.');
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

  const registerHref =
    redirectTo && redirectTo !== '/profile'
      ? `/register?redirect=${encodeURIComponent(redirectTo)}`
      : '/register';

  return (
    <div className="min-h-[calc(100vh-120px)] grid grid-cols-1 lg:grid-cols-2 bg-[#FAF7F2]">
      {/* Left Visual Brand Panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-[#2d1e17] text-white overflow-hidden">
        <Image
          src="/about-spiritual-sanctuary.jpg"
          alt="Lola Studio Artisan Sanctuary"
          fill
          className="object-cover opacity-35"
          priority
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(45,30,23,0.72) 0%, rgba(34,32,30,0.88) 100%)',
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

        <div className="relative z-10 max-w-md space-y-3">
          <blockquote className="font-serif text-3xl font-bold leading-snug text-white">
            &ldquo;Crafted in stillness.{' '}
            <span className="text-[#d6bfa0]">Sculpted for your sanctuary.</span>&rdquo;
          </blockquote>
          <p className="text-xs text-[#e7d8c3]/85 tracking-wide">
            — Lola Studio Artisan Workshop, Negombo
          </p>
        </div>
      </div>

      {/* Right Sign In Form Panel */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#543c2f] mb-1.5">
              Welcome Back
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#22201E]">Sign In</h1>
            <p className="text-xs text-[#6E6B65] mt-1.5">
              Don&apos;t have an account?{' '}
              <Link href={registerHref} className="font-semibold text-[#543c2f] hover:underline">
                Create one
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
            className="w-full py-3 px-4 rounded-xl bg-[#F4EDE1]/70 hover:bg-[#F4EDE1] border border-[#e7d8c3] text-[#22201E] text-xs font-semibold flex items-center justify-center gap-2.5 transition-all shadow-xs disabled:opacity-60"
          >
            <GoogleIcon />
            <span>{googleLoading ? 'Connecting with Google…' : 'Continue with Google'}</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[#E8E4DC] w-full" />
            <span className="bg-[#FAF7F2] px-3 text-[11px] text-[#6E6B65] whitespace-nowrap">
              or sign in with email
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#22201E] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6E6B65] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full text-xs bg-white border border-[#E8E4DC] rounded-xl py-3 pl-10 pr-4 text-[#22201E] placeholder-[#6E6B65]/60 focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#22201E]">Password</label>
                <Link href="/contact" className="text-[11px] font-semibold text-[#543c2f] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E6B65] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full text-xs bg-white border border-[#E8E4DC] rounded-xl py-3 pl-10 pr-10 text-[#22201E] placeholder-[#6E6B65]/60 focus:outline-none focus:ring-2 focus:ring-[#543c2f]/25 focus:border-[#543c2f] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-3 text-[#6E6B65] hover:text-[#22201E]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#543c2f] hover:bg-[#674937] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-soft transition-all disabled:opacity-60"
            >
              <span>{loading ? 'Signing In…' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-[11px] text-center text-[#6E6B65]">
            By signing in, you agree to our{' '}
            <Link href="/policies" className="underline hover:text-[#543c2f]">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/policies" className="underline hover:text-[#543c2f]">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF7F2]">
          <div className="w-7 h-7 border-2 border-[#543c2f] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
