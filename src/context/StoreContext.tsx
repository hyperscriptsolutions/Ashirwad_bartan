'use client';
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  AdminSessionUser,
  CartItem,
  CategoryInfo,
  CustomerUser,
  HeroSlide,
  OrderRecord,
  OrderStatus,
  Product,
  ProductReview,
  PromoRule,
  StoreSettings,
} from '../types/store';
import { PRODUCTS } from '../data/products';
import { BRANDS, CATEGORIES } from '../data/categories';
import { DEFAULT_HERO_SLIDES } from '../data/heroSlides';
import { BUSINESS_CONFIG } from '../config/business';
import { ALL_ADMIN_MODULES, api, checkApiHealth, getAdminToken, setAdminToken } from '../lib/api';

interface ToastMessage {
  id: number;
  text: string;
}

export interface ProductOverride {
  name?: string;
  subtitle?: string;
  brand?: string;
  category?: string;
  material?: string;
  price?: number;
  mrp?: number;
  inStock?: boolean;
  badge?: Product['badge'];
  description?: string;
  imageBases?: string[];
  imageAlts?: string[];
  usage?: string[];
  highlights?: string[];
  specs?: Record<string, string>;
  inTheBox?: string[];
  careInstructions?: string[];
  variants?: Product['variants'];
  addonIds?: string[];
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isCombo?: boolean;
}

interface StoreContextValue {
  // Live merged catalog
  allProducts: Product[];
  allCategories: CategoryInfo[];
  allBrands: string[];
  promoCodes: Record<string, PromoRule>;
  storeSettings: StoreSettings;

  // Cart & wishlist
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

  // Orders CRUD
  placeOrder: (order: OrderRecord) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  deleteOrder: (orderId: string) => void;

  // Products CRUD
  addProduct: (product: Product) => void;
  updateProduct: (productId: string, patch: ProductOverride) => void;
  deleteProduct: (productId: string) => void;

  // Categories CRUD
  addCategory: (cat: CategoryInfo) => void;
  updateCategory: (slug: string, patch: Partial<CategoryInfo>) => void;
  deleteCategory: (slug: string) => void;

  // Brands CRUD
  addBrand: (brandName: string) => { ok: boolean; message: string };
  deleteBrand: (brandName: string) => void;

  // Promo Codes CRUD
  savePromoCode: (code: string, rule: PromoRule) => void;
  deletePromoCode: (code: string) => void;

  // Settings & Hero Banners
  heroSlides: HeroSlide[];
  addHeroSlide: (slide: HeroSlide) => void;
  deleteHeroSlide: (id: string) => void;
  resetHeroSlides: () => void;
  updateStoreSettings: (patch: Partial<StoreSettings>) => void;
  resetCatalogChanges: () => void;

  // Auth & API status
  apiConnected: boolean;
  adminUser: AdminSessionUser | null;
  adminLoggedIn: boolean;
  loginAdmin: (identifier: string, password: string) => Promise<{ ok: boolean; message: string }>;
  logoutAdmin: () => void;
  refreshCatalog: () => Promise<void>;
  hasAdminPermission: (moduleKey: string) => boolean;
  customerUser: CustomerUser | null;
  loginCustomer: (phone: string, name?: string) => void;
  logoutCustomer: () => void;

  // Totals & UI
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
  customProducts: 'aashirwad_custom_products_v1',
  productOverrides: 'aashirwad_product_overrides_v1',
  deletedIds: 'aashirwad_deleted_products_v1',
  customCategories: 'aashirwad_custom_categories_v1',
  categoryOverrides: 'aashirwad_category_overrides_v1',
  deletedCategorySlugs: 'aashirwad_deleted_categories_v1',
  brands: 'aashirwad_brands_v1',
  promos: 'aashirwad_promos_v1',
  settings: 'aashirwad_settings_v1',
  heroSlides: 'aashirwad_hero_slides_v1',
  adminSession: 'aashirwad_admin_session_v1',
  customerUser: 'aashirwad_customer_v1',
};

const DEMO_ADMIN_EMAIL = BUSINESS_CONFIG.email.toLowerCase();
const DEMO_ADMIN_PHONE = BUSINESS_CONFIG.whatsappNumber.slice(-10);
const DEMO_ADMIN_PASSWORD =
  process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'Aashirwad@2026';

const DEFAULT_SETTINGS: StoreSettings = {
  freeDeliveryThreshold: BUSINESS_CONFIG.freeDeliveryThreshold,
  standardDeliveryFee: BUSINESS_CONFIG.standardDeliveryFee,
  expressPromise: BUSINESS_CONFIG.expressPromise,
  phoneDisplay: BUSINESS_CONFIG.phoneDisplay,
  whatsappNumber: BUSINESS_CONFIG.whatsappNumber,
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
  // Deterministic SSR-safe defaults; localStorage/sessionStorage hydrate after mount
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>({});

  // Products state
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [dbProducts, setDbProducts] = useState<Product[] | null>(null);
  const [productOverrides, setProductOverrides] = useState<Record<string, ProductOverride>>({});
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  // Categories state
  const [customCategories, setCustomCategories] = useState<CategoryInfo[]>([]);
  const [dbCategories, setDbCategories] = useState<CategoryInfo[] | null>(null);
  const [categoryOverrides, setCategoryOverrides] = useState<Record<string, Partial<CategoryInfo>>>({});
  const [deletedCategorySlugs, setDeletedCategorySlugs] = useState<string[]>([]);

  // Brands, Promos, Settings
  const [allBrands, setAllBrands] = useState<string[]>(BRANDS);
  const [promoCodes, setPromoCodes] = useState<Record<string, PromoRule>>(BUSINESS_CONFIG.promoCodes);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);

  // Auth & Backend connectivity
  const [apiConnected, setApiConnected] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(null);
  const [adminLoggedIn, setAdminLoggedIn] = useState<boolean>(false);
  const [customerUser, setCustomerUser] = useState<CustomerUser | null>(null);

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Hydrate persisted client storage once after mount (prevents Next.js hydration mismatches)
  useEffect(() => {
    setCart(loadJSON(STORAGE_KEYS.cart, []));
    setWishlist(loadJSON(STORAGE_KEYS.wishlist, []));
    setOrders(loadJSON(STORAGE_KEYS.orders, []));
    setCustomReviews(loadJSON(STORAGE_KEYS.reviews, {}));
    setCustomProducts(loadJSON(STORAGE_KEYS.customProducts, []));
    setProductOverrides(loadJSON(STORAGE_KEYS.productOverrides, {}));
    setDeletedIds(loadJSON(STORAGE_KEYS.deletedIds, []));
    setCustomCategories(loadJSON(STORAGE_KEYS.customCategories, []));
    setCategoryOverrides(loadJSON(STORAGE_KEYS.categoryOverrides, {}));
    setDeletedCategorySlugs(loadJSON(STORAGE_KEYS.deletedCategorySlugs, []));
    setAllBrands(loadJSON(STORAGE_KEYS.brands, BRANDS));
    setPromoCodes(loadJSON(STORAGE_KEYS.promos, BUSINESS_CONFIG.promoCodes));
    setStoreSettings(loadJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS));
    setHeroSlides(loadJSON(STORAGE_KEYS.heroSlides, DEFAULT_HERO_SLIDES));
    setCustomerUser(loadJSON(STORAGE_KEYS.customerUser, null));
    try {
      if (sessionStorage.getItem(STORAGE_KEYS.adminSession) === 'true') {
        setAdminLoggedIn(true);
        setAdminUser({
          name: BUSINESS_CONFIG.ownerName,
          email: BUSINESS_CONFIG.email,
          phone: BUSINESS_CONFIG.whatsappNumber.slice(-10),
          role: 'super_admin',
          permissions: [...ALL_ADMIN_MODULES],
        });
      }
    } catch {}
    setHydrated(true);
  }, []);

  // Persist everything cleanly only AFTER hydration completes
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart)); } catch {} }, [hydrated, cart]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist)); } catch {} }, [hydrated, wishlist]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(customReviews)); } catch {} }, [hydrated, customReviews]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders)); } catch {} }, [hydrated, orders]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.customProducts, JSON.stringify(customProducts)); } catch {} }, [hydrated, customProducts]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.productOverrides, JSON.stringify(productOverrides)); } catch {} }, [hydrated, productOverrides]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.deletedIds, JSON.stringify(deletedIds)); } catch {} }, [hydrated, deletedIds]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.customCategories, JSON.stringify(customCategories)); } catch {} }, [hydrated, customCategories]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.categoryOverrides, JSON.stringify(categoryOverrides)); } catch {} }, [hydrated, categoryOverrides]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.deletedCategorySlugs, JSON.stringify(deletedCategorySlugs)); } catch {} }, [hydrated, deletedCategorySlugs]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.brands, JSON.stringify(allBrands)); } catch {} }, [hydrated, allBrands]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.promos, JSON.stringify(promoCodes)); } catch {} }, [hydrated, promoCodes]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(storeSettings)); } catch {} }, [hydrated, storeSettings]);
  useEffect(() => { if (!hydrated) return; try { localStorage.setItem(STORAGE_KEYS.heroSlides, JSON.stringify(heroSlides)); } catch {} }, [hydrated, heroSlides]);
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (customerUser) localStorage.setItem(STORAGE_KEYS.customerUser, JSON.stringify(customerUser));
      else localStorage.removeItem(STORAGE_KEYS.customerUser);
    } catch {}
  }, [hydrated, customerUser]);

  const allProducts = useMemo(() => {
    const base = dbProducts && dbProducts.length > 0 ? [...customProducts, ...dbProducts] : [...customProducts, ...PRODUCTS];
    return base
      .filter((p) => !deletedIds.includes(p.id))
      .map((p) => {
        const ov = productOverrides[p.id];
        if (!ov) return p;
        const nextPrice = ov.price ?? p.price;
        const nextMrp = ov.mrp ?? p.mrp;
        const nextStock = ov.inStock ?? p.inStock;
        const nextVariants = ov.variants
          ? ov.variants
          : p.variants.map((v, idx) => ({
              ...v,
              inStock: nextStock,
              ...(idx === 0 ? { price: nextPrice, mrp: nextMrp } : {}),
            }));
        return {
          ...p,
          ...ov,
          price: nextPrice,
          mrp: nextMrp,
          inStock: nextStock,
          variants: nextVariants,
        };
      });
  }, [dbProducts, customProducts, productOverrides, deletedIds]);

  const allCategories = useMemo(() => {
    const base = dbCategories && dbCategories.length > 0 ? [...dbCategories, ...customCategories] : [...CATEGORIES, ...customCategories];
    return base
      .filter((c) => !deletedCategorySlugs.includes(c.slug))
      .map((c) => {
        const ov = categoryOverrides[c.slug];
        return ov ? { ...c, ...ov } : c;
      });
  }, [dbCategories, customCategories, categoryOverrides, deletedCategorySlugs]);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const data = await api.get<{
        products: Array<Record<string, unknown>>;
        categories: Array<Record<string, unknown>>;
        brands: Array<Record<string, unknown>>;
        content?: { settings?: Partial<StoreSettings>; heroBanners?: HeroSlide[] } | null;
      }>('/catalog');
      if (Array.isArray(data.products) && data.products.length > 0) {
        const mapped: Product[] = data.products.map((p) => {
          const images = Array.isArray(p.images) ? (p.images as string[]) : [];
          const variants = Array.isArray(p.variants) ? (p.variants as Product['variants']) : [];
          const id = String(p._id || p.legacyId || p.slug);
          return {
            _id: String(p._id || ''),
            id,
            slug: String(p.slug || id),
            sku: String(p.sku || ''),
            name: String(p.name || ''),
            subtitle: String(p.shortDescription || p.subtitle || ''),
            category: String(p.category || 'stainless-steel-utensils'),
            subcategory: String(p.subcategory || ''),
            brand: String(p.brand || 'Aashirwad Craft'),
            material: String(p.material || ''),
            weight: String(p.weight || ''),
            size: String(p.size || ''),
            capacity: String(p.capacity || ''),
            color: String(p.color || ''),
            gauge: String(p.gauge || ''),
            gstPercent: Number(p.gstPercent ?? 12),
            stockQty: Number(p.stockQty ?? 0),
            lowStockThreshold: Number(p.lowStockThreshold ?? 5),
            usage: Array.isArray(p.usage) ? (p.usage as string[]) : [],
            badge: (p.badge || undefined) as Product['badge'],
            price: Number(p.price ?? 0),
            mrp: Number(p.mrp ?? p.price ?? 0),
            rating: Number(p.rating ?? 4.8),
            reviewCount: Number(p.reviewCount ?? 0),
            inStock: Boolean(p.inStock ?? true),
            isFeatured: Boolean(p.isFeatured),
            isBestSeller: Boolean(p.isBestSeller),
            isNewArrival: Boolean(p.isNewArrival),
            isCombo: Boolean(p.isCombo),
            isActive: p.isActive !== false,
            soldCount: Number(p.soldCount ?? 0),
            imageBases: images.length ? images : ['cat-stainless-steel'],
            imageAlts: Array.isArray(p.imageAlts) ? (p.imageAlts as string[]) : [String(p.name || '')],
            description: String(p.description || ''),
            highlights: Array.isArray(p.highlights) ? (p.highlights as string[]) : [],
            specs: (p.specs as Record<string, string>) || {},
            inTheBox: Array.isArray(p.inTheBox) ? (p.inTheBox as string[]) : [],
            careInstructions: Array.isArray(p.careInstructions) ? (p.careInstructions as string[]) : [],
            variants: variants.length
              ? variants
              : [{ id: `${id}-std`, label: 'Standard', capacityOrSize: 'Standard', price: Number(p.price ?? 0), mrp: Number(p.mrp ?? 0), sku: String(p.sku || ''), inStock: Boolean(p.inStock ?? true) }],
            reviews: [],
            addonIds: Array.isArray(p.addonIds) ? (p.addonIds as string[]) : [],
            crossSellIds: Array.isArray(p.crossSellIds) ? (p.crossSellIds as string[]) : [],
            relatedIds: Array.isArray(p.relatedIds) ? (p.relatedIds as string[]) : [],
            seoTitle: String(p.seoTitle || ''),
            seoDescription: String(p.seoDescription || ''),
          };
        });
        setDbProducts(mapped);
        setDeletedIds([]);
      }
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        const mappedCats: CategoryInfo[] = data.categories.map((c) => ({
          _id: String(c._id || ''),
          slug: String(c.slug || ''),
          name: String(c.name || ''),
          shortName: String(c.shortName || c.name || ''),
          group: (c.group as CategoryInfo['group']) || 'Cookware & Metals',
          description: String(c.description || ''),
          imageBase: String(c.image || 'cat-stainless-steel'),
          alt: String(c.alt || c.name || ''),
          featuredMaterials: Array.isArray(c.featuredMaterials) ? (c.featuredMaterials as string[]) : [],
          megaHighlights: [],
          subcategories: Array.isArray(c.subcategories) ? (c.subcategories as string[]) : [],
          recommendedCategorySlugs: Array.isArray(c.recommendedCategorySlugs) ? (c.recommendedCategorySlugs as string[]) : [],
          displayOrder: Number(c.displayOrder ?? 0),
          isActive: c.isActive !== false,
          seoTitle: String(c.seoTitle || ''),
          seoDescription: String(c.seoDescription || ''),
        }));
        setDbCategories(mappedCats);
      }
      if (Array.isArray(data.brands) && data.brands.length > 0) {
        setAllBrands(data.brands.map((b) => String(b.name || '')).filter(Boolean));
      }
      if (data.content?.settings) {
        setStoreSettings((prev) => ({ ...prev, ...data.content!.settings }));
      }
      if (Array.isArray(data.content?.heroBanners) && data.content.heroBanners.length > 0) {
        setHeroSlides(data.content.heroBanners);
      }
    } catch {
      // Keep local snapshot cleanly on network/empty error
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const health = await checkApiHealth();
      if (!active) return;
      setApiConnected(health.ok && health.mongoConnected);
      if (health.ok && health.mongoConnected) {
        await refreshCatalog();
        const existingToken = getAdminToken();
        if (existingToken) {
          try {
            const me = await api.get<{ user: AdminSessionUser }>('/auth/me');
            if (active && me?.user) {
              setAdminUser(me.user);
              setAdminLoggedIn(true);
            }
          } catch {
            setAdminToken(null);
          }
        }
      }
    })();
    return () => { active = false; };
  }, [refreshCatalog]);

  const addToCart = useCallback(
    (productId: string, variantId?: string, qty = 1, openDrawer = true) => {
      const product = allProducts.find((p) => p.id === productId);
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
    [allProducts, showToast]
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
      setCart((prev) => prev.filter((item) => !(item.productId === productId && item.variantId === variantId)));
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
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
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

  // Orders CRUD
  const placeOrder = useCallback(
    (order: OrderRecord) => {
      setOrders((prev) => [{ ...order, status: order.status || 'Pending' }, ...prev]);
      setCart([]);
      setPromoCode(null);
      if (apiConnected) {
        void api.post('/orders', order).catch(() => {
          // already saved locally
        });
      }
    },
    [apiConnected]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, status } : o)));
      showToast(`Order ${orderId} updated to ${status}`);
    },
    [showToast]
  );

  const deleteOrder = useCallback(
    (orderId: string) => {
      setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
      showToast(`Order ${orderId} deleted`);
    },
    [showToast]
  );

  // Products CRUD
  const addProduct = useCallback(
    (product: Product) => {
      setCustomProducts((prev) => [product, ...prev]);
      showToast(`Added "${product.name}" live`);
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (productId: string, patch: ProductOverride) => {
      setProductOverrides((prev) => ({
        ...prev,
        [productId]: { ...(prev[productId] || {}), ...patch },
      }));
      showToast('Product updated live');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setDeletedIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
      showToast('Product deleted from storefront');
    },
    [showToast]
  );

  // Categories CRUD
  const addCategory = useCallback(
    (cat: CategoryInfo) => {
      setDeletedCategorySlugs((prev) => prev.filter((s) => s !== cat.slug));
      setCustomCategories((prev) => [...prev.filter((c) => c.slug !== cat.slug), cat]);
      showToast(`Category "${cat.name}" added live`);
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (slug: string, patch: Partial<CategoryInfo>) => {
      setCategoryOverrides((prev) => ({
        ...prev,
        [slug]: { ...(prev[slug] || {}), ...patch },
      }));
      showToast('Category updated live');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (slug: string) => {
      setDeletedCategorySlugs((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
      showToast('Category removed from storefront');
    },
    [showToast]
  );

  // Brands CRUD
  const addBrand = useCallback(
    (brandName: string) => {
      const trimmed = brandName.trim();
      if (!trimmed) return { ok: false, message: 'Enter a brand name.' };
      if (allBrands.some((b) => b.toLowerCase() === trimmed.toLowerCase())) {
        return { ok: false, message: 'Brand already exists.' };
      }
      setAllBrands((prev) => [...prev, trimmed]);
      showToast(`Brand "${trimmed}" added`);
      return { ok: true, message: 'Brand added.' };
    },
    [allBrands, showToast]
  );

  const deleteBrand = useCallback(
    (brandName: string) => {
      setAllBrands((prev) => prev.filter((b) => b !== brandName));
      showToast(`Brand "${brandName}" removed`);
    },
    [showToast]
  );

  // Promo Codes CRUD
  const savePromoCode = useCallback(
    (code: string, rule: PromoRule) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return;
      setPromoCodes((prev) => ({ ...prev, [normalized]: rule }));
      showToast(`Promo "${normalized}" saved`);
    },
    [showToast]
  );

  const deletePromoCode = useCallback(
    (code: string) => {
      setPromoCodes((prev) => {
        const next = { ...prev };
        delete next[code];
        return next;
      });
      if (promoCode === code) setPromoCode(null);
      showToast(`Promo "${code}" deleted`);
    },
    [promoCode, showToast]
  );

  // Settings
  const updateStoreSettings = useCallback(
    (patch: Partial<StoreSettings>) => {
      setStoreSettings((prev) => ({ ...prev, ...patch }));
      showToast('Store settings saved');
    },
    [showToast]
  );

  const addHeroSlide = useCallback(
    (slide: HeroSlide) => {
      setHeroSlides((prev) => [...prev, slide]);
      showToast('Hero banner added to homepage');
    },
    [showToast]
  );

  const deleteHeroSlide = useCallback(
    (id: string) => {
      setHeroSlides((prev) => prev.filter((s) => s.id !== id));
      showToast('Hero banner removed from homepage');
    },
    [showToast]
  );

  const resetHeroSlides = useCallback(() => {
    setHeroSlides(DEFAULT_HERO_SLIDES);
    showToast('Hero banners reset to defaults');
  }, [showToast]);

  const resetCatalogChanges = useCallback(() => {
    setCustomProducts([]);
    setProductOverrides({});
    setDeletedIds([]);
    setCustomCategories([]);
    setCategoryOverrides({});
    setDeletedCategorySlugs([]);
    setAllBrands(BRANDS);
    setPromoCodes(BUSINESS_CONFIG.promoCodes);
    setStoreSettings(DEFAULT_SETTINGS);
    setHeroSlides(DEFAULT_HERO_SLIDES);
    showToast('All catalog & settings reset to defaults');
  }, [showToast]);

  // Auth
  const loginAdmin = useCallback(
    async (identifier: string, password: string) => {
      if (apiConnected) {
        try {
          const data = await api.post<{ token: string; user: AdminSessionUser }>('/auth/login', {
            identifier,
            password,
          });
          setAdminToken(data.token);
          setAdminUser(data.user);
          setAdminLoggedIn(true);
          try { sessionStorage.setItem(STORAGE_KEYS.adminSession, 'true'); } catch {}
          showToast(`Signed in as ${data.user.name} (${data.user.role.replace('_', ' ')})`);
          return { ok: true, message: 'Signed in securely.' };
        } catch (err) {
          return {
            ok: false,
            message: err instanceof Error ? err.message : 'Server login failed.',
          };
        }
      }

      // Local demo fallback when backend/MongoDB is offline
      const cleanId = identifier.trim().toLowerCase();
      const digits = identifier.replace(/\D/g, '').slice(-10);
      const validId =
        cleanId === 'admin' ||
        cleanId === DEMO_ADMIN_EMAIL ||
        digits === DEMO_ADMIN_PHONE;
      if (!validId) {
        return { ok: false, message: `Use ${BUSINESS_CONFIG.email}, ${DEMO_ADMIN_PHONE}, or "admin".` };
      }
      if (password !== DEMO_ADMIN_PASSWORD) {
        return { ok: false, message: 'Incorrect password. Check the demo login hint below.' };
      }
      setAdminUser({
        name: BUSINESS_CONFIG.ownerName,
        email: BUSINESS_CONFIG.email,
        phone: DEMO_ADMIN_PHONE,
        role: 'super_admin',
        permissions: [...ALL_ADMIN_MODULES],
      });
      setAdminLoggedIn(true);
      try { sessionStorage.setItem(STORAGE_KEYS.adminSession, 'true'); } catch {}
      showToast(`Signed in (Offline Demo Mode · ${BUSINESS_CONFIG.ownerName})`);
      return { ok: true, message: 'Signed in (Offline Demo Mode).' };
    },
    [apiConnected, showToast]
  );

  const logoutAdmin = useCallback(() => {
    if (apiConnected && getAdminToken()) {
      void api.post('/auth/logout').catch(() => {});
    }
    setAdminToken(null);
    setAdminUser(null);
    setAdminLoggedIn(false);
    try { sessionStorage.removeItem(STORAGE_KEYS.adminSession); } catch {}
    showToast('Signed out from Admin Portal');
  }, [apiConnected, showToast]);

  const hasAdminPermission = useCallback(
    (moduleKey: string) => {
      if (!adminUser) return false;
      if (adminUser.role === 'super_admin') return true;
      return adminUser.permissions.includes(moduleKey);
    },
    [adminUser]
  );

  const loginCustomer = useCallback(
    (phone: string, name?: string) => {
      const cleaned = phone.replace(/\D/g, '').slice(-10);
      setCustomerUser({ name: name?.trim() || 'Valued Customer', phone: cleaned || phone.trim() });
      showToast('Signed in! Your orders and wishlist are saved on this device.');
    },
    [showToast]
  );

  const logoutCustomer = useCallback(() => {
    setCustomerUser(null);
    showToast('Signed out');
  }, [showToast]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = allProducts.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      return sum + (variant?.price ?? product?.price ?? 0) * item.quantity;
    }, 0);
  }, [cart, allProducts]);

  const promoDiscount = useMemo(() => {
    if (!promoCode) return 0;
    const rule = promoCodes[promoCode];
    if (!rule) return 0;
    return Math.min(Math.round((cartSubtotal * rule.percent) / 100), rule.maxDiscount);
  }, [promoCode, promoCodes, cartSubtotal]);

  const applyPromoCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      const rule = promoCodes[normalized];
      if (!rule) {
        const available = Object.keys(promoCodes).join(', ');
        return { ok: false, message: available ? `Invalid code. Try: ${available}.` : 'Invalid promo code.' };
      }
      setPromoCode(normalized);
      showToast(`Promo ${normalized} applied`);
      return { ok: true, message: `${rule.label} applied!` };
    },
    [promoCodes, showToast]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
    showToast('Promo code removed');
  }, [showToast]);

  const value = useMemo(
    () => ({
      allProducts,
      allCategories,
      allBrands,
      promoCodes,
      storeSettings,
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
      updateOrderStatus,
      deleteOrder,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addBrand,
      deleteBrand,
      savePromoCode,
      deletePromoCode,
      updateStoreSettings,
      heroSlides,
      addHeroSlide,
      deleteHeroSlide,
      resetHeroSlides,
      resetCatalogChanges,
      apiConnected,
      adminUser,
      adminLoggedIn,
      loginAdmin,
      logoutAdmin,
      refreshCatalog,
      hasAdminPermission,
      customerUser,
      loginCustomer,
      logoutCustomer,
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
      allProducts,
      allCategories,
      allBrands,
      promoCodes,
      storeSettings,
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
      updateOrderStatus,
      deleteOrder,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addBrand,
      deleteBrand,
      savePromoCode,
      deletePromoCode,
      updateStoreSettings,
      heroSlides,
      addHeroSlide,
      deleteHeroSlide,
      resetHeroSlides,
      resetCatalogChanges,
      apiConnected,
      adminUser,
      adminLoggedIn,
      loginAdmin,
      logoutAdmin,
      refreshCatalog,
      hasAdminPermission,
      customerUser,
      loginCustomer,
      logoutCustomer,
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
