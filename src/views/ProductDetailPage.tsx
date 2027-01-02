'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from '@/lib/router';
import {
  Check,
  ChevronRight,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountPercent } from '../utils/format';
import { buildProductJsonLd, updatePageSEO } from '../utils/seo';
import { OptimizedPicture } from '../components/OptimizedPicture';
import { StarRating } from '../components/StarRating';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { allProducts, allCategories, addToCart, toggleWishlist, isWishlisted, customReviews, addReview } = useStore();

  const product = useMemo(() => allProducts.find((p) => p.slug === slug), [allProducts, slug]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [pincode, setPincode] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'specs' | 'box' | 'care'>('specs');

  // Review form state
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const lightboxRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0].id);
      setActiveImageIdx(0);
      setZoomOrigin(null);
      setDeliveryStatus(null);
    }
  }, [product]);

  const activeVariant = useMemo(() => {
    if (!product) return null;
    return product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  }, [product, selectedVariantId]);

  useEffect(() => {
    if (!product || !activeVariant) return;
    updatePageSEO({
      title: `${product.name} (${activeVariant.label}) | ${BUSINESS_CONFIG.shortName}`,
      description: `${product.subtitle}. Shop genuine ${product.material} by ${product.brand} at ${formatINR(activeVariant.price)} with fast local delivery.`,
      path: `/product/${product.slug}`,
      ogImage: `/images/${product.imageBases[0]}.jpg`,
      jsonLd: buildProductJsonLd(product, activeVariant.price, activeVariant.sku),
    });
  }, [product, activeVariant]);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxOpen && !dialog.open) dialog.showModal();
    else if (!lightboxOpen && dialog.open) dialog.close();
  }, [lightboxOpen]);

  if (!product || !activeVariant) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-[#333333]">Product not found</h1>
        <p className="mt-3 text-sm text-[#5F5A54]">
          The item you’re looking for may have moved or sold out.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-[#333333] px-7 text-sm font-semibold text-white"
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  const categoryInfo = allCategories.find((c) => c.slug === product.category);
  const discount = getDiscountPercent(activeVariant.price, activeVariant.mrp);
  const saved = isWishlisted(product.id);
  const allReviews = [...(customReviews[product.id] || []), ...product.reviews];
  const avgRating =
    allReviews.length > 0
      ? allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
      : product.rating;
  const displayReviewCount = product.reviewCount + (customReviews[product.id]?.length || 0);

  const related = allProducts.filter((p) => p.id !== product.id && p.category === product.category)
    .concat(allProducts.filter((p) => p.id !== product.id && p.category !== product.category))
    .slice(0, 4);
  const addonProducts = (product.addonIds || [])
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setDeliveryStatus('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    setDeliveryStatus(
      `Eligible for express local delivery! Order before 4 PM for same-day or next-day dispatch to ${pincode.trim()}.`
    );
  };

  const handleBuyNow = () => {
    addToCart(product.id, activeVariant.id, 1, false);
    navigate('/checkout');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addReview(product.id, {
      author: revName.trim(),
      city: 'Local Customer',
      rating: revRating,
      title: revTitle.trim() || 'Great quality cookware',
      comment: revComment.trim(),
    });
    setRevName('');
    setRevTitle('');
    setRevComment('');
    setRevRating(5);
  };

  return (
    <div className="pb-24 lg:pb-16">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#78716A]">
          <Link to="/" className="hover:text-[#333333]">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link to="/shop" className="hover:text-[#333333]">Shop</Link>
          {categoryInfo && (
            <>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <Link to={`/category/${categoryInfo.slug}`} className="hover:text-[#333333]">
                {categoryInfo.shortName}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate font-medium text-[#333333]">{product.name}</span>
        </nav>

        {/* Main Product Showcase */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Interactive Gallery with Zoom */}
          <div className="lg:col-span-6">
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setZoomOrigin(null)}
              onClick={() => setLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              aria-label="Zoom product image"
              className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-3xl border border-[#E5DED4] bg-[#F8F5F0]"
            >
              <div
                className="h-full w-full transition-transform duration-150 ease-out"
                style={
                  zoomOrigin
                    ? {
                        transform: 'scale(1.85)',
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : undefined
                }
              >
                <OptimizedPicture
                  base={product.imageBases[activeImageIdx]}
                  alt={product.imageAlts[activeImageIdx] || product.name}
                  widths={[400, 800]}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  width={800}
                  height={800}
                  eager
                  priority="high"
                  className="block h-full w-full"
                />
              </div>

              <span className="pointer-events-none absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-[#333333] shadow-xs backdrop-blur-xs">
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Hover or tap to zoom
              </span>

              {product.badge && (
                <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#333333] shadow-xs">
                  {product.badge}
                </span>
              )}
            </div>

            {/* Thumbnails */}
            {product.imageBases.length > 1 && (
              <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
                {product.imageBases.map((base, idx) => {
                  const isMotion = base.toLowerCase().endsWith('.gif') || base.toLowerCase().includes('-demo.');
                  return (
                    <button
                      key={`${base}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={isMotion ? `Play product demo ${idx + 1}` : `View image ${idx + 1}`}
                      aria-current={idx === activeImageIdx}
                      className={`relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 bg-[#F8F5F0] transition-colors ${
                        idx === activeImageIdx ? 'border-[#8B1E2D]' : 'border-transparent hover:border-[#D6CEC2]'
                      }`}
                    >
                      <OptimizedPicture
                        base={base}
                        alt={product.imageAlts[idx] || product.name}
                        widths={[400]}
                        sizes="80px"
                        width={80}
                        height={80}
                      />
                      {isMotion && (
                        <span className="pointer-events-none absolute right-1 bottom-1 rounded bg-[#8B1E2D]/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                          Demo
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Buy Box & Info */}
          <div className="flex flex-col lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-[0.14em] text-[#6B1622] uppercase">
                {product.brand} · {product.material}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-xs font-semibold text-[#2F5D4A]">
                <Check className="h-3 w-3" aria-hidden="true" />
                In Stock
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl leading-tight font-medium text-[#333333] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-[#5F5A54] sm:text-base">{product.subtitle}</p>

            <div className="mt-4 flex items-center gap-3">
              {displayReviewCount > 0 ? (
                <>
                  <StarRating rating={avgRating} count={displayReviewCount} size="md" />
                  <a href="#reviews" className="text-xs font-medium text-[#6B1622] underline underline-offset-4">
                    Read reviews
                  </a>
                </>
              ) : (
                <a href="#reviews" className="text-xs font-medium text-[#6B1622] underline underline-offset-4">
                  Be the first to review this product
                </a>
              )}
            </div>

            {/* Pricing */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-[#E5DED4] py-4">
              <span className="text-3xl font-bold text-[#333333]">
                {formatINR(activeVariant.price)}
              </span>
              {activeVariant.mrp > activeVariant.price && (
                <>
                  <span className="text-lg text-[#78716A] line-through">
                    {formatINR(activeVariant.mrp)}
                  </span>
                  <span className="rounded-full bg-[#8B1E2D] px-2.5 py-0.5 text-xs font-semibold text-white">
                    Save {discount}%
                  </span>
                </>
              )}
              <span className="w-full text-xs text-[#78716A]">
                Inclusive of all taxes (GST). SKU: {activeVariant.sku}
              </span>
            </div>

            {/* Variant Selector */}
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-semibold tracking-wider text-[#333333] uppercase">
                Select Size / Option:{' '}
                <span className="font-normal text-[#5F5A54]">{activeVariant.capacityOrSize}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const active = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-xl border px-4 py-2.5 text-left transition-all ${
                        active
                          ? 'border-[#333333] bg-[#333333] text-white shadow-xs'
                          : 'border-[#E5DED4] bg-white text-[#333333] hover:border-[#8B1E2D]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{variant.label}</span>
                      <span className={`block text-[11px] ${active ? 'text-[#E6C27E]' : 'text-[#78716A]'}`}>
                        {formatINR(variant.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Conversion CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => addToCart(product.id, activeVariant.id, 1, true)}
                className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#333333] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#6B1622]"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#8B1E2D] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#6B1622]"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={saved}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-white text-[#333333] transition-colors hover:border-[#8B1E2D] sm:w-12"
              >
                <Heart className={`h-5 w-5 ${saved ? 'fill-[#8B1E2D] text-[#8B1E2D]' : ''}`} />
              </button>
            </div>

            {/* Key Highlights */}
            <p className="mt-6 text-sm leading-relaxed text-[#5F5A54]">{product.description}</p>
            <ul className="mt-4 space-y-2 text-sm text-[#333333]">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D4A]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Frequently Paired Add-Ons (configured from Admin) */}
            {addonProducts.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#E5DED4] bg-[#F8F5F0] p-4">
                <p className="mb-3 text-xs font-semibold tracking-wider text-[#8B1E2D] uppercase">
                  Recommended Add-Ons
                </p>
                <div className="space-y-2.5">
                  {addonProducts.map((addon) => (
                    <div key={addon.id} className="flex items-center gap-3 rounded-xl border border-[#E5DED4] bg-white p-2.5">
                      <Link to={`/product/${addon.slug}`} className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F8F5F0]">
                        <OptimizedPicture base={addon.imageBases[0]} alt={addon.name} widths={[400]} sizes="48px" width={48} height={48} />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link to={`/product/${addon.slug}`} className="block truncate text-xs font-semibold text-[#333333] hover:text-[#8B1E2D]">
                          {addon.name}
                        </Link>
                        <p className="text-xs font-bold text-[#8B1E2D]">{formatINR(addon.price)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(addon.id, addon.variants[0]?.id, 1, true)}
                        className="h-8 shrink-0 cursor-pointer rounded-full bg-[#333333] px-3 text-[11px] font-semibold text-white hover:bg-[#8B1E2D]"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Local Delivery / Pincode Check */}
            <div className="mt-7 rounded-2xl border border-[#E5DED4] bg-white p-4">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-[#333333]">
                <Truck className="h-4 w-4 text-[#8B1E2D]" aria-hidden="true" />
                Check Local Delivery Availability
              </div>
              <form onSubmit={handlePincodeCheck} className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit PIN code"
                  aria-label="Delivery PIN code"
                  className="h-10 flex-1 rounded-full border border-[#E5DED4] bg-[#F8F5F0] px-4 text-xs text-[#333333] focus:border-[#8B1E2D] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 cursor-pointer rounded-full border border-[#333333]/20 px-4 text-xs font-semibold text-[#333333] hover:bg-[#F1EBE2]"
                >
                  Check
                </button>
              </form>
              {deliveryStatus && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#2F5D4A]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {deliveryStatus}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1EBE2] pt-3 text-xs text-[#5F5A54]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2F5D4A]" aria-hidden="true" />
                  Defective / wrong item covered ·{' '}
                  <Link to="/returns-policy" className="underline hover:text-[#6B1622]">
                    Return Policy
                  </Link>
                </span>
                <a
                  href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(`Hi Aashirwad Bartan, I have a question about ${product.name} (${activeVariant.label}).`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#2F5D4A] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Ask on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications / Box / Care Tabs */}
        <section className="mt-16 rounded-3xl border border-[#E5DED4] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap gap-2 border-b border-[#E5DED4] pb-4" role="tablist">
            {(
              [
                ['specs', 'Specifications'],
                ['box', 'What’s in the Box'],
                ['care', 'Care & Usage'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setActiveTab(key)}
                className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === key
                    ? 'bg-[#333333] text-white'
                    : 'bg-[#F8F5F0] text-[#5F5A54] hover:bg-[#F1EBE2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-6">
            {activeTab === 'specs' && (
              <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="border-b border-[#F1EBE2] pb-3">
                    <dt className="text-xs font-medium tracking-wider text-[#78716A] uppercase">
                      {key}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#333333]">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {activeTab === 'box' && (
              <ul className="space-y-2.5 text-sm text-[#333333]">
                {product.inTheBox.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8B1E2D]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
            {activeTab === 'care' && (
              <ul className="space-y-2.5 text-sm leading-relaxed text-[#5F5A54]">
                {product.careInstructions.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D4A]" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Customer Reviews & Ratings */}
        <section id="reviews" className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-medium text-[#333333]">
              Customer Reviews
            </h2>
            <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#E5DED4] bg-white p-5">
              <div className="text-center">
                <p className="font-display text-4xl font-semibold text-[#333333]">
                  {avgRating.toFixed(1)}
                </p>
                <StarRating rating={avgRating} showValue={false} size="sm" />
                <p className="mt-1 text-xs text-[#78716A]">{displayReviewCount} ratings</p>
              </div>
              <div className="flex-1 space-y-1.5">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const pct = stars === 5 ? 82 : stars === 4 ? 14 : stars === 3 ? 3 : 1;
                  return (
                    <div key={stars} className="flex items-center gap-2 text-xs text-[#5F5A54]">
                      <span className="w-3">{stars}</span>
                      <Star className="h-3 w-3 fill-[#C69B4B] text-[#C69B4B]" aria-hidden="true" />
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5DED4]">
                        <div className="h-full rounded-full bg-[#C69B4B]" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-7 text-right">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Write a review */}
            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 space-y-4 rounded-2xl border border-[#E5DED4] bg-white p-5"
            >
              <h3 className="font-sans text-sm font-semibold text-[#333333]">Write a Review</h3>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="cursor-pointer p-0.5"
                  >
                    <Star
                      className={`h-5 w-5 ${star <= revRating ? 'fill-[#C69B4B] text-[#C69B4B]' : 'text-[#D6CEC2]'}`}
                    />
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor="rev-name" className="mb-1 block text-xs font-medium text-[#5F5A54]">
                  Your Name
                </label>
                <input
                  id="rev-name"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="e.g. Neha Sharma"
                  className="h-10 w-full rounded-xl border border-[#E5DED4] bg-[#F8F5F0] px-3 text-sm focus:border-[#8B1E2D] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="rev-title" className="mb-1 block text-xs font-medium text-[#5F5A54]">
                  Headline
                </label>
                <input
                  id="rev-title"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Short summary of your experience"
                  className="h-10 w-full rounded-xl border border-[#E5DED4] bg-[#F8F5F0] px-3 text-sm focus:border-[#8B1E2D] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="rev-comment" className="mb-1 block text-xs font-medium text-[#5F5A54]">
                  Review
                </label>
                <textarea
                  id="rev-comment"
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share how it cooks, heats, or cleans..."
                  className="w-full rounded-xl border border-[#E5DED4] bg-[#F8F5F0] p-3 text-sm focus:border-[#8B1E2D] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-10 w-full cursor-pointer rounded-full bg-[#333333] text-xs font-semibold text-white hover:bg-[#6B1622]"
              >
                Submit Review
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {allReviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-2xl border border-[#E5DED4] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StarRating rating={rev.rating} showValue={false} size="sm" />
                  <span className="text-xs text-[#78716A]">{rev.date}</span>
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-[#333333]">{rev.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5F5A54]">{rev.comment}</p>
                <p className="mt-3 text-xs font-medium text-[#333333]">
                  {rev.author}{' '}
                  <span className="font-normal text-[#78716A]">
                    · {rev.verified ? 'Verified Buyer' : rev.city}
                  </span>
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-16 border-t border-[#E5DED4] pt-12">
          <h2 className="font-display text-2xl font-medium text-[#333333] sm:text-3xl">
            You may also like
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Mobile Conversion Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5DED4] bg-white/95 px-4 py-3 shadow-[0_-6px_24px_rgba(31,28,24,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-[#78716A]">{activeVariant.label}</p>
            <p className="text-lg leading-tight font-bold text-[#333333]">
              {formatINR(activeVariant.price)}
            </p>
          </div>
          <div className="flex flex-1 gap-2">
            <button
              type="button"
              onClick={() => addToCart(product.id, activeVariant.id, 1, true)}
              className="h-11 flex-1 cursor-pointer rounded-full bg-[#333333] text-xs font-semibold text-white"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="h-11 flex-1 cursor-pointer rounded-full bg-[#8B1E2D] text-xs font-semibold text-white"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Zoom Modal */}
      <dialog
        ref={lightboxRef}
        aria-label={`${product.name} full-screen gallery`}
        closedby="any"
        onClose={() => setLightboxOpen(false)}
        onClick={(e) => {
          if (e.target === lightboxRef.current) setLightboxOpen(false);
        }}
        className="lightbox-dialog m-auto max-h-[92dvh] w-[min(94vw,840px)] overflow-hidden rounded-3xl border border-[#E5DED4] bg-white p-0 shadow-2xl"
      >
        <div className="relative bg-[#F8F5F0]">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute top-3 right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#333333] shadow-md"
          >
            <X className="h-5 w-5" />
          </button>
          <OptimizedPicture
            base={product.imageBases[activeImageIdx]}
            alt={product.imageAlts[activeImageIdx] || product.name}
            widths={[800]}
            sizes="90vw"
            width={800}
            height={800}
            imgClassName="max-h-[82dvh] w-full object-contain"
          />
        </div>
      </dialog>
    </div>
  );
};
