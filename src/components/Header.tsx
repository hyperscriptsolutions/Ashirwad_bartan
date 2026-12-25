import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { CATEGORIES, CATEGORY_GROUPS } from '../data/categories';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

export const Header: React.FC = () => {
  const { cartCount, wishlist, setCartDrawerOpen, setSearchOpen } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const location = useLocation();

  useEffect(() => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    if (mobileMenuOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileMenuOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileMenuOpen]);

  // Close mega menu on Escape or outside focus/click
  useEffect(() => {
    if (!megaOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [megaOpen]);

  const handleMegaEnter = () => {
    if (window.matchMedia('(hover: hover)').matches) {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      setMegaOpen(true);
    }
  };

  const handleMegaLeave = () => {
    if (window.matchMedia('(hover: hover)').matches) {
      closeTimerRef.current = window.setTimeout(() => setMegaOpen(false), 140);
    }
  };

  return (
    <>
      {/* Subtle Airy Top Announcement Bar (replaces heavy black bar) */}
      <div className="border-b border-[#E6EBE6] bg-[#ECF2ED] px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-[#39513E] sm:text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 sm:justify-between">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#587A5F]" aria-hidden="true" />
            Free local delivery above ₹{BUSINESS_CONFIG.freeDeliveryThreshold} · Code{' '}
            <strong className="text-[#17201C]">WELCOME10</strong> for 10% off
          </span>
          <a
            href={`tel:${BUSINESS_CONFIG.phoneHref}`}
            className="hidden items-center gap-1.5 text-[#45624B] transition-colors hover:text-[#17201C] sm:inline-flex"
          >
            <Phone className="h-3 w-3" aria-hidden="true" />
            {BUSINESS_CONFIG.phoneDisplay} · {BUSINESS_CONFIG.hoursShort}
          </a>
        </div>
      </div>

      {/* Main Sticky Crisp White Header */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? 'border-[#E3E7E3] bg-white/95 shadow-[0_6px_24px_rgba(23,32,28,0.05)] backdrop-blur-md'
            : 'border-[#E6EBE6]/80 bg-white'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#1F1C18] hover:bg-[#EAE5DC]/60 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="group flex items-center gap-2.5" aria-label={BUSINESS_CONFIG.name}>
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#587A5F] text-white shadow-xs transition-transform group-hover:scale-105"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 11h14v3a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-3Z" />
                  <path d="M3 11h18" />
                  <path d="M9 7h6" />
                </svg>
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-lg font-semibold tracking-tight text-[#17201C] sm:text-xl">
                  Aashirwad
                </span>
                <span className="mt-0.5 text-[10px] font-medium tracking-[0.14em] text-[#587A5F] uppercase">
                  Bartan &amp; Kitchenware
                </span>
              </span>
            </Link>
          </div>

          {/* Center: Desktop Semantic Navigation with Mega-Menu */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#F3F0EA] text-[#1F1C18]' : 'text-[#5C554C] hover:text-[#1F1C18]'
                }`
              }
            >
              Home
            </NavLink>

            {/* Mega Menu Trigger */}
            <div
              ref={megaRef}
              className="relative"
              onMouseEnter={handleMegaEnter}
              onMouseLeave={handleMegaLeave}
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-controls="categories-mega-menu"
                onClick={() => setMegaOpen((o) => !o)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  megaOpen || location.pathname.startsWith('/category')
                    ? 'bg-[#F3F0EA] text-[#1F1C18]'
                    : 'text-[#5C554C] hover:text-[#1F1C18]'
                }`}
              >
                Categories
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${megaOpen ? 'rotate-180 text-[#944F29]' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {megaOpen && (
                <div
                  id="categories-mega-menu"
                  className="mega-panel-bridge fixed inset-x-0 top-[104px] z-50 mx-auto max-w-6xl px-6"
                >
                  <div className="overflow-hidden rounded-3xl border border-[#E4DFD6] bg-white shadow-[0_24px_60px_rgba(31,28,24,0.12)]">
                    <div className="grid grid-cols-[1fr_256px]">
                      {/* All 14 Categories Organized into 4 Clean Groups */}
                      <div className="grid grid-cols-4 gap-5 p-6">
                        {CATEGORY_GROUPS.map((groupName) => (
                          <div key={groupName}>
                            <p className="mb-3 border-b border-[#EAE5DC] pb-2 text-[11px] font-semibold tracking-[0.12em] text-[#944F29] uppercase">
                              {groupName}
                            </p>
                            <ul className="space-y-2">
                              {CATEGORIES.filter((c) => c.group === groupName).map((cat) => (
                                <li key={cat.slug}>
                                  <Link
                                    to={`/category/${cat.slug}`}
                                    className="group/cat flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-[#FAF9F6]"
                                  >
                                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[#F6F3EE]">
                                      <OptimizedPicture
                                        base={cat.imageBase}
                                        alt={cat.alt}
                                        widths={[400]}
                                        sizes="36px"
                                        width={36}
                                        height={36}
                                        priority="low"
                                      />
                                    </div>
                                    <span className="text-xs leading-snug font-semibold text-[#1F1C18] group-hover/cat:text-[#944F29]">
                                      {cat.name}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {/* Featured Corporate & Wedding Gifting Rail */}
                      <div className="flex flex-col justify-between bg-[#F6ECE4] p-6">
                        <div>
                          <span className="inline-block rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#944F29] uppercase">
                            Bahadurgarh Store
                          </span>
                          <h2 className="mt-3 font-display text-xl leading-snug text-[#1F1C18]">
                            Corporate Gifting &amp; Bulk Orders
                          </h2>
                          <p className="mt-2 text-xs leading-relaxed text-[#5C554C]">
                            Custom steel, copper, flask &amp; crockery gift sets with GST billing ({BUSINESS_CONFIG.gstNumber}).
                          </p>
                        </div>
                        <div className="mt-6 space-y-2">
                          <Link
                            to="/category/corporate-gifting"
                            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#1F1C18] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#944F29]"
                          >
                            Corporate Gifting
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <Link
                            to="/shop"
                            className="inline-flex h-9 w-full items-center justify-center rounded-full border border-[#1F1C18]/15 bg-white text-xs font-semibold text-[#1F1C18] hover:border-[#B86B3E]"
                          >
                            View All 14 Categories
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/shop"
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#F3F0EA] text-[#1F1C18]' : 'text-[#5C554C] hover:text-[#1F1C18]'
                }`
              }
            >
              Shop All
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#F3F0EA] text-[#1F1C18]' : 'text-[#5C554C] hover:text-[#1F1C18]'
                }`
              }
            >
              Our Story
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#ECF2ED] text-[#17201C]' : 'text-[#56615B] hover:text-[#17201C]'
                }`
              }
            >
              Showroom
            </NavLink>

            <NavLink
              to="/returns-policy"
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#ECF2ED] text-[#17201C]' : 'text-[#56615B] hover:text-[#17201C]'
                }`
              }
            >
              Return Policy
            </NavLink>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search cookware"
              className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-transparent px-2.5 text-[#1F1C18] transition-colors hover:bg-[#EAE5DC]/60 sm:border-[#E4DFD6] sm:bg-white sm:px-3.5"
            >
              <Search className="h-4 w-4 text-[#5C554C]" aria-hidden="true" />
              <span className="hidden text-xs font-medium text-[#787065] sm:inline">Search...</span>
            </button>

            <Link
              to="/shop?wishlist=true"
              aria-label={`Wishlist (${wishlist.length} saved)`}
              className="relative hidden h-10 w-10 items-center justify-center rounded-full text-[#1F1C18] transition-colors hover:bg-[#EAE5DC]/60 sm:flex"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C69B4B] px-1 text-[10px] font-bold text-[#1F1C18]">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Open cart (${cartCount} items)`}
              className="relative inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#587A5F] px-4 text-white shadow-xs transition-colors hover:bg-[#45624B]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden text-xs font-semibold sm:inline">My Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-[#45624B]">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer using native <dialog> */}
      <dialog
        ref={mobileDialogRef}
        aria-labelledby="mobile-menu-title"
        closedby="any"
        onClose={() => setMobileMenuOpen(false)}
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) setMobileMenuOpen(false);
        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-dvh w-[min(86vw,340px)] border-0 bg-[#FAF9F6] p-0 text-[#1F1C18] shadow-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-[#E4DFD6] bg-white px-5 py-4">
            <h1 id="mobile-menu-title" className="font-display text-xl font-medium">
              Aashirwad
            </h1>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#5C554C] hover:bg-[#F3F0EA]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-4">
            <ul className="space-y-1">
              <li>
                <Link
                  to="/"
                  className="block rounded-xl px-3 py-2.5 text-base font-medium text-[#1F1C18] hover:bg-[#F3F0EA]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="block rounded-xl px-3 py-2.5 text-base font-medium text-[#1F1C18] hover:bg-[#F3F0EA]"
                >
                  Shop All Products
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  aria-expanded={mobileCatsOpen}
                  onClick={() => setMobileCatsOpen((o) => !o)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-base font-medium text-[#1F1C18] hover:bg-[#F3F0EA]"
                >
                  Categories
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${mobileCatsOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {mobileCatsOpen && (
                  <ul className="mt-1 space-y-1 pl-2">
                    {CATEGORIES.map((cat) => (
                      <li key={cat.slug}>
                        <Link
                          to={`/category/${cat.slug}`}
                          className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm text-[#5C554C] hover:bg-[#F3F0EA] hover:text-[#1F1C18]"
                        >
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F6F3EE]">
                            <OptimizedPicture
                              base={cat.imageBase}
                              alt={cat.alt}
                              widths={[400]}
                              sizes="40px"
                              width={40}
                              height={40}
                              priority="low"
                            />
                          </div>
                          <span className="font-medium">{cat.shortName}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
              <li>
                <Link
                  to="/shop?combo=true"
                  className="block rounded-xl px-3 py-2.5 text-base font-medium text-[#944F29] hover:bg-[#F6ECE4]"
                >
                  Wedding &amp; Gift Combos
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="block rounded-xl px-3 py-2.5 text-base font-medium text-[#1F1C18] hover:bg-[#F3F0EA]"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="block rounded-xl px-3 py-2.5 text-base font-medium text-[#1F1C18] hover:bg-[#F3F0EA]"
                >
                  Visit Showroom
                </Link>
              </li>
            </ul>
          </nav>

          <div className="border-t border-[#E4DFD6] bg-white p-5 text-xs text-[#5C554C]">
            <p className="font-semibold text-[#1F1C18]">{BUSINESS_CONFIG.name}</p>
            <p className="mt-1">{BUSINESS_CONFIG.hoursShort}</p>
            <a
              href={`tel:${BUSINESS_CONFIG.phoneHref}`}
              className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#1F1C18] text-xs font-semibold text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              Call {BUSINESS_CONFIG.phoneDisplay}
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
};
