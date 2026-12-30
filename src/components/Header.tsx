import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  Tag,
  User,
  X,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { BRANDS, CATEGORIES } from '../data/categories';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

interface NavMenuConfig {
  id: string;
  label: string;
  items: { label: string; to: string; sub?: string }[];
}

const NAV_DROPDOWNS: NavMenuConfig[] = [
  {
    id: 'cookware',
    label: 'Cookware',
    items: [
      { label: 'Stainless Steel Utensils', to: '/category/stainless-steel-utensils', sub: 'Tri-ply & heavy gauge' },
      { label: 'Copper Utensils', to: '/category/copper-utensils', sub: 'Pure hammered copper' },
      { label: 'Brass Utensils', to: '/category/brass-utensils', sub: 'Heirloom masala boxes & urlis' },
      { label: 'Aluminium Cookware', to: '/category/aluminium-cookware', sub: 'Thick-gauge everyday pots' },
      { label: 'Non-Stick Cookware', to: '/category/non-stick-cookware', sub: 'PFAS-free ceramic pans' },
      { label: 'Pressure Cookers', to: '/category/pressure-cookers', sub: 'ISI-certified family cookers' },
    ],
  },
  {
    id: 'dining',
    label: 'Dining',
    items: [
      { label: 'Dinner Sets & Thalis', to: '/category/dinner-sets', sub: 'Heavy steel & brass-rim sets' },
      { label: 'Glassware', to: '/category/glassware', sub: 'Borosilicate carafes & bowls' },
      { label: 'Crockery', to: '/category/crockery', sub: 'Stoneware plates & tea sets' },
    ],
  },
  {
    id: 'storage',
    label: 'Storage',
    items: [
      { label: 'Plastic Products', to: '/category/plastic-products', sub: 'BPA-free airtight pantry jars' },
      { label: 'Kitchen Accessories', to: '/category/kitchen-accessories', sub: 'Tools, ladles & organizers' },
    ],
  },
  {
    id: 'bottles',
    label: 'Bottles & Flasks',
    items: [
      { label: 'Water Bottles & Flasks', to: '/category/water-bottles-flasks', sub: 'Insulated steel & casseroles' },
      { label: 'Copper Bottles & Tumblers', to: '/category/copper-utensils', sub: 'Pure Ayurvedic hydration' },
    ],
  },
  {
    id: 'appliances',
    label: 'Appliances',
    items: [
      { label: 'Kitchen Appliances', to: '/category/kitchen-appliances', sub: 'Kettles & mixer grinders' },
    ],
  },
  {
    id: 'brands',
    label: 'Brands',
    items: BRANDS.map((brand) => ({
      label: brand,
      to: `/shop?q=${encodeURIComponent(brand)}`,
    })),
  },
];

export const Header: React.FC = () => {
  const { cartCount, setCartDrawerOpen, setSearchOpen, showToast } = useStore();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(true);
  const [loginOpen, setLoginOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loginPhone, setLoginPhone] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const navBarRef = useRef<HTMLDivElement>(null);
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const loginDialogRef = useRef<HTMLDialogElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpenMenu(null);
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
    if (mobileMenuOpen && !dialog.open) dialog.showModal();
    else if (!mobileMenuOpen && dialog.open) dialog.close();
  }, [mobileMenuOpen]);

  useEffect(() => {
    const dialog = loginDialogRef.current;
    if (!dialog) return;
    if (loginOpen && !dialog.open) dialog.showModal();
    else if (!loginOpen && dialog.open) dialog.close();
  }, [loginOpen]);

  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navBarRef.current && !navBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [openMenu]);

  const handleMenuEnter = (id: string) => {
    if (window.matchMedia('(hover: hover)').matches) {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      setOpenMenu(id);
    }
  };

  const handleMenuLeave = () => {
    if (window.matchMedia('(hover: hover)').matches) {
      closeTimerRef.current = window.setTimeout(() => setOpenMenu(null), 140);
    }
  };

  const handleInlineSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginOpen(false);
    setLoginPhone('');
    showToast('Welcome! Demo sign-in noted — checkout works directly as a guest.');
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_8px_24px_rgba(51,51,51,0.12)]' : ''
        }`}
      >
        {/* TIER 1: Ivory / White Brand, Search Bar, Login & Cart */}
        <div className="border-b border-[#E5DED4] bg-white">
          <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:h-[82px] sm:px-6 lg:px-8">
            {/* Left: Mobile Menu Trigger + Wordmark */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#333333] hover:bg-[#F8F5F0] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link to="/" className="flex flex-col leading-none" aria-label={BUSINESS_CONFIG.name}>
                <span className="font-display text-2xl font-semibold tracking-[0.04em] text-[#8B1E2D] sm:text-[28px]">
                  AASHIRWAD
                </span>
                <span className="mt-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#333333] sm:text-[11px]">
                  Bartan &amp; Kitchenware
                </span>
              </Link>
            </div>

            {/* Center: Wide Pill Search Bar (Desktop & Tablet) */}
            <form
              onSubmit={handleInlineSearch}
              role="search"
              className="relative hidden max-w-xl flex-1 md:block"
            >
              <label htmlFor="header-search-input" className="visually-hidden">
                Search for cookware, bottles, storage
              </label>
              <input
                id="header-search-input"
                type="search"
                enterKeyHint="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for cookware, bottles, storage..."
                className="h-11 w-full rounded-full border border-[#E2DAD0] bg-[#F8F5F0] pr-12 pl-5 text-sm text-[#333333] placeholder:text-[#78716A] focus:border-[#8B1E2D] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#333333] transition-colors hover:bg-[#8B1E2D]/10 hover:text-[#8B1E2D]"
              >
                <Search className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </form>

            {/* Right: Mobile Search Icon, Login & Cart */}
            <div className="flex items-center gap-2 sm:gap-5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open search"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#333333] hover:bg-[#F8F5F0] md:hidden"
              >
                <Search className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="hidden cursor-pointer items-center gap-2 rounded-full px-2 py-1.5 text-sm font-medium text-[#333333] transition-colors hover:text-[#8B1E2D] sm:inline-flex"
              >
                <User className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
                <span>Login</span>
              </button>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label={`Open cart (${cartCount} items)`}
                className="relative inline-flex cursor-pointer flex-col items-center justify-center rounded-xl px-2 py-1 text-[#333333] transition-colors hover:text-[#8B1E2D]"
              >
                <ShoppingCart className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                <span className="mt-0.5 text-[10px] font-semibold leading-none">Cart</span>
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#8B1E2D] px-1 text-[10px] font-bold text-white shadow-xs">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* TIER 2: Solid Burgundy Red (#8B1E2D) Category Navigation Bar */}
        <div ref={navBarRef} className="hidden bg-[#8B1E2D] lg:block">
          <nav
            aria-label="Primary"
            className="mx-auto flex h-12 max-w-7xl items-center justify-center gap-1 px-6 xl:gap-3"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors ${
                  isActive ? 'bg-white/15' : 'hover:bg-white/10'
                }`
              }
            >
              Home
            </NavLink>

            {NAV_DROPDOWNS.slice(0, 5).map((menu) => {
              const isOpen = openMenu === menu.id;
              return (
                <div
                  key={menu.id}
                  className="relative"
                  onMouseEnter={() => handleMenuEnter(menu.id)}
                  onMouseLeave={handleMenuLeave}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMenu(isOpen ? null : menu.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors ${
                      isOpen ? 'bg-white/15' : 'hover:bg-white/10'
                    }`}
                  >
                    {menu.label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 opacity-85 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="mega-panel-bridge absolute top-full left-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-[#E5DED4] bg-white p-2 shadow-[0_18px_45px_rgba(51,51,51,0.16)]">
                      <ul className="space-y-0.5">
                        {menu.items.map((item) => (
                          <li key={item.label}>
                            <Link
                              to={item.to}
                              className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#F8F5F0]"
                            >
                              <span className="block text-sm font-semibold text-[#333333] hover:text-[#8B1E2D]">
                                {item.label}
                              </span>
                              {item.sub && (
                                <span className="block text-[11px] text-[#78716A]">{item.sub}</span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}

            <NavLink
              to="/category/corporate-gifting"
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors ${
                  isActive ? 'bg-white/15' : 'hover:bg-white/10'
                }`
              }
            >
              Gifting
            </NavLink>

            {/* Brands Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => handleMenuEnter('brands')}
              onMouseLeave={handleMenuLeave}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'brands'}
                onClick={() => setOpenMenu(openMenu === 'brands' ? null : 'brands')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors ${
                  openMenu === 'brands' ? 'bg-white/15' : 'hover:bg-white/10'
                }`}
              >
                Brands
                <ChevronDown
                  className={`h-3.5 w-3.5 opacity-85 transition-transform duration-150 ${
                    openMenu === 'brands' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === 'brands' && (
                <div className="mega-panel-bridge absolute top-full right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-[#E5DED4] bg-white p-2 shadow-[0_18px_45px_rgba(51,51,51,0.16)]">
                  <ul className="grid grid-cols-1 gap-0.5">
                    {NAV_DROPDOWNS.find((m) => m.id === 'brands')!.items.map((item) => (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          className="block rounded-xl px-3.5 py-2 text-sm font-medium text-[#333333] transition-colors hover:bg-[#F6EAEC] hover:text-[#8B1E2D]"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <Link
              to="/shop?sort=discount"
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-[#FFE8B6] transition-colors hover:bg-white/10 hover:text-white"
            >
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Offers
            </Link>
          </nav>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        aria-labelledby="mobile-menu-title"
        closedby="any"
        onClose={() => setMobileMenuOpen(false)}
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) setMobileMenuOpen(false);
        }}
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-dvh w-[min(86vw,340px)] border-0 bg-[#F8F5F0] p-0 text-[#333333] shadow-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between bg-[#8B1E2D] px-5 py-4 text-white">
            <h1 id="mobile-menu-title" className="font-display text-xl font-semibold tracking-wide">
              AASHIRWAD
            </h1>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white hover:bg-white/15"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-4">
            <ul className="space-y-1">
              <li>
                <Link to="/" className="block rounded-xl px-3 py-2.5 text-base font-medium hover:bg-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="block rounded-xl px-3 py-2.5 text-base font-medium hover:bg-white">
                  Shop All Products
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  aria-expanded={mobileCatsOpen}
                  onClick={() => setMobileCatsOpen((o) => !o)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-base font-medium hover:bg-white"
                >
                  All 14 Categories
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
                          className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm text-[#5F5A54] hover:bg-white hover:text-[#8B1E2D]"
                        >
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white">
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
                          <span className="font-medium">{cat.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
              <li>
                <Link to="/shop?sort=discount" className="block rounded-xl px-3 py-2.5 text-base font-semibold text-[#8B1E2D] hover:bg-white">
                  Offers &amp; Combos
                </Link>
              </li>
              <li>
                <Link to="/about" className="block rounded-xl px-3 py-2.5 text-base font-medium hover:bg-white">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/contact" className="block rounded-xl px-3 py-2.5 text-base font-medium hover:bg-white">
                  Showroom &amp; Contact
                </Link>
              </li>
              <li>
                <Link to="/returns-policy" className="block rounded-xl px-3 py-2.5 text-base font-medium hover:bg-white">
                  Return &amp; Refund Policy
                </Link>
              </li>
            </ul>
          </nav>

          <div className="border-t border-[#E5DED4] bg-white p-5 text-xs text-[#5F5A54]">
            <p className="font-semibold text-[#333333]">{BUSINESS_CONFIG.name}</p>
            <p className="mt-1">{BUSINESS_CONFIG.streetAddress}, {BUSINESS_CONFIG.city}</p>
            <a
              href={`tel:${BUSINESS_CONFIG.phoneHref}`}
              className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#8B1E2D] text-xs font-semibold text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              Call {BUSINESS_CONFIG.phoneDisplay}
            </a>
          </div>
        </div>
      </dialog>

      {/* Lightweight Login Modal (Demo Preview) */}
      <dialog
        ref={loginDialogRef}
        aria-labelledby="login-modal-title"
        closedby="any"
        onClose={() => setLoginOpen(false)}
        onClick={(e) => {
          if (e.target === loginDialogRef.current) setLoginOpen(false);
        }}
        className="lightbox-dialog m-auto w-[min(92vw,400px)] overflow-hidden rounded-3xl border border-[#E5DED4] bg-white p-0 text-[#333333] shadow-2xl"
      >
        <div className="p-6">
          <div className="flex items-center justify-between">
            <h1 id="login-modal-title" className="font-display text-2xl font-medium text-[#8B1E2D]">
              Welcome Back
            </h1>
            <button
              type="button"
              onClick={() => setLoginOpen(false)}
              aria-label="Close login"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#5F5A54] hover:bg-[#F8F5F0]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-xs text-[#5F5A54]">
            Sign in with your mobile number to track orders &amp; save your kitchen wishlist.
          </p>
          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="login-phone" className="mb-1 block text-xs font-semibold text-[#333333]">
                Mobile Number
              </label>
              <input
                id="login-phone"
                type="tel"
                required
                pattern="(\+91[\-\s]?)?[6-9]\d{9}"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="9253888999"
                className="h-11 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3.5 text-sm focus:border-[#8B1E2D] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-11 w-full cursor-pointer rounded-full bg-[#8B1E2D] text-sm font-semibold text-white transition-colors hover:bg-[#6B1622]"
            >
              Continue (Demo)
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
};
