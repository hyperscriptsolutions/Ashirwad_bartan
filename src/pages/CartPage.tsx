import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { BUSINESS_CONFIG } from '../config/business';
import { formatINR } from '../utils/format';
import { updatePageSEO } from '../utils/seo';
import { OptimizedPicture } from '../components/OptimizedPicture';

export const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, promoDiscount } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    updatePageSEO({
      title: `Shopping Cart | ${BUSINESS_CONFIG.shortName}`,
      description: 'Review your selected kitchenware items before fast checkout with UPI, cards, or net banking.',
      path: '/cart',
    });
  }, []);

  const deliveryFee =
    cartSubtotal === 0 || cartSubtotal >= BUSINESS_CONFIG.freeDeliveryThreshold
      ? 0
      : BUSINESS_CONFIG.standardDeliveryFee;
  const total = Math.max(0, cartSubtotal - promoDiscount + deliveryFee);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <h1 className="font-display text-3xl font-medium text-[#1F1C18] sm:text-4xl">
        Your Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#EAE5DC] bg-white px-6 py-20 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3F0EA] text-[#944F29]">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl text-[#1F1C18]">Nothing in your cart yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#5C554C]">
            Browse our heavy-gauge stainless steel, pressure cookers, and heritage copperware.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-[#1F1C18] px-8 text-sm font-semibold text-white hover:bg-[#944F29]"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <ul className="space-y-4 lg:col-span-8">
            {cart.map((item) => {
              const product = PRODUCTS.find((p) => p.id === item.productId);
              if (!product) return null;
              const variant =
                product.variants.find((v) => v.id === item.variantId) || product.variants[0];
              return (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-4 rounded-2xl border border-[#EAE5DC] bg-white p-4 sm:gap-5 sm:p-5"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F6F3EE] sm:h-28 sm:w-28"
                  >
                    <OptimizedPicture
                      base={product.imageBases[0]}
                      alt={product.imageAlts[0]}
                      widths={[400]}
                      sizes="112px"
                      width={112}
                      height={112}
                    />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${product.slug}`}
                          className="text-base font-semibold text-[#1F1C18] hover:text-[#944F29]"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#787065]">
                          {product.material} · {variant.label}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        aria-label={`Remove ${product.name}`}
                        className="cursor-pointer rounded p-1.5 text-[#787065] hover:text-[#b42318]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="inline-flex items-center rounded-full border border-[#E4DFD6] bg-[#FAF9F6]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variantId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-[#EAE5DC]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variantId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-[#EAE5DC]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-base font-bold text-[#1F1C18]">
                        {formatINR(variant.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="h-fit rounded-3xl border border-[#EAE5DC] bg-white p-6 lg:col-span-4">
            <h2 className="font-display text-xl font-medium text-[#1F1C18]">Order Summary</h2>
            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#5C554C]">
                <dt>Subtotal</dt>
                <dd>{formatINR(cartSubtotal)}</dd>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-[#2F5D4A]">
                  <dt>Promo savings</dt>
                  <dd>−{formatINR(promoDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#5C554C]">
                <dt>Local Delivery</dt>
                <dd>{deliveryFee === 0 ? <span className="font-semibold text-[#2F5D4A]">Free</span> : formatINR(deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#EAE5DC] pt-3 text-base font-bold text-[#1F1C18]">
                <dt>Total (incl. GST)</dt>
                <dd>{formatINR(total)}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#587A5F] text-sm font-semibold text-white hover:bg-[#45624B]"
            >
              Proceed to Checkout
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#787065]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2F5D4A]" aria-hidden="true" />
              UPI, Cards, Net Banking &amp; Cash on Delivery
            </p>
          </aside>
        </div>
      )}
    </div>
  );
};
