'use client';
import React from 'react';
import { Link } from '@/lib/router';
import { ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR, getDiscountPercent } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

interface ReferenceProductCardProps {
  product: Product;
}

export const ReferenceProductCard: React.FC<ReferenceProductCardProps> = ({ product }) => {
  const { addToCart } = useStore();
  const discount = getDiscountPercent(product.price, product.mrp);
  const defaultVariant = product.variants[0];
  const pillLabel = discount > 0 ? `${discount}% Off` : product.badge || 'In Stock';

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-[#E5DED4] bg-white p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8B1E2D]/30 hover:shadow-[0_14px_32px_rgba(51,51,51,0.08)] sm:p-4">
      <span className="absolute top-4 left-4 z-10 inline-flex items-center rounded-full bg-[#8B1E2D] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">
        {pillLabel}
      </span>

      <Link
        to={`/product/${product.slug}`}
        className="relative mb-3 block aspect-square overflow-hidden rounded-xl bg-[#F8F5F0]"
        aria-label={`View ${product.name}`}
      >
        <OptimizedPicture
          base={product.imageBases[0]}
          alt={product.imageAlts[0]}
          widths={[400, 800]}
          sizes="(max-width: 640px) 60vw, (max-width: 1024px) 33vw, 22vw"
          width={500}
          height={500}
          className="block h-full w-full"
          imgClassName="product-card-img h-full w-full object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col px-0.5">
        <span className="text-[10px] font-semibold tracking-wider text-[#8B1E2D] uppercase">
          {product.brand}
        </span>
        <Link to={`/product/${product.slug}`} className="group/title mt-0.5">
          <h3 className="line-clamp-2 font-sans text-sm leading-snug font-semibold text-[#333333] transition-colors group-hover/title:text-[#8B1E2D]">
            {product.name}
          </h3>
        </Link>

        {product.reviewCount > 0 ? (
          <div className="mt-1.5 flex items-center gap-1 text-xs text-[#78716A]">
            <Star className="h-3.5 w-3.5 fill-[#C89B4B] text-[#C89B4B]" aria-hidden="true" />
            <span className="font-semibold text-[#333333]">{product.rating.toFixed(1)}</span>
            <span className="text-[11px]">({product.reviewCount})</span>
          </div>
        ) : (
          <div className="mt-1.5 text-[11px] font-medium text-[#78716A]">
            No reviews yet
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="flex flex-col leading-tight">
            {product.mrp > product.price && (
              <span className="text-[11px] text-[#78716A] line-through">
                {formatINR(product.mrp)}
              </span>
            )}
            <span className="text-base font-bold text-[#8B1E2D]">
              {formatINR(product.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => addToCart(product.id, defaultVariant.id, 1, true)}
            aria-label={`Add ${product.name} to cart`}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5DED4] bg-[#F8F5F0] text-[#333333] transition-all hover:border-[#8B1E2D] hover:bg-[#8B1E2D] hover:text-white"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
