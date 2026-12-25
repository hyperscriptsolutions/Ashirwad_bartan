import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { BUSINESS_CONFIG } from '../config/business';
import { formatINR } from '../utils/format';
import { OptimizedPicture } from './OptimizedPicture';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    promoCode,
    promoDiscount,
    applyPromoCode,
    removePromoCode,
  } = useStore();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (cartDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!cartDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [cartDrawerOpen]);

  const handleClose = () => {
    setCartDrawerOpen(false);
  };

  const remainingForFree = Math.max(0, BUSINESS_CONFIG.freeDeliveryThreshold - cartSubtotal);
  const progressPct = Math.min(100, (cartSubtotal / BUSINESS_CONFIG.freeDeliveryThreshold) * 100);
  const deliveryFee =
    cartSubtotal === 0 || cartSubtotal >= BUSINESS_CONFIG.freeDeliveryThreshold
      ? 0
      : BUSINESS_CONFIG.standardDeliveryFee;
  const total = Math.max(0, cartSubtotal - promoDiscount + deliveryFee);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    setPromoMsg({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  const handleProceedCheckout = () => {
    setCartDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      closedby="any"
      onClose={handleClose}
      onClick={(e) => {
        // Fallback light dismiss for browsers without closedby="any"
        if (e.target === dialogRef.current) {
          handleClose();
        }
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md border-0 bg-[#FAF9F6] p-0 text-[#1F1C18] shadow-2xl"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4DFD6] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#B86B3E]" aria-hidden="true" />
            <h1 id="cart-drawer-title" className="font-display text-xl font-medium">
              Your Cart
            </h1>
            <span className="rounded-full bg-[#F3F0EA] px-2 py-0.5 text-xs font-semibold text-[#5C554C]">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#5C554C] transition-colors hover:bg-[#F3F0EA] hover:text-[#1F1C18]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Delivery Meter */}
        {cart.length > 0 && (
          <div className="border-b border-[#E4DFD6] bg-[#F7F1E1]/60 px-5 py-3">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-[#1F1C18]">
              <Truck className="h-4 w-4 text-[#944F29]" aria-hidden="true" />
              {remainingForFree === 0 ? (
                <span>Unlocked! Free same-day local delivery</span>
              ) : (
                <span>
                  Add <strong>{formatINR(remainingForFree)}</strong> more for free local delivery
                </span>
              )}
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#E4DFD6]">
              <div
                className="h-full rounded-full bg-[#B86B3E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3F0EA] text-[#944F29]">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl text-[#1F1C18]">Your cart is empty</h2>
              <p className="mt-2 max-w-xs text-sm text-[#5C554C]">
                Explore durable tri-ply cookware, copper & brass vessels, and ISI-certified pressure cookers.
              </p>
              <Link
                to="/shop"
                onClick={handleClose}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#1F1C18] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#944F29]"
              >
                Browse Cookware
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => {
                const product = PRODUCTS.find((p) => p.id === item.productId);
                if (!product) return null;
                const variant =
                  product.variants.find((v) => v.id === item.variantId) || product.variants[0];
                return (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="flex gap-3.5 rounded-2xl border border-[#EAE5DC] bg-white p-3"
                  >
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={handleClose}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F6F3EE]"
                    >
                      <OptimizedPicture
                        base={product.imageBases[0]}
                        alt={product.imageAlts[0]}
                        widths={[400]}
                        sizes="80px"
                        width={80}
                        height={80}
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={handleClose}
                          className="truncate text-sm font-semibold text-[#1F1C18] hover:text-[#944F29]"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          aria-label={`Remove ${product.name}`}
                          className="cursor-pointer rounded p-1 text-[#787065] transition-colors hover:text-[#b42318]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#787065]">{variant.label}</p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="inline-flex items-center rounded-full border border-[#E4DFD6] bg-[#FAF9F6]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.variantId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#1F1C18] hover:bg-[#EAE5DC]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-6 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.variantId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#1F1C18] hover:bg-[#EAE5DC]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#1F1C18]">
                          {formatINR(variant.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Totals & Promo */}
        {cart.length > 0 && (
          <div className="border-t border-[#E4DFD6] bg-white px-5 py-4">
            <form onSubmit={handleApplyPromo} className="mb-3 flex gap-2">
              <div className="relative flex-1">
                <Tag
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#787065]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Code: WELCOME10"
                  aria-label="Promo code"
                  className="h-9 w-full rounded-full border border-[#E4DFD6] bg-[#FAF9F6] pr-3 pl-8 text-xs text-[#1F1C18] uppercase placeholder:normal-case focus:border-[#B86B3E] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-9 cursor-pointer rounded-full border border-[#1F1C18]/20 px-4 text-xs font-semibold text-[#1F1C18] transition-colors hover:bg-[#F3F0EA]"
              >
                Apply
              </button>
            </form>

            {promoCode && (
              <div className="mb-2 flex items-center justify-between rounded-lg bg-[#F6ECE4] px-3 py-1.5 text-xs text-[#944F29]">
                <span>Promo <strong>{promoCode}</strong> applied</span>
                <button
                  type="button"
                  onClick={removePromoCode}
                  className="cursor-pointer font-semibold underline"
                >
                  Remove
                </button>
              </div>
            )}

            {promoMsg && !promoCode && (
              <p className={`mb-2 text-xs ${promoMsg.ok ? 'text-[#2F5D4A]' : 'text-[#b42318]'}`}>
                {promoMsg.text}
              </p>
            )}

            <dl className="space-y-1.5 text-sm">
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
              <div className="flex justify-between border-t border-[#EAE5DC] pt-2 text-base font-bold text-[#1F1C18]">
                <dt>Total (incl. GST)</dt>
                <dd>{formatINR(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleProceedCheckout}
              className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#587A5F] text-sm font-semibold tracking-wide text-white shadow-xs transition-colors hover:bg-[#45624B]"
            >
              Proceed to Checkout · {formatINR(total)}
            </button>

            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-[#787065]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2F5D4A]" aria-hidden="true" />
              <span>Supports UPI, RuPay/Cards, Net Banking & COD</span>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};
