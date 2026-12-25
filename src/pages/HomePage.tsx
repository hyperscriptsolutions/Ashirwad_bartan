import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { BRANDS, CATEGORIES } from '../data/categories';
import { FEATURED_REVIEWS, PRODUCTS } from '../data/products';
import { updatePageSEO } from '../utils/seo';
import { OptimizedPicture } from '../components/OptimizedPicture';
import { ReferenceProductCard } from '../components/ReferenceProductCard';
import { CountdownTimer } from '../components/CountdownTimer';
import { Reveal } from '../components/Reveal';
import { StarRating } from '../components/StarRating';
import { AutoMarquee } from '../components/AutoMarquee';
import { AutoCarousel } from '../components/AutoCarousel';
import { HeroBannerCarousel } from '../components/HeroBannerCarousel';

export const HomePage: React.FC = () => {
  const [catOffset, setCatOffset] = useState(0);
  const [dealOffset, setDealOffset] = useState(0);

  useEffect(() => {
    updatePageSEO({
      title: `${BUSINESS_CONFIG.name} | Stainless Steel, Copper, Brass & Modern Kitchenware in Bahadurgarh`,
      description:
        'Shop stainless steel, copper & brass utensils, pressure cookers, non-stick cookware, glassware, crockery, kitchen accessories, appliances & corporate gifting at Aashirwad Bartan & Kitchenware, Bahadurgarh.',
      path: '/',
    });
  }, []);

  const discountedProducts = PRODUCTS.filter((p) => p.mrp > p.price);
  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller || p.isFeatured).slice(0, 8);
  const visibleCatsCount = 4;
  const maxCatOffset = Math.max(0, CATEGORIES.length - visibleCatsCount);

  // Rotate categories smoothly sideways every 4s (pauses only when user steps manually)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setCatOffset((prev) => (prev >= maxCatOffset ? 0 : prev + 1));
    }, 4200);
    return () => window.clearInterval(id);
  }, [maxCatOffset]);

  // Rotate discounted deal cards every 4.8s
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setDealOffset((prev) => (prev + 1) % discountedProducts.length);
    }, 4800);
    return () => window.clearInterval(id);
  }, [discountedProducts.length]);

  const visibleDeals = [0, 1, 2].map(
    (step) => discountedProducts[(dealOffset + step) % discountedProducts.length]
  );

  const marqueeReviews = [
    ...FEATURED_REVIEWS,
    {
      id: 'fr4',
      author: 'Meenakshi Iyer',
      location: 'Bahadurgarh',
      rating: 5,
      quote:
        'The outer-lid steel pressure cooker locks effortlessly and cooks rice perfectly on induction. Honest pricing right on Jhajjar Road.',
      product: 'Heavy-Gauge Steel Pressure Cooker',
    },
    {
      id: 'fr5',
      author: 'Roshni Kapoor',
      location: 'Verified Buyer',
      rating: 5,
      quote:
        'Clear borosilicate carafe and bowls arrived super safely packed with zero scratches. Will definitely come back for crockery.',
      product: 'Borosilicate Glass Carafe & Bowl Set',
    },
    {
      id: 'fr6',
      author: 'Manish Dahiya',
      location: 'Bahadurgarh',
      rating: 5,
      quote:
        'Got a Prestige kettle and mixer combo with proper GST invoice and official warranty. Genuine products and courteous staff.',
      product: 'Electric Kettle & Mixer Grinder',
    },
  ];

  return (
    <div className="bg-[#F9FAF8] text-[#17201C]">
      {/* =================================================================
          1. CENTERED HERO SHOWCASE (Reference Structure + Uploaded Banners)
          ================================================================= */}
      <section className="relative overflow-hidden pt-8 pb-6 sm:pt-12 sm:pb-10">
        {/* Subtle curved dashed decorative path like reference */}
        <svg
          className="pointer-events-none absolute inset-x-0 top-10 -z-0 mx-auto h-64 w-full max-w-6xl opacity-45"
          viewBox="0 0 1200 240"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M-40 190 C 200 20, 420 220, 620 90 C 820 -20, 990 190, 1240 60"
            stroke="#C7D3C9"
            strokeWidth="1.5"
            strokeDasharray="6 8"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Centered Headline & Pill Button */}
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="hero-enter font-display text-3xl leading-[1.12] font-semibold tracking-tight text-[#17201C] sm:text-4xl lg:text-[46px]">
              Upgrade Your Kitchen, We Have Every Essential.
            </h1>
            <p className="hero-enter hero-enter-delay-1 mx-auto mt-2.5 max-w-xl text-sm text-[#56615B] sm:text-base">
              {BUSINESS_CONFIG.yearsInBusiness} years of trusted kitchenware at {BUSINESS_CONFIG.streetAddress}, {BUSINESS_CONFIG.city}.
            </p>
            <div className="hero-enter hero-enter-delay-2 mt-5 flex items-center justify-center gap-3">
              <Link
                to="/shop"
                className="btn-shimmer inline-flex h-11 items-center gap-2 rounded-full bg-[#17201C] px-7 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#587A5F] sm:text-sm"
              >
                View Products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/category/corporate-gifting"
                className="inline-flex h-11 items-center rounded-full border border-[#DCE4DD] bg-white px-5 text-xs font-semibold text-[#17201C] shadow-xs transition-colors hover:border-[#587A5F] hover:text-[#45624B] sm:text-sm"
              >
                Corporate Gifting
              </Link>
            </div>
          </div>

          {/* Showcase Stage with User's Uploaded Hero Banners + Floating Stat Pills */}
          <div className="relative mx-auto mt-7 max-w-5xl sm:mt-9">
            {/* Left Floating Stat Badge (matches reference +999 pill) */}
            <div className="absolute top-12 -left-4 z-20 hidden rounded-2xl border border-[#E6EBE6] bg-white px-4 py-2.5 shadow-[0_12px_30px_rgba(23,32,28,0.08)] lg:flex lg:items-center lg:gap-2.5">
              <div className="leading-tight">
                <p className="text-lg font-extrabold text-[#45624B]">+1,200</p>
                <p className="text-[10px] font-medium text-[#707C75]">Happy Families</p>
              </div>
            </div>

            {/* Right Floating Stat Badge (matches reference +400 pill) */}
            <div className="absolute top-28 -right-4 z-20 hidden rounded-2xl border border-[#E6EBE6] bg-white px-4 py-2.5 shadow-[0_12px_30px_rgba(23,32,28,0.08)] lg:flex lg:items-center lg:gap-2.5">
              <div className="leading-tight">
                <p className="text-lg font-extrabold text-[#D99B38]">14+</p>
                <p className="text-[10px] font-medium text-[#707C75]">Categories · 400+ Items</p>
              </div>
            </div>

            <HeroBannerCarousel />
          </div>
        </div>
      </section>

      {/* =================================================================
          2. SIGNATURE SAGE CATEGORY BAND WITH OVERLAPPING WHITE CARDS
          ================================================================= */}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-14 sm:px-6 sm:pt-8 lg:px-8">
        <div className="relative">
          {/* Colored rounded backdrop panel sitting behind top half of cards */}
          <div className="rounded-[28px] bg-[#587A5F] px-5 pt-6 pb-20 text-center shadow-[0_14px_34px_rgba(69,98,75,0.14)] sm:rounded-[34px] sm:px-8 sm:pt-7 sm:pb-24">
            <h2 className="font-display text-2xl font-medium text-white sm:text-3xl">
              Product Categories
            </h2>
          </div>

          {/* Overlapping crisp white category cards protruding cleanly below panel */}
          <div className="-mt-14 px-2 sm:-mt-16 sm:px-8">
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-5">
              {CATEGORIES.slice(catOffset, catOffset + visibleCatsCount).map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="group flex flex-col items-center rounded-2xl border border-[#E6EBE6] bg-white p-3 text-center shadow-[0_10px_28px_rgba(23,32,28,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(23,32,28,0.1)] sm:rounded-3xl sm:p-4"
                >
                  <div className="aspect-square w-full max-w-[132px] overflow-hidden rounded-2xl bg-[#F6F6F3]">
                    <OptimizedPicture
                      base={cat.imageBase}
                      alt={cat.alt}
                      widths={[400]}
                      sizes="132px"
                      width={132}
                      height={132}
                      imgClassName="product-card-img h-full w-full object-cover"
                    />
                  </div>
                  <h3 className="mt-3 font-sans text-xs font-semibold text-[#17201C] transition-colors group-hover:text-[#587A5F] sm:text-sm">
                    {cat.shortName}
                  </h3>
                </Link>
              ))}
            </div>

            {/* Reference-style centered mini arrow controls */}
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setCatOffset((prev) => (prev <= 0 ? maxCatOffset : prev - 1))}
                aria-label="Previous categories"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DCE4DD] bg-white text-[#17201C] shadow-xs hover:border-[#587A5F] hover:text-[#587A5F]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {[0, 3, 6, 10].map((pos) => {
                  const isNear = Math.abs(catOffset - pos) <= 1;
                  return (
                    <span
                      key={pos}
                      className={`h-1.5 rounded-full transition-all ${
                        isNear ? 'w-5 bg-[#587A5F]' : 'w-1.5 bg-[#CFD8D0]'
                      }`}
                    />
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setCatOffset((prev) => (prev >= maxCatOffset ? 0 : prev + 1))}
                aria-label="Next categories"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DCE4DD] bg-white text-[#17201C] shadow-xs hover:border-[#587A5F] hover:text-[#587A5F]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          3. DISCOUNTED PRODUCTS SPOTLIGHT WITH LIVE COUNTDOWN TIMER
          ================================================================= */}
      <section className="below-fold-section mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <Reveal>
          <div className="rounded-[32px] border border-[#E4EAE5] bg-[#EFF3F0] p-4 sm:p-6 lg:p-7">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
              {/* Highlight Timer Card (mirrors right green block in reference) */}
              <div className="flex flex-col items-center justify-between rounded-3xl bg-[#587A5F] p-6 text-center text-white shadow-[0_14px_30px_rgba(69,98,75,0.2)] lg:order-2 lg:col-span-3 lg:p-6">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                    <Sparkles className="h-3 w-3 text-[#E6C27E]" aria-hidden="true" />
                    Limited Offers
                  </span>
                  <h2 className="mt-4 font-display text-2xl leading-tight font-medium text-white">
                    Discounted Products
                  </h2>
                  <p className="mt-1.5 text-xs text-white/80">
                    Code <strong className="text-[#FFE09E]">WELCOME10</strong> for 10% extra
                  </p>
                </div>

                <div className="my-5 w-full">
                  <CountdownTimer />
                </div>

                <div className="flex w-full items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDealOffset(
                        (prev) => (prev - 1 + discountedProducts.length) % discountedProducts.length
                      )
                    }
                    aria-label="Previous discounted products"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <Link
                    to="/shop?sort=discount"
                    className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-white px-3 text-xs font-semibold text-[#45624B] hover:bg-[#FDF5E6]"
                  >
                    View All
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDealOffset((prev) => (prev + 1) % discountedProducts.length)}
                    aria-label="Next discounted products"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 3 Floating Product Deal Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:order-1 lg:col-span-9">
                {visibleDeals.map((product) => (
                  <ReferenceProductCard key={product.id} product={product} badgeTone="sage" />
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* =================================================================
          4. FEATURED SPOTLIGHT SPLIT (Reference Orange Backpack Band)
          ================================================================= */}
      <section className="below-fold-section mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Floating Product Visual over Warm Pastel Arch + Subtle Watermark */}
            <div className="relative flex items-center justify-center lg:col-span-6">
              <div className="relative w-full max-w-md rounded-t-[180px] rounded-b-[48px] bg-[#FDF1DC] px-6 pt-8 pb-6 sm:px-8 sm:pt-10 sm:pb-8">
                {/* Subtle giant background wordmark matching reference */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-5 text-center font-display text-5xl font-semibold tracking-widest text-[#E8C894]/45 uppercase select-none sm:text-6xl"
                >
                  Heritage
                </span>

                {/* Tiny decorative amber sparkles */}
                <span aria-hidden="true" className="absolute top-12 left-5 h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#D99B38]/80" />
                <span aria-hidden="true" className="absolute bottom-14 right-5 h-2 w-2 rounded-full bg-[#587A5F]/60" />

                <div className="relative z-10 overflow-hidden rounded-[32px] bg-[#F6F3EE] shadow-[0_20px_44px_rgba(184,107,62,0.18)]">
                  <OptimizedPicture
                    base="cat-copper-brass"
                    alt="Hand-hammered pure copper serving handi pot beside a brushed solid brass masala dabba"
                    widths={[400, 800]}
                    sizes="(max-width: 1024px) 90vw, 440px"
                    width={600}
                    height={600}
                    className="block h-full w-full"
                    imgClassName="product-card-img h-full w-full object-cover"
                  />
                </div>
                {/* Circular Heritage Stamp like reference */}
                <div className="absolute -top-2 -right-2 z-20 flex h-16 w-16 flex-col items-center justify-center rounded-full border-4 border-[#F9FAF8] bg-[#587A5F] text-center text-white shadow-md sm:h-20 sm:w-20">
                  <span className="text-xs leading-none font-extrabold sm:text-sm">99.7%</span>
                  <span className="mt-0.5 text-[9px] font-medium tracking-wide uppercase">Pure</span>
                </div>
              </div>
            </div>

            {/* Right Bold Editorial Spotlight Copy */}
            <div className="text-center lg:col-span-6 lg:text-left">
              <p className="text-sm font-semibold text-[#56615B]">Heritage Series</p>
              <h2 className="mt-1 font-display text-4xl leading-tight font-semibold tracking-tight text-[#B86B3E] sm:text-5xl">
                COPPER &amp; BRASS
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#56615B] sm:text-base lg:mx-0">
                Hand-hammered pure copper water bottles, steel-lined serving handis, and solid brass masala dabbas — curated at our Bahadurgarh store for daily wellness, weddings &amp; corporate gifting.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Link
                  to="/category/copper-utensils"
                  className="btn-shimmer inline-flex h-11 items-center gap-2 rounded-full bg-[#17201C] px-7 text-xs font-semibold text-white transition-colors hover:bg-[#587A5F] sm:text-sm"
                >
                  Shop Copper &amp; Brass
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/category/brass-utensils"
                  className="inline-flex h-11 items-center rounded-full border border-[#DCE4DD] bg-white px-5 text-xs font-semibold text-[#17201C] hover:border-[#B86B3E] hover:text-[#944F29] sm:text-sm"
                >
                  Brass Collection
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* =================================================================
          5. BEST-SELLING PRODUCTS CAROUSEL (Matches Reference 4-Card Row)
          ================================================================= */}
      <section className="below-fold-section mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-full bg-[#587A5F] px-3.5 py-1 text-xs font-semibold text-white">
              Best Sellers
            </span>
            <h2 className="font-display text-2xl font-medium text-[#17201C] sm:text-3xl">
              Popular Kitchenware
            </h2>
          </div>
          <Link
            to="/shop?sort=rating"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#45624B] hover:underline sm:text-sm"
          >
            See all products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <AutoCarousel label="Popular kitchenware carousel" intervalMs={3800}>
          {bestSellers.map((product) => (
            <ReferenceProductCard key={product.id} product={product} badgeTone="sage" />
          ))}
        </AutoCarousel>
      </section>

      {/* =================================================================
          6. TRUSTED BRANDS ROW (Matches Reference White Logo Cards Band)
          ================================================================= */}
      <section
        aria-label="Brands we carry"
        className="below-fold-section mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <p className="mb-4 text-center text-xs font-semibold tracking-[0.14em] text-[#56615B] uppercase">
          Trusted Brands
        </p>
        <div className="rounded-3xl border border-[#E4EAE5] bg-[#EFF3F0] px-2 py-6">
          <AutoMarquee duration={32} direction="right" gapClass="gap-4" label="Authorised brands" theme="light">
            {BRANDS.map((brand) => (
              <Link
                key={brand}
                to={`/shop?q=${encodeURIComponent(brand)}`}
                className="flex h-16 min-w-[155px] shrink-0 items-center justify-center rounded-2xl border border-[#E6EBE6] bg-white px-6 font-display text-lg font-semibold text-[#17201C] shadow-[0_4px_14px_rgba(23,32,28,0.04)] transition-all hover:border-[#587A5F] hover:text-[#45624B]"
              >
                {brand}
              </Link>
            ))}
          </AutoMarquee>
        </div>
      </section>

      {/* =================================================================
          7. AUTO-SCROLLING VERIFIED CUSTOMER REVIEWS
          ================================================================= */}
      <section className="below-fold-section mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 text-center">
          <div className="mb-2 inline-flex justify-center">
            <StarRating rating={4.9} count={520} size="md" />
          </div>
          <h2 className="font-display text-2xl font-medium text-[#17201C] sm:text-3xl">
            Loved by families in {BUSINESS_CONFIG.city}
          </h2>
        </div>

        <AutoMarquee duration={46} gapClass="gap-5" label="Customer reviews carousel" theme="light">
          {marqueeReviews.map((rev) => (
            <blockquote
              key={rev.id}
              className="flex w-[300px] shrink-0 flex-col rounded-3xl border border-[#E6EBE6] bg-white p-6 shadow-[0_6px_20px_rgba(23,32,28,0.04)] sm:w-[350px]"
            >
              <StarRating rating={rev.rating} showValue={false} size="sm" />
              <p className="mt-3.5 flex-1 text-sm leading-relaxed text-[#17201C]">
                “{rev.quote}”
              </p>
              <footer className="mt-4 border-t border-[#E6EBE6] pt-3">
                <p className="text-sm font-semibold text-[#17201C]">{rev.author}</p>
                <p className="text-xs text-[#707C75]">
                  {rev.location} · {rev.product}
                </p>
              </footer>
            </blockquote>
          ))}
        </AutoMarquee>
      </section>

      {/* =================================================================
          8. COMPACT LOCAL SHOWROOM CTA (Bahadurgarh Verified Data)
          ================================================================= */}
      <section className="below-fold-section mx-auto max-w-6xl px-4 pt-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-6 rounded-[32px] border border-[#DCE4DD] bg-[#ECF2ED] p-7 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-semibold tracking-wider text-[#45624B] uppercase">
                Owner: {BUSINESS_CONFIG.ownerName} · GSTIN: {BUSINESS_CONFIG.gstNumber}
              </span>
              <h2 className="mt-3 font-display text-2xl font-medium text-[#17201C] sm:text-3xl">
                Visit our {BUSINESS_CONFIG.city} showroom.
              </h2>
              <div className="mt-4 flex flex-col gap-2 text-sm text-[#17201C] sm:flex-row sm:flex-wrap sm:gap-x-6">
                <a
                  href={BUSINESS_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#45624B] hover:underline"
                >
                  <MapPin className="h-4 w-4 text-[#587A5F]" aria-hidden="true" />
                  {BUSINESS_CONFIG.fullAddress}
                </a>
                <span className="inline-flex items-center gap-2 text-[#56615B]">
                  <Clock className="h-4 w-4 text-[#587A5F]" aria-hidden="true" />
                  {BUSINESS_CONFIG.hoursShort}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row lg:col-span-5 lg:flex-col lg:items-end">
              <a
                href={`tel:${BUSINESS_CONFIG.phoneHref}`}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#587A5F] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#45624B] sm:text-sm lg:w-64"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call {BUSINESS_CONFIG.phoneDisplay}
              </a>
              <a
                href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=Hello%20Aashirwad%20Bartan%2C%20I%20would%20like%20help%20choosing%20cookware.`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#17201C]/15 bg-white px-6 text-xs font-semibold text-[#17201C] hover:border-[#587A5F] hover:text-[#45624B] sm:text-sm lg:w-64"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
