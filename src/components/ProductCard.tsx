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
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5DED4] bg-white p-3.5 shadow-[0_8px_24px_rgba(23,32,28,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(23,32,28,0.08)] sm:p-4">
      {/* Media frame with generous breathing room */}
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F8F5F0]">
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
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <span className="inline-flex items-center rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#333333] shadow-xs backdrop-blur-xs">
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="inline-flex w-fit items-center rounded-full bg-[#8B1E2D] px-2.5 py-0.5 text-[10px] font-semibold text-white">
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
          className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#333333] shadow-xs backdrop-blur-xs transition-colors hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 ${saved ? 'fill-[#8B1E2D] text-[#8B1E2D]' : 'text-[#5F5A54]'}`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {/* Product Copy & CTAs */}
      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium tracking-wider text-[#8B1E2D] uppercase">
            {product.brand}
          </span>
          {product.reviewCount > 0 ? (
            <StarRating rating={product.rating} count={product.reviewCount} size="sm" />
          ) : (
            <span className="text-[10px] font-medium text-[#78716A]">New</span>
          )}
        </div>

        <Link to={`/product/${product.slug}`} className="group/title">
          <h3 className="font-sans text-[15px] leading-snug font-semibold text-[#333333] transition-colors group-hover/title:text-[#8B1E2D] sm:text-base">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5F5A54] sm:text-[13px]">
          {product.material} · {defaultVariant.capacityOrSize}
        </p>

        {/* Price Row */}
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-base font-bold text-[#6B1622] sm:text-lg">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <span className="text-xs text-[#78716A] line-through sm:text-sm">
              {formatINR(product.mrp)}
            </span>
          )}
        </div>

        {/* High-Contrast Conversion CTAs (prominent on mobile & desktop) */}
        <div className="mt-auto grid grid-cols-1 gap-2 pt-4 sm:grid-cols-[1fr_auto]">
          <button
            type="button"
            onClick={() => addToCart(product.id, defaultVariant.id, 1, true)}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#8B1E2D] px-4 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#6B1622] sm:text-[13px]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Add to Cart
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-[#F8F5F0] px-4 text-xs font-semibold text-[#333333] transition-colors hover:border-[#8B1E2D] hover:bg-[#F6EAEC] hover:text-[#6B1622] sm:px-3.5 sm:text-[13px]"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
};
