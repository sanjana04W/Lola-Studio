'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/layout/CartDrawer';
import ZenBackgroundAnimation from '@/components/layout/ZenBackgroundAnimation';

/**
 * StoreLayoutWrapper
 * Selectively renders storefront chrome (Navbar, Footer, CartDrawer, Background Animation)
 * only on customer-facing pages, completely omitting them in the Admin portal (/admin/*).
 */
export default function StoreLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return <main className="flex-1 min-h-screen flex flex-col">{children}</main>;
  }

  return (
    <>
      <ZenBackgroundAnimation />
      <Navbar />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
