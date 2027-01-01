'use client';

import React, { Suspense, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { StoreProvider } from '@/context/StoreContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { SearchOverlay } from '@/components/SearchOverlay';
import { Toast } from '@/components/Toast';

const ScrollToTop: React.FC = () => {
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <StoreProvider>
      <Suspense fallback={null}>
        <ScrollToTop />
      </Suspense>
      <div className="flex min-h-dvh flex-col bg-[#F8F5F0]">
        <a
          href="#main-content"
          className="visually-hidden fixed top-2 left-2 z-50 rounded-full bg-[#333333] px-4 py-2 text-xs font-semibold text-white"
        >
          Skip to main content
        </a>
        <Suspense fallback={<div className="h-[118px] bg-white" />}>
          <Header />
        </Suspense>
        <main id="main-content" className="flex-1">
          <Suspense
            fallback={
              <div className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4 py-16">
                <div
                  className="h-8 w-8 animate-spin rounded-full border-2 border-[#E5DED4] border-t-[#8B1E2D]"
                  aria-label="Loading page"
                />
              </div>
            }
          >
            {children}
          </Suspense>
        </main>
        <Footer />
        <CartDrawer />
        <SearchOverlay />
        <Toast />
      </div>
    </StoreProvider>
  );
};
