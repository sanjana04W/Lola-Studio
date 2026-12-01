'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { ShoppingBag, Search, Menu, X, Phone, Sparkles, MapPin, User, ChevronDown, LogOut } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { getStoreSettings } from '@/services/storeService';
import { DEFAULT_STORE_SETTINGS } from '@/lib/initialData';

// Navigation links config
const NAV_LINKS = [
  { label: 'Home',            href: '/' },
  { label: 'All Products',    href: '/shop' },
  { label: 'Spiritual & Zen', href: '/shop?category=spiritual-zen' },
  { label: 'Home Decor',      href: '/shop?category=home-decor' },
  { label: 'Gift Sets',       href: '/shop?category=gift-sets' },
  { label: 'About Us',        href: '/about' },
  { label: 'Contact',         href: '/contact' },
];

/**
 * Checks if a specific nav link is active based on pathname AND query params
 */
function isLinkActive(href: string, pathname: string, currentCategory: string | null): boolean {
  // 1. Home page
  if (href === '/') {
    return pathname === '/';
  }

  // 2. Non-shop pages (/about, /contact, etc.)
  if (!href.startsWith('/shop')) {
    return pathname.startsWith(href);
  }

  // 3. Shop routes
  if (!pathname.startsWith('/shop')) {
    return false;
  }

  const queryIndex = href.indexOf('?');
  const linkCategory =
    queryIndex !== -1 ? new URLSearchParams(href.slice(queryIndex)).get('category') : null;

  if (linkCategory) {
    // Specific category link is active ONLY when that exact category is selected in the URL
    return currentCategory === linkCategory;
  }

  // 'All Products' link (/shop with no category):
  // Active ONLY when on /shop AND no category or 'all' is active
  return !currentCategory || currentCategory === 'all';
}

function DesktopNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams ? searchParams.get('category') : null;

  return (
    <div className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 text-[11px] xl:text-xs font-semibold uppercase tracking-wider text-brand-800 whitespace-nowrap">
      {NAV_LINKS.map(({ label, href }) => {
        const active = isLinkActive(href, pathname, currentCategory);
        return (
          <Link
            key={href}
            href={href}
            prefetch={true}
            className={[
              'px-2.5 xl:px-3.5 py-1.5 rounded-full transition-all duration-200 whitespace-nowrap',
              active
                ? 'bg-[#543c2f]/10 text-[#543c2f] ring-1 ring-[#543c2f]/30 shadow-xs'
                : 'hover:text-brand-950 hover:bg-[#543c2f]/8',
            ].join(' ')}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}

function MobileNavLinks({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams ? searchParams.get('category') : null;

  return (
    <div className="lg:hidden border-t border-brand-100 py-4 space-y-1 bg-white/98 rounded-b-2xl animate-fadeIn">
      {NAV_LINKS.map(({ label, href }) => {
        const active = isLinkActive(href, pathname, currentCategory);
        return (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={[
              'flex items-center px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-full transition-all',
              active
                ? 'bg-[#543c2f]/10 text-[#543c2f] ring-1 ring-[#543c2f]/30'
                : 'text-brand-900 hover:bg-brand-50',
            ].join(' ')}
          >
            {label}
          </Link>
        );
      })}
      <div className="pt-2 border-t border-brand-100 px-3 text-xs text-brand-600 flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-brand-500" />
        <span>Negombo, Sri Lanka • Cash on Delivery</span>
      </div>
    </div>
  );
}

export default function Navbar() {
  const router = useRouter();
  const { totalItems, setIsCartOpen } = useCart();
  const { customer, customerLogout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [storePhone, setStorePhone] = useState(DEFAULT_STORE_SETTINGS.phone);
  const [announcementText, setAnnouncementText] = useState(
    'Islandwide Cash on Delivery (COD) Available | Handcrafted in Negombo, Sri Lanka'
  );
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const syncSettings = () => {
      getStoreSettings().then((s) => {
        if (s.phone) setStorePhone(s.phone);
        if (s.announcementText) setAnnouncementText(s.announcementText);
      });
    };
    syncSettings();
    window.addEventListener('lola:store-updated', syncSettings);
    window.addEventListener('storage', syncSettings);
    function handleOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('lola:store-updated', syncSettings);
      window.removeEventListener('storage', syncSettings);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8E4DC] shadow-[0_2px_15px_-3px_rgba(45,30,23,0.04)] transition-all">
      {/* Top Notification Announcement Bar */}
      <div className="bg-[#22201E] text-[#F7F4EE] text-[11px] py-2 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#e7d8c3] animate-pulse" />
        <span>{announcementText}</span>
        <span className="hidden sm:inline-block text-[#6E6B65]">•</span>
        <span className="hidden sm:inline-flex items-center gap-1 text-[#e7d8c3]">
          <Phone className="w-3 h-3" /> {storePhone}
        </span>
      </div>

      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-brand-900 hover:text-brand-950 hover:bg-brand-100/50 transition-colors focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="block group">
              <div className="relative h-12 sm:h-14 w-28 sm:w-36 transition-transform duration-200 group-hover:scale-102">
                <Image
                  src="/logo.png"
                  alt="Lola Studio"
                  fill
                  sizes="(max-width: 640px) 112px, 144px"
                  className="object-contain object-left"
                  priority
                />
              </div>
            </Link>
          </div>

          {/* Desktop Nav Links (wrapped in Suspense for useSearchParams) */}
          <Suspense
            fallback={
              <div className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 text-[11px] xl:text-xs font-semibold uppercase tracking-wider text-brand-800 whitespace-nowrap">
                {NAV_LINKS.map(({ label, href }) => (
                  <Link key={href} href={href} className="px-2.5 xl:px-3.5 py-1.5 rounded-full hover:bg-[#543c2f]/8 whitespace-nowrap">
                    {label}
                  </Link>
                ))}
              </div>
            }
          >
            <DesktopNavLinks />
          </Suspense>

          {/* Right Action Controls: Search + Account + Cart */}
          <div className="flex items-center space-x-2.5 flex-shrink-0">
            {/* Search Input Box */}
            <form onSubmit={handleSearch} className="hidden md:flex relative items-center">
              <input
                type="text"
                placeholder="Search statues, holders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-36 lg:w-40 xl:w-48 text-xs bg-white/90 border border-brand-200/90 rounded-full py-2 pl-8 pr-3 text-brand-950 placeholder-brand-400 focus:outline-none focus:ring-1.5 focus:ring-brand-700 focus:bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all"
              />
              <Search className="w-3.5 h-3.5 text-brand-400 absolute left-3 pointer-events-none" />
            </form>

            {/* Customer Account Pill / Sign In */}
            {mounted && (
              <div className="relative" ref={accountRef}>
                {customer ? (
                  <>
                    <button
                      onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                      className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F4EDE1] border border-[#e7d8c3] text-xs font-semibold text-[#543c2f] hover:border-[#543c2f]/40 transition-all"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#543c2f] text-white flex items-center justify-center text-[11px] font-bold">
                        {(customer.name || 'L').trim()[0]?.toUpperCase()}
                      </span>
                      <span className="hidden sm:inline max-w-[90px] truncate">
                        {customer.name.split(' ')[0]}
                      </span>
                      <ChevronDown className="w-3 h-3" />
                    </button>

                    {accountMenuOpen && (
                      <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl border border-[#E8E4DC] shadow-lg py-1.5 z-50 text-xs">
                        <Link
                          href="/profile"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 px-3.5 py-2 text-[#22201E] hover:bg-[#FAF7F2] font-medium"
                        >
                          <User className="w-3.5 h-3.5 text-[#543c2f]" />
                          My Profile
                        </Link>
                        <Link
                          href="/profile?tab=orders"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2 px-3.5 py-2 text-[#22201E] hover:bg-[#FAF7F2] font-medium"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-[#543c2f]" />
                          Order History
                        </Link>
                        <div className="border-t border-[#E8E4DC] my-1" />
                        <button
                          onClick={() => {
                            setAccountMenuOpen(false);
                            customerLogout();
                          }}
                          className="w-full flex items-center gap-2 px-3.5 py-2 text-red-600 hover:bg-red-50 font-medium text-left"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Logout
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E8E4DC] bg-white hover:bg-[#F4EDE1]/60 text-xs font-semibold text-[#543c2f] transition-colors"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>
            )}

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 text-brand-900 hover:text-brand-950 hover:bg-brand-100/50 rounded-full transition-all focus:outline-none"
              aria-label="View Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-800 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="pb-3 md:hidden">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search statues, incense burners..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-white border border-brand-200 rounded-full py-2 pl-9 pr-4 text-brand-950 placeholder-brand-400 focus:outline-none focus:ring-1.5 focus:ring-brand-700"
            />
            <Search className="w-4 h-4 text-brand-400 absolute left-3 top-2.5 pointer-events-none" />
          </form>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <Suspense fallback={null}>
            <MobileNavLinks onClose={() => setMobileMenuOpen(false)} />
          </Suspense>
        )}
      </nav>
    </header>
  );
}
