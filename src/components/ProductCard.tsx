'use client';
import React from 'react';
import { Link, useNavigate } from '@/lib/router';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR, getDiscountPercent } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';
import { StarRating } from './StarRating';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const navigate = useNavigate();
  const discount = getDiscountPercent(product.price, product.mrp);
  const saved = isWishlisted(product.id);
  const defaultVariant = product.variants[0];

  const handleBuyNow = () => {
    addToCart(product.id, defaultVariant.id, 1, false);
    navigate('/checkout');
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5DED4] bg-white p-2.5 shadow-[0_8px_24px_rgba(23,32,28,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(23,32,28,0.08)] sm:rounded-3xl sm:p-4">
      {/* Media frame with generous breathing room */}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#F8F5F0] sm:rounded-2xl">
        <Link
          to={`/product/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          <OptimizedPicture
            base={product.imageBases[0]}
            alt={product.imageAlts[0]}
            widths={[400, 800]}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            width={600}
            height={600}
            className="block h-full w-full"
            imgClassName="product-card-img h-full w-full object-cover"
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col gap-1 sm:top-3 sm:left-3 sm:gap-1.5">
          {product.badge && (
            <span className="inline-flex items-center rounded-full bg-white/92 px-2 py-0.5 text-[9px] font-semibold tracking-wide text-[#333333] shadow-xs backdrop-blur-xs sm:px-2.5 sm:py-1 sm:text-[11px]">
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="inline-flex w-fit items-center rounded-full bg-[#8B1E2D] px-2 py-0.5 text-[9px] font-semibold text-white sm:px-2.5 sm:text-[10px]">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className="absolute top-2 right-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#333333] shadow-xs backdrop-blur-xs transition-colors hover:bg-white sm:top-3 sm:right-3 sm:h-9 sm:w-9"
        >
          <Heart
            className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${saved ? 'fill-[#8B1E2D] text-[#8B1E2D]' : 'text-[#5F5A54]'}`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {/* Product Copy & CTAs */}
      <div className="flex flex-1 flex-col px-0.5 pt-2.5 sm:px-1 sm:pt-4">
        <div className="mb-1 flex items-center justify-between gap-1 sm:mb-1.5 sm:gap-2">
          <span className="truncate text-[9px] font-medium tracking-wider text-[#8B1E2D] uppercase sm:text-[11px]">
            {product.brand}
          </span>
          {product.reviewCount > 0 ? (
            <StarRating rating={product.rating} count={product.reviewCount} size="sm" />
          ) : (
            <span className="hidden text-[10px] font-medium text-[#78716A] sm:inline">New</span>
          )}
        </div>

        <Link to={`/product/${product.slug}`} className="group/title">
          <h3 className="line-clamp-2 font-sans text-[13px] leading-snug font-semibold text-[#333333] transition-colors group-hover/title:text-[#8B1E2D] sm:text-base">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-[#5F5A54] sm:block sm:text-[13px]">
          {product.material} · {defaultVariant.capacityOrSize}
        </p>

        {/* Price Row */}
        <div className="mt-2 flex flex-wrap items-baseline gap-1.5 sm:mt-3 sm:gap-2">
          <span className="text-sm font-bold text-[#6B1622] sm:text-lg">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <span className="text-[11px] text-[#78716A] line-through sm:text-sm">
              {formatINR(product.mrp)}
            </span>
          )}
        </div>

        {/* High-Contrast Conversion CTAs (compact on 2-col mobile, spacious on desktop) */}
        <div className="mt-auto grid grid-cols-1 gap-1.5 pt-2.5 sm:grid-cols-[1fr_auto] sm:gap-2 sm:pt-4">
          <button
            type="button"
            onClick={() => addToCart(product.id, defaultVariant.id, 1, true)}
            className="inline-flex h-8.5 cursor-pointer items-center justify-center gap-1 rounded-full bg-[#8B1E2D] px-2.5 text-[11px] font-semibold tracking-wide text-white transition-colors hover:bg-[#6B1622] sm:h-10 sm:gap-1.5 sm:px-4 sm:text-[13px]"
          >
            <ShoppingBag className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            Add to Cart
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="hidden h-10 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-[#F8F5F0] px-3.5 text-[13px] font-semibold text-[#333333] transition-colors hover:border-[#8B1E2D] hover:bg-[#F6EAEC] hover:text-[#6B1622] sm:inline-flex"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
};
