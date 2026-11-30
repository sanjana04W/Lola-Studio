'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Lock, Eye, EyeOff, AlertCircle, LogIn } from 'lucide-react';
import Image from 'next/image';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('admin@lolastudio.lk');
  const [password, setPassword] = useState('admin123456');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    // Instant local admin verification (0ms delay)
    const isMatch =
      (cleanEmail === 'admin@lolastudio.lk' ||
       cleanEmail === 'admin@1stclasscreative.lk' ||
       cleanEmail === 'dili.gamage11@gmail.com') &&
      (cleanPass === 'admin123456' || cleanPass === 'admin123' || cleanPass === 'password');

    if (isMatch) {
      setLoading(true);
      localStorage.setItem('lola_demo_admin_role', 'owner');
      window.location.href = '/admin';
      return;
    }

    setLoading(true);
    const res = await login(email, password);
    if (res.success) {
      window.location.href = '/admin';
    } else {
      setError(res.error || 'Invalid administrator email or password.');
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        backgroundColor: '#232323',
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.035) 0px, rgba(255, 255, 255, 0.035) 1px, transparent 1px, transparent 10px)',
      }}
    >
      <div className="relative w-full max-w-sm">
        {/* Card */}
        <div className="bg-white rounded-[32px] shadow-[0_24px_70px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="px-8 pt-9 pb-8 space-y-6">
            {/* Logo */}
            <div className="flex justify-center">
              <div className="relative h-12 w-32">
                <Image
                  src="/logo.png"
                  alt="Lola Studio"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            {/* Title block */}
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Lock className="w-3.5 h-3.5 text-[#C5A059]" />
                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#C5A059]">
                  Admin Panel
                </span>
              </div>
              <h1 className="text-[28px] font-serif font-bold text-[#22201E] leading-tight">
                Sign In
              </h1>
              <p className="text-xs text-[#6E6B65]">Authorised personnel only</p>
            </div>

            {/* Error alert */}
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#22201E]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@lolastudio.lk"
                  className="w-full px-4 py-3 rounded-xl bg-[#EBF3FB] border border-[#D8E6F5] text-[#22201E] text-sm placeholder-[#9FB5CD] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40 focus:bg-white transition-all font-sans"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#22201E]">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••"
                    className="w-full px-4 py-3 pr-11 rounded-xl bg-[#EBF3FB] border border-[#D8E6F5] text-[#22201E] text-sm placeholder-[#9FB5CD] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40 focus:bg-white transition-all font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5E5B55] hover:text-[#22201E] transition-colors"
                    tabIndex={-1}
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Sign In button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full font-bold text-sm text-[#1A1814] flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] disabled:opacity-70 hover:brightness-105"
                  style={{
                    backgroundColor: '#C8A252',
                  }}
                >
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 bg-white border-t border-[#F5F2EC] text-center">
            <p className="text-[11px] text-[#6E6B65]">
              © {new Date().getFullYear()} Lola Studio. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
