import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR, getDiscountPercent } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

interface ReferenceProductCardProps {
  product: Product;
  badgeTone?: 'sage' | 'copper';
}

/**
 * Clean floating rounded card inspired by the reference layout:
 * - Soft white surface, subtle shadow, generous breathing room around studio cutout
 * - Compact corner discount/status pill
 * - Centered title, warm amber rating, bold INR price & strikethrough MRP
 * - Tactile bottom-right circular Add-to-Cart button
 */
export const ReferenceProductCard: React.FC<ReferenceProductCardProps> = ({
  product,
  badgeTone = 'sage',
}) => {
  const { addToCart } = useStore();
  const discount = getDiscountPercent(product.price, product.mrp);
  const defaultVariant = product.variants[0];

  const pillLabel =
    discount > 0
      ? `${discount}% Off`
      : product.badge || 'In Stock';

  return (
    <article className="group relative flex h-full flex-col rounded-3xl border border-[#E6EBE6] bg-white p-3.5 shadow-[0_8px_24px_rgba(23,32,28,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(23,32,28,0.08)] sm:p-4">
      {/* Top Corner Pill */}
      <span
        className={`absolute top-4 left-4 z-10 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white ${
          badgeTone === 'copper' ? 'bg-[#B86B3E]' : 'bg-[#587A5F]'
        }`}
      >
        {pillLabel}
      </span>

      {/* Product Studio Image */}
      <Link
        to={`/product/${product.slug}`}
        className="relative mb-3 block aspect-square overflow-hidden rounded-2xl bg-[#F6F6F3]"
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

      {/* Product Info */}
      <div className="flex flex-1 flex-col px-1">
        <Link to={`/product/${product.slug}`} className="group/title">
          <h3 className="line-clamp-2 font-sans text-sm leading-snug font-semibold text-[#17201C] transition-colors group-hover/title:text-[#587A5F]">
            {product.name}
          </h3>
        </Link>

        {/* Rating row */}
        <div className="mt-1.5 flex items-center gap-1 text-xs text-[#707C75]">
          <Star className="h-3.5 w-3.5 fill-[#D99B38] text-[#D99B38]" aria-hidden="true" />
          <span className="font-semibold text-[#17201C]">{product.rating.toFixed(1)}</span>
          <span className="text-[11px]">({product.reviewCount})</span>
        </div>

        {/* Price + Circular Cart Button */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="flex flex-col leading-tight">
            {product.mrp > product.price && (
              <span className="text-[11px] text-[#707C75] line-through">
                {formatINR(product.mrp)}
              </span>
            )}
            <span className="text-base font-bold text-[#45624B]">
              {formatINR(product.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => addToCart(product.id, defaultVariant.id, 1, true)}
            aria-label={`Add ${product.name} to cart`}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4DD] bg-[#F4F7F4] text-[#17201C] transition-all hover:border-[#587A5F] hover:bg-[#587A5F] hover:text-white"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
