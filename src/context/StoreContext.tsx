import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { CartItem, OrderRecord, ProductReview } from '../types/store';
import { PRODUCTS } from '../data/products';
import { BUSINESS_CONFIG } from '../config/business';

interface ToastMessage {
  id: number;
  text: string;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  orders: OrderRecord[];
  customReviews: Record<string, ProductReview[]>;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  addToCart: (productId: string, variantId?: string, qty?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: string, variantId: string, qty: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  addReview: (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => void;
  placeOrder: (order: OrderRecord) => void;
  cartCount: number;
  cartSubtotal: number;
  promoCode: string | null;
  promoDiscount: number;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  toast: ToastMessage | null;
  showToast: (text: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  cart: 'aashirwad_cart_v1',
  wishlist: 'aashirwad_wishlist_v1',
  reviews: 'aashirwad_reviews_v1',
  orders: 'aashirwad_orders_v1',
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => loadJSON(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadJSON(STORAGE_KEYS.wishlist, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadJSON(STORAGE_KEYS.orders, []));
  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>(() =>
    loadJSON(STORAGE_KEYS.reviews, {})
  );
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(customReviews));
    } catch {}
  }, [customReviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }, []);

  const addToCart = useCallback(
    (productId: string, variantId?: string, qty = 1, openDrawer = true) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;
      const targetVariant =
        product.variants.find((v) => v.id === variantId) || product.variants[0];
      if (!targetVariant) return;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === productId && item.variantId === targetVariant.id
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          return next;
        }
        return [...prev, { productId, variantId: targetVariant.id, quantity: qty }];
      });

      showToast(`Added ${product.name} (${targetVariant.label}) to cart`);
      if (openDrawer) setCartDrawerOpen(true);
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: string, variantId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((item) => !(item.productId === productId && item.variantId === variantId));
      }
      return prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? { ...item, quantity: qty }
          : item
      );
    });
  }, []);

  const removeFromCart = useCallback(
    (productId: string, variantId: string) => {
      setCart((prev) =>
        prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
      );
      showToast('Item removed from cart');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from saved items' : 'Saved to wishlist');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const addReview = useCallback(
    (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => {
      const entry: ProductReview = {
        ...review,
        id: `rev-${Date.now()}`,
        date: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        verified: false,
      };
      setCustomReviews((prev) => ({
        ...prev,
        [productId]: [entry, ...(prev[productId] || [])],
      }));
      showToast('Thank you! Your review has been published.');
    },
    [showToast]
  );

  const placeOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode(null);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      return sum + (variant?.price ?? product?.price ?? 0) * item.quantity;
    }, 0);
  }, [cart]);

  const promoDiscount = useMemo(() => {
    if (!promoCode) return 0;
    const rule = BUSINESS_CONFIG.promoCodes[promoCode];
    if (!rule) return 0;
    return Math.min(Math.round((cartSubtotal * rule.percent) / 100), rule.maxDiscount);
  }, [promoCode, cartSubtotal]);

  const applyPromoCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      const rule = BUSINESS_CONFIG.promoCodes[normalized];
      if (!rule) {
        return { ok: false, message: 'Invalid code. Try WELCOME10 or FESTIVE5.' };
      }
      setPromoCode(normalized);
      showToast(`Promo ${normalized} applied`);
      return { ok: true, message: `${rule.label} applied!` };
    },
    [showToast]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
    showToast('Promo code removed');
  }, [showToast]);

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      orders,
      customReviews,
      cartDrawerOpen,
      setCartDrawerOpen,
      searchOpen,
      setSearchOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      addReview,
      placeOrder,
      cartCount,
      cartSubtotal,
      promoCode,
      promoDiscount,
      applyPromoCode,
      removePromoCode,
      toast,
      showToast,
    }),
    [
      cart,
      wishlist,
      orders,
      customReviews,
      cartDrawerOpen,
      searchOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      addReview,
      placeOrder,
      cartCount,
      cartSubtotal,
      promoCode,
      promoDiscount,
      applyPromoCode,
      removePromoCode,
      toast,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
