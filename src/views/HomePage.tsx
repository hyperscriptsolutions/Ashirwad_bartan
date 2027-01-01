'use client';
import React, { useEffect, useState } from 'react';
import { Link } from '@/lib/router';
import {
  ArrowRight,
  Award,
  ChevronDown,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { FEATURED_REVIEWS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { updatePageSEO } from '../utils/seo';
import { OptimizedPicture } from '../components/OptimizedPicture';
import { ReferenceProductCard } from '../components/ReferenceProductCard';
import { Reveal } from '../components/Reveal';
import { StarRating } from '../components/StarRating';
import { AutoMarquee } from '../components/AutoMarquee';
import { AutoCarousel } from '../components/AutoCarousel';
import { HeroBannerCarousel } from '../components/HeroBannerCarousel';

const TRUST_ITEMS = [
  { icon: Truck, title: 'Pan India Delivery', sub: 'Across 29,000+ pincodes' },
  { icon: ShieldCheck, title: '100% Genuine', sub: 'Branded Products' },
  { icon: CreditCard, title: 'Secure Payments', sub: 'UPI, Cards, Net Banking' },
  { icon: Store, title: 'Trusted Store', sub: 'Based in Bahadurgarh, Haryana' },
];

const MATERIAL_COLLECTIONS = [
  {
    title: 'Tri-Ply Stainless Steel',
    subtitle: 'Even heat spread · Gas & Induction ready',
    cta: 'Shop Steel',
    to: '/category/stainless-steel-utensils',
    imageBase: 'cat-stainless-steel',
    alt: 'Heavy-gauge tri-ply stainless steel cookware set',
  },
  {
    title: 'Pure Copper & Solid Brass',
    subtitle: 'Ayurvedic hydration & festive serveware',
    cta: 'Shop Heritage Metals',
    to: '/category/copper-utensils',
    imageBase: 'cat-copper-brass',
    alt: 'Hammered pure copper handi and brushed brass masala dabba',
  },
  {
    title: 'Glassware & Crockery',
    subtitle: 'Clear borosilicate & matte stoneware dining',
    cta: 'Shop Dining',
    to: '/category/glassware',
    imageBase: 'cat-glassware',
    alt: 'Clear borosilicate glass water carafe, tumblers, and serving bowls',
  },
];

const CARE_GUIDES = [
  {
    tag: 'Buying Guide',
    title: 'Tri-Ply Steel vs. Ceramic Non-Stick: Which Should You Pick?',
    summary:
      'Use heavy tri-ply steel for everyday tadkas, gravies, and deep frying; pair it with a PFAS-free ceramic frypan for low-oil cheelas and dosas.',
    to: '/category/non-stick-cookware',
    linkLabel: 'Compare Cookware',
  },
  {
    tag: 'Pressure Cookers',
    title: 'Choosing the Right Cooker Capacity for Your Family',
    summary:
      '3 Litre suits couples and small families (2–4 members), 5 Litre is the Indian everyday sweet spot (5–7 members), and 6.5 L+ handles festive cooking.',
    to: '/category/pressure-cookers',
    linkLabel: 'Browse Cookers',
  },
  {
    tag: 'Care Tip',
    title: 'Keep Copper & Brass Glowing Without Harsh Chemicals',
    summary:
      'Hand wash with mild soap and dry immediately. Once a week, rub gently with lemon juice and a pinch of salt to restore natural metallic warmth.',
    to: '/category/brass-utensils',
    linkLabel: 'Explore Brass & Copper',
  },
];

const HOME_FAQS = [
  {
    q: 'Do you offer GST invoices for corporate & bulk gifting orders?',
    a: `Yes. Every order includes a GST-inclusive tax invoice under GSTIN ${BUSINESS_CONFIG.gstNumber}. For bulk corporate hampers, wedding trousseaus, or custom packaging (10+ sets), message us on WhatsApp at ${BUSINESS_CONFIG.phoneDisplay}.`,
  },
  {
    q: 'Which payment methods are supported?',
    a: 'We support UPI (Google Pay, PhonePe, Paytm, BHIM), RuPay / Visa / Mastercard Credit & Debit Cards, Net Banking across major Indian banks, and Cash on Delivery / Pay at Store options.',
  },
  {
    q: 'Where is your showroom located and can I pick up orders?',
    a: `Our showroom is at ${BUSINESS_CONFIG.fullAddress}. You can inspect cookware weight and finish in person or choose Free Showroom Pickup during checkout.`,
  },
  {
    q: 'What is your Return & Refund Policy?',
    a: 'We do not offer general returns or exchanges. Returns and refunds apply only if a delivered item is defective or not the product you ordered — a continuous Open-Box Video is mandatory and the complaint must be raised within 24 hours of delivery. Approved refunds are initiated within 24 hrs and credited in 72 hrs after receipt.',
  },
  {
    q: 'Do you deliver outside Bahadurgarh?',
    a: 'Yes! Along with fast local dispatch across Bahadurgarh & Delhi NCR, we ship securely across 29,000+ Indian pincodes with protective multi-layer packaging for glassware, crockery, and appliances.',
  },
];

export const HomePage: React.FC = () => {
  const { allProducts, allCategories, allBrands } = useStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    updatePageSEO({
      title: `${BUSINESS_CONFIG.name} | Stainless Steel, Copper, Brass & Modern Kitchenware in Bahadurgarh`,
      description:
        'Shop stainless steel, copper & brass utensils, pressure cookers, non-stick cookware, glassware, crockery, kitchen accessories, appliances & corporate gifting at Aashirwad Bartan & Kitchenware, Bahadurgarh.',
      path: '/',
    });
  }, []);

  const bestSellers = allProducts.filter((p) => p.isBestSeller || p.isFeatured).slice(0, 12);
  const comboDeals = allProducts.filter((p) => p.isCombo).slice(0, 4);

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
        'Clear borosilicate carafe and bowls arrived safely packed with zero scratches. Will definitely come back for crockery.',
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
    <div className="bg-[#F8F5F0] text-[#333333]">
      {/* 1. Full-Width Editorial Hero Banner Carousel */}
      <HeroBannerCarousel />

      {/* 2. Clean 4-Column Trust Strip (exact reference structure) */}
      <section aria-label="Our promises" className="border-b border-[#E5DED4] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
          {TRUST_ITEMS.map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-center gap-3 sm:justify-center">
              <Icon className="h-7 w-7 shrink-0 text-[#333333]" strokeWidth={1.5} aria-hidden="true" />
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-semibold text-[#333333] sm:text-sm">{title}</p>
                <p className="mt-0.5 text-[11px] text-[#78716A] sm:text-xs">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Shop by Category — All 14 Categories (Mobile 2-Row Swipeable, Desktop 2x7 Grid) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex items-center justify-center gap-3 sm:gap-6">
          <span className="h-px flex-1 bg-[#D8D0C5]" aria-hidden="true" />
          <div className="shrink-0 text-center">
            <h2 className="font-display text-xl font-medium tracking-tight text-[#333333] sm:text-3xl">
              Shop by Category
            </h2>
            <p className="mt-0.5 text-[11px] text-[#78716A] sm:mt-1 sm:text-xs">
              All {allCategories.length} Kitchenware Categories
            </p>
          </div>
          <span className="h-px flex-1 bg-[#D8D0C5]" aria-hidden="true" />
        </div>

        {/* Mobile hint */}
        <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-[#78716A] sm:hidden">
          <span>Swipe to explore all {allCategories.length}</span>
          <Link to="/shop" className="font-semibold text-[#8B1E2D]">
            View All →
          </Link>
        </div>

        {/* Mobile: 2-row horizontal snap carousel (shows ~6+ categories without vertical wall)
            Tablet+: Clean multi-column grid (2x7 on desktop) */}
        <div className="no-scrollbar -mx-4 mt-3 grid snap-x snap-mandatory auto-cols-[31.5%] grid-flow-col grid-rows-2 gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-8 sm:grid-flow-row sm:grid-rows-none sm:grid-cols-4 sm:gap-3.5 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-5 lg:grid-cols-7 lg:gap-4">
          {allCategories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="group flex snap-start flex-col items-center rounded-xl border border-[#E5DED4] bg-white p-2 text-center transition-all duration-300 active:scale-[0.98] sm:rounded-2xl sm:p-3 sm:hover:-translate-y-0.5 sm:hover:border-[#8B1E2D]/40 sm:hover:shadow-[0_12px_28px_rgba(51,51,51,0.07)]"
            >
              <div className="aspect-square w-full overflow-hidden rounded-lg bg-[#F8F5F0] sm:rounded-xl">
                <OptimizedPicture
                  base={cat.imageBase}
                  alt={cat.alt}
                  widths={[400]}
                  sizes="(max-width: 640px) 30vw, (max-width: 1024px) 22vw, 155px"
                  width={320}
                  height={320}
                  imgClassName="product-card-img h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-2 line-clamp-2 flex min-h-[2.3em] items-center justify-center font-sans text-[11px] leading-[1.2] font-semibold text-[#333333] transition-colors group-hover:text-[#8B1E2D] sm:mt-2.5 sm:min-h-[2.4em] sm:text-xs sm:leading-tight">
                {cat.shortName}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Deep Burgundy Gifting Collection Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-[#521019] shadow-[0_18px_40px_rgba(82,16,25,0.18)] sm:rounded-3xl">
            <div className="relative aspect-[16/9] min-h-[260px] w-full sm:aspect-[16/6.2] sm:min-h-[290px]">
              <OptimizedPicture
                base="banner-diwali-gifting"
                alt="Premium ceramic gift mugs with gold floral detailing beside a glowing brass diya and ribboned gift box against deep burgundy"
                widths={[640, 1024, 1440]}
                sizes="(max-width: 1280px) 100vw, 1280px"
                width={1440}
                height={560}
                className="block h-full w-full"
                imgClassName="h-full w-full object-cover object-center"
              />
              {/* Rich Burgundy Overlay for effortless contrast */}
              <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#521019]/95 via-[#7A1826]/75 to-transparent">
                <div className="px-6 py-8 sm:px-10 md:px-14 lg:px-16">
                  <h2 className="font-display text-3xl leading-[1.1] font-medium text-white sm:text-4xl lg:text-5xl">
                    Gifting Collection
                  </h2>
                  <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#F3E6E8] sm:text-sm">
                    Premium Gift Sets for Your Loved Ones &amp; Corporate Teams
                  </p>
                  <Link
                    to="/category/corporate-gifting"
                    className="btn-shimmer mt-5 inline-flex h-10 items-center gap-2 rounded-lg border border-white/60 bg-white/10 px-5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-[#8B1E2D] sm:h-11 sm:px-6 sm:text-sm"
                  >
                    Explore Now
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 5. Best Sellers Auto-Scrolling Carousel */}
      <section className="below-fold-section mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#8B1E2D] uppercase">
              Most Loved in {BUSINESS_CONFIG.city}
            </p>
            <h2 className="mt-1 font-display text-2xl font-medium text-[#333333] sm:text-3xl">
              Best-Selling Kitchenware
            </h2>
          </div>
          <Link
            to="/shop?sort=rating"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D] underline decoration-[#C89B4B] underline-offset-4 hover:text-[#6B1622] sm:text-sm"
          >
            View all products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <AutoCarousel label="Best-selling kitchenware carousel" intervalMs={3800}>
          {bestSellers.map((product) => (
            <ReferenceProductCard key={product.id} product={product} />
          ))}
        </AutoCarousel>
      </section>

      {/* 6. Shop by Material & Cooking Need (3 Editorial Split Cards) */}
      <section className="below-fold-section mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 flex items-center justify-center gap-4 sm:gap-6">
          <span className="h-px flex-1 bg-[#D8D0C5]" aria-hidden="true" />
          <div className="text-center">
            <h2 className="font-display text-2xl font-medium tracking-tight text-[#333333] sm:text-3xl">
              Shop by Material
            </h2>
            <p className="mt-1 text-xs text-[#78716A]">Curated metallurgy for everyday cooking &amp; gifting</p>
          </div>
          <span className="h-px flex-1 bg-[#D8D0C5]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {MATERIAL_COLLECTIONS.map((col) => (
            <Reveal key={col.title}>
              <Link
                to={col.to}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5DED4] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8B1E2D]/40 hover:shadow-[0_14px_34px_rgba(51,51,51,0.08)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F8F5F0]">
                  <OptimizedPicture
                    base={col.imageBase}
                    alt={col.alt}
                    widths={[400, 800]}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    width={600}
                    height={450}
                    className="block h-full w-full"
                    imgClassName="product-card-img h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-xl font-medium text-[#333333] group-hover:text-[#8B1E2D]">
                    {col.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5F5A54] sm:text-sm">{col.subtitle}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D]">
                    {col.cta}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 7. Value Combos & Wedding Trousseau Sets */}
      <section className="below-fold-section border-y border-[#E5DED4] bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[#8B1E2D] uppercase">
                Bundle &amp; Save
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#333333] sm:text-3xl">
                Value Combos &amp; Gift Sets
              </h2>
            </div>
            <Link
              to="/shop?combo=true"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D] underline decoration-[#C89B4B] underline-offset-4 hover:text-[#6B1622] sm:text-sm"
            >
              See all combos
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {comboDeals.map((product) => (
              <Reveal key={product.id}>
                <ReferenceProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Why Choose Aashirwad (Editorial Showroom Story) */}
      <section className="below-fold-section mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-[#E5DED4] bg-white lg:grid-cols-12">
            <div className="aspect-[4/3] overflow-hidden bg-[#F8F5F0] lg:col-span-6 lg:aspect-auto lg:h-full">
              <OptimizedPicture
                base="showroom-heritage"
                alt="Aashirwad Bartan and Kitchenware modern showroom interior displaying stainless steel, copper, and brass cookware"
                widths={[480, 800, 1200]}
                sizes="(max-width: 1024px) 100vw, 50vw"
                width={1200}
                height={900}
                className="block h-full w-full"
              />
            </div>

            <div className="p-7 sm:p-10 lg:col-span-6 lg:p-12">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6EAEC] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#8B1E2D] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {BUSINESS_CONFIG.yearsInBusiness} Years in {BUSINESS_CONFIG.city}
              </span>
              <h2 className="mt-4 font-display text-3xl leading-tight font-medium text-[#333333] sm:text-4xl">
                Built on honest gauge, real brands &amp; lasting trust.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5F5A54] sm:text-base">
                Led by {BUSINESS_CONFIG.ownerName}, our Jhajjar Road showroom brings together everyday steel, pure copper &amp; brass, glassware, crockery, plastic storage, flasks, appliances, and corporate gifting under one calm roof.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E5DED4] pt-6">
                <div className="flex items-start gap-2.5">
                  <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#8B1E2D]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#333333]">14 Categories</p>
                    <p className="text-xs text-[#78716A]">Complete kitchen range</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#8B1E2D]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#333333]">GST Invoicing</p>
                    <p className="text-xs text-[#78716A]">{BUSINESS_CONFIG.gstNumber}</p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="btn-shimmer inline-flex h-11 items-center gap-2 rounded-lg bg-[#8B1E2D] px-6 text-sm font-semibold text-white hover:bg-[#6B1622]"
                >
                  Read Our Story
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=Hello%20Aashirwad%20Bartan%2C%20I%20would%20like%20a%20bulk%20corporate%20gifting%20quote.`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center rounded-lg border border-[#E5DED4] bg-[#F8F5F0] px-5 text-sm font-semibold text-[#333333] hover:border-[#8B1E2D] hover:text-[#8B1E2D]"
                >
                  Request Bulk Quote
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 9. Authorised Brands Marquee */}
      <section
        aria-label="Trusted brands we carry"
        className="below-fold-section border-y border-[#E5DED4] bg-white py-10"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-center gap-4">
            <span className="h-px max-w-24 flex-1 bg-[#E5DED4]" aria-hidden="true" />
            <p className="text-xs font-semibold tracking-[0.16em] text-[#5F5A54] uppercase">
              Authorised Brands &amp; Craft
            </p>
            <span className="h-px max-w-24 flex-1 bg-[#E5DED4]" aria-hidden="true" />
          </div>
        </div>
        <AutoMarquee duration={34} direction="right" gapClass="gap-4" label="Partner brands" theme="light">
          {allBrands.map((brand) => (
            <Link
              key={brand}
              to={`/shop?q=${encodeURIComponent(brand)}`}
              className="flex h-14 min-w-[155px] shrink-0 items-center justify-center rounded-xl border border-[#E5DED4] bg-[#F8F5F0] px-6 font-display text-lg font-medium text-[#333333] transition-colors hover:border-[#8B1E2D] hover:text-[#8B1E2D]"
            >
              {brand}
            </Link>
          ))}
        </AutoMarquee>
      </section>

      {/* 10. Kitchenware Buying & Care Guides */}
      <section className="below-fold-section mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#8B1E2D] uppercase">
            Expert Tips
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium text-[#333333] sm:text-3xl">
            Buying &amp; Care Guides
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {CARE_GUIDES.map((guide) => (
            <article
              key={guide.title}
              className="flex h-full flex-col rounded-2xl border border-[#E5DED4] bg-white p-6 transition-colors hover:border-[#8B1E2D]/40"
            >
              <span className="inline-flex w-fit rounded-full bg-[#F6EAEC] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#8B1E2D] uppercase">
                {guide.tag}
              </span>
              <h3 className="mt-3 font-display text-lg leading-snug font-medium text-[#333333]">
                {guide.title}
              </h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-[#5F5A54] sm:text-sm">
                {guide.summary}
              </p>
              <Link
                to={guide.to}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D] hover:underline"
              >
                {guide.linkLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 11. Customer Reviews Auto-Scrolling Marquee */}
      <section className="below-fold-section border-y border-[#E5DED4] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <div className="mb-2 inline-flex justify-center">
              <StarRating rating={4.9} count={520} size="md" />
            </div>
            <h2 className="font-display text-2xl font-medium text-[#333333] sm:text-3xl">
              Trusted by families in {BUSINESS_CONFIG.city}
            </h2>
          </div>

          <AutoMarquee duration={46} gapClass="gap-5" label="Customer reviews carousel" theme="light">
            {marqueeReviews.map((rev) => (
              <blockquote
                key={rev.id}
                className="flex w-[300px] shrink-0 flex-col rounded-2xl border border-[#E5DED4] bg-[#F8F5F0] p-6 sm:w-[350px]"
              >
                <StarRating rating={rev.rating} showValue={false} size="sm" />
                <p className="mt-3.5 flex-1 text-sm leading-relaxed text-[#333333]">
                  “{rev.quote}”
                </p>
                <footer className="mt-4 border-t border-[#E5DED4] pt-3">
                  <p className="text-sm font-semibold text-[#333333]">{rev.author}</p>
                  <p className="text-xs text-[#78716A]">
                    {rev.location} · {rev.product}
                  </p>
                </footer>
              </blockquote>
            ))}
          </AutoMarquee>
        </div>
      </section>

      {/* 12. Frequently Asked Questions (Accessible Button Accordion) */}
      <section className="below-fold-section mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#8B1E2D] uppercase">
            Quick Answers
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium text-[#333333] sm:text-3xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-2xl border border-[#E5DED4] bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#333333] transition-colors hover:bg-[#F8F5F0]/60 sm:px-6 sm:text-[15px]"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#8B1E2D] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#F1EBE2] px-5 pt-3 pb-4 text-xs leading-relaxed text-[#5F5A54] sm:px-6 sm:text-sm">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-center text-xs text-[#78716A]">
          Read full terms in our{' '}
          <Link to="/returns-policy" className="font-semibold text-[#8B1E2D] underline">
            Return &amp; Refund Policy
          </Link>
          .
        </p>
      </section>

      {/* 8. Local Showroom & Verified Business Info Card */}
      <section className="below-fold-section mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-6 rounded-3xl border border-[#E5DED4] bg-white p-7 shadow-xs sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex rounded-full bg-[#F6EAEC] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#8B1E2D] uppercase">
                Owner: {BUSINESS_CONFIG.ownerName} · GSTIN: {BUSINESS_CONFIG.gstNumber}
              </span>
              <h2 className="mt-3 font-display text-2xl font-medium text-[#333333] sm:text-3xl">
                Visit our {BUSINESS_CONFIG.city} showroom.
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#5F5A54]">
                {BUSINESS_CONFIG.yearsInBusiness} years of honest pricing, branded cookware warranties, and corporate gifting support.
              </p>
              <div className="mt-4 flex flex-col gap-2 text-sm text-[#333333] sm:flex-row sm:flex-wrap sm:gap-x-6">
                <a
                  href={BUSINESS_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#8B1E2D] hover:underline"
                >
                  <MapPin className="h-4 w-4 text-[#8B1E2D]" aria-hidden="true" />
                  {BUSINESS_CONFIG.fullAddress}
                </a>
                <span className="inline-flex items-center gap-2 text-[#5F5A54]">
                  <Clock className="h-4 w-4 text-[#8B1E2D]" aria-hidden="true" />
                  {BUSINESS_CONFIG.hoursShort}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row lg:col-span-5 lg:flex-col lg:items-end">
              <a
                href={`tel:${BUSINESS_CONFIG.phoneHref}`}
                className="btn-shimmer inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#8B1E2D] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6B1622] lg:w-64"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call {BUSINESS_CONFIG.phoneDisplay}
              </a>
              <a
                href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=Hello%20Aashirwad%20Bartan%2C%20I%20would%20like%20help%20choosing%20cookware.`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#333333]/20 bg-[#F8F5F0] px-6 text-sm font-semibold text-[#333333] hover:border-[#8B1E2D] hover:text-[#8B1E2D] lg:w-64"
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
