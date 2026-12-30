import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Boxes,
  Download,
  Eye,
  EyeOff,
  FolderPlus,
  Folders,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  PackagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BUSINESS_CONFIG } from '../config/business';
import { CATEGORY_GROUPS, MATERIALS, USAGE_TAGS } from '../data/categories';
import { CategoryGroup, CategoryInfo, OrderRecord, OrderStatus, Product, ProductVariant } from '../types/store';
import { formatINR, generateOrderId } from '../utils/format';
import { updatePageSEO } from '../utils/seo';
import { OptimizedPicture } from '../components/OptimizedPicture';
import { ImageUploader } from '../components/ImageUploader';

const BADGE_OPTIONS: NonNullable<Product['badge']>[] = [
  'Best Seller',
  'New Arrival',
  'Value Combo',
  'Heritage Craft',
  'ISI Certified',
  'Corporate Gift',
];

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'];

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'settings';

export const AdminPage: React.FC = () => {
  const {
    allProducts,
    allCategories,
    allBrands,
    promoCodes,
    storeSettings,
    orders,
    adminLoggedIn,
    loginAdmin,
    logoutAdmin,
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
    placeOrder,
    updateOrderStatus,
    deleteOrder,
    resetCatalogChanges,
    showToast,
  } = useStore();

  // Auth form
  const [identifier, setIdentifier] = useState(BUSINESS_CONFIG.email);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Product Filters & CRUD State
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState(allBrands[0] || 'Aashirwad Craft');
  const [pCat, setPCat] = useState(allCategories[0]?.slug || 'stainless-steel-utensils');
  const [pMat, setPMat] = useState(MATERIALS[0]);
  const [pPrice, setPPrice] = useState('');
  const [pMrp, setPMrp] = useState('');
  const [pSize, setPSize] = useState('Standard');
  const [pBadge, setPBadge] = useState<string>('New Arrival');
  const [pImages, setPImages] = useState<string[]>(['cat-stainless-steel']);
  const [pDesc, setPDesc] = useState('');
  const [pSubtitle, setPSubtitle] = useState('');
  const [pGauge, setPGauge] = useState('');
  const [pWeight, setPWeight] = useState('');
  const [pLidType, setPLidType] = useState('');
  const [pWarranty, setPWarranty] = useState('');
  const [pFinish, setPFinish] = useState('');
  const [pUsage, setPUsage] = useState<string[]>(['Gas Stove', 'Daily Cooking']);
  const [pBoxText, setPBoxText] = useState('');
  const [pHighlightsText, setPHighlightsText] = useState('');
  const [pCareText, setPCareText] = useState('');
  const [pVariants, setPVariants] = useState<ProductVariant[]>([]);
  const [pAddonIds, setPAddonIds] = useState<string[]>([]);
  const [pInStock, setPInStock] = useState(true);
  const [pFeatured, setPFeatured] = useState(true);
  const [pBestSeller, setPBestSeller] = useState(false);
  const [pCombo, setPCombo] = useState(false);

  // Category CRUD State
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCatSlug, setEditingCatSlug] = useState<string | null>(null);
  const [cName, setCName] = useState('');
  const [cShortName, setCShortName] = useState('');
  const [cGroup, setCGroup] = useState<CategoryGroup>('Cookware & Metals');
  const [cMaterial, setCMaterial] = useState(MATERIALS[0]);
  const [cImages, setCImages] = useState<string[]>(['cat-stainless-steel']);
  const [cDesc, setCDesc] = useState('');

  // Orders Filter & Manual Order Form
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [manualOrderOpen, setManualOrderOpen] = useState(false);
  const [moName, setMoName] = useState('');
  const [moPhone, setMoPhone] = useState('');
  const [moProductId, setMoProductId] = useState(allProducts[0]?.id || '');
  const [moQty, setMoQty] = useState(1);
  const [moPayment, setMoPayment] = useState<'cod' | 'upi' | 'card' | 'netbanking'>('cod');

  // Brands, Promos & Settings State
  const [newBrand, setNewBrand] = useState('');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoPercent, setPromoPercent] = useState('10');
  const [promoMax, setPromoMax] = useState('1000');
  const [promoLabel, setPromoLabel] = useState('');
  const [freeThreshold, setFreeThreshold] = useState(String(storeSettings.freeDeliveryThreshold));
  const [deliveryFee, setDeliveryFee] = useState(String(storeSettings.standardDeliveryFee));
  const [storePhone, setStorePhone] = useState(storeSettings.phoneDisplay);
  const [expressText, setExpressText] = useState(storeSettings.expressPromise);

  useEffect(() => {
    updatePageSEO({
      title: `Admin Portal | ${BUSINESS_CONFIG.shortName}`,
      description: 'Full store CRUD workbench for Aashirwad Bartan & Kitchenware.',
      path: '/admin',
    });
  }, []);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (prodCatFilter !== 'all' && p.category !== prodCatFilter) return false;
      if (q && !`${p.name} ${p.brand} ${p.material}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allProducts, prodSearch, prodCatFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && (o.status || 'Pending') !== orderStatusFilter) return false;
      if (q && !`${o.orderId} ${o.customerName} ${o.phone}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // Open Product Create / Edit
  const openCreateProduct = () => {
    setEditingProductId(null);
    setPName('');
    setPSubtitle('');
    setPBrand(allBrands[0] || 'Aashirwad Craft');
    setPCat(allCategories[0]?.slug || 'stainless-steel-utensils');
    setPMat(MATERIALS[0]);
    setPPrice('');
    setPMrp('');
    setPSize('Standard');
    setPBadge('New Arrival');
    setPImages([]);
    setPDesc('');
    setPGauge('');
    setPWeight('');
    setPLidType('');
    setPWarranty('');
    setPFinish('');
    setPUsage(['Gas Stove', 'Induction Ready', 'Daily Cooking']);
    setPBoxText('');
    setPHighlightsText('');
    setPCareText('');
    setPVariants([
      { id: `v-${Date.now()}`, label: 'Standard', capacityOrSize: 'Standard', price: 0, mrp: 0, sku: `AB-${Date.now().toString().slice(-5)}`, inStock: true },
    ]);
    setPAddonIds([]);
    setPInStock(true);
    setPFeatured(true);
    setPBestSeller(false);
    setPCombo(false);
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPSubtitle(p.subtitle || '');
    setPBrand(p.brand);
    setPCat(p.category);
    setPMat(p.material);
    setPPrice(String(p.price));
    setPMrp(String(p.mrp));
    setPSize(p.variants[0]?.label || 'Standard');
    setPBadge(p.badge || '');
    setPImages([...p.imageBases]);
    setPDesc(p.description);
    setPGauge(p.specs.Thickness || p.specs.Gauge || '');
    setPWeight(p.specs.Weight || '');
    setPLidType(p.specs['Lid Type'] || p.specs['Lid Included'] || '');
    setPWarranty(p.specs.Warranty || '');
    setPFinish(p.specs.Finish || '');
    setPUsage([...p.usage]);
    setPBoxText(p.inTheBox.join('\n'));
    setPHighlightsText(p.highlights.join('\n'));
    setPCareText(p.careInstructions.join('\n'));
    setPVariants(p.variants.map((v) => ({ ...v })));
    setPAddonIds([...(p.addonIds || [])]);
    setPInStock(p.inStock);
    setPFeatured(Boolean(p.isFeatured));
    setPBestSeller(Boolean(p.isBestSeller));
    setPCombo(Boolean(p.isCombo));
    setProductModalOpen(true);
  };

  const toggleUsage = (tag: string) => {
    setPUsage((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const toggleAddon = (id: string) => {
    setPAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const updateVariantRow = (idx: number, patch: Partial<ProductVariant>) => {
    setPVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  };

  const addVariantRow = () => {
    setPVariants((prev) => [
      ...prev,
      {
        id: `v-${Date.now()}-${prev.length}`,
        label: '',
        capacityOrSize: '',
        price: Number(pPrice) || 999,
        mrp: Number(pMrp) || 1299,
        sku: `AB-${Date.now().toString().slice(-5)}-${prev.length + 1}`,
        inStock: true,
      },
    ]);
  };

  const removeVariantRow = (idx: number) => {
    setPVariants((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(pPrice);
    const numMrp = Number(pMrp) || Math.round(numPrice * 1.25);
    if (!pName.trim() || numPrice <= 0) return;

    const finalImages = pImages.length > 0 ? pImages : ['cat-stainless-steel'];
    const finalAlts = finalImages.map((_, i) => `${pName.trim()} photo ${i + 1}`);
    const finalSpecs: Record<string, string> = {
      Brand: pBrand,
      Material: pMat,
      ...(pGauge.trim() ? { 'Gauge / Thickness': pGauge.trim() } : {}),
      ...(pWeight.trim() ? { Weight: pWeight.trim() } : {}),
      ...(pLidType.trim() ? { 'Lid Type': pLidType.trim() } : {}),
      ...(pFinish.trim() ? { Finish: pFinish.trim() } : {}),
      ...(pWarranty.trim() ? { Warranty: pWarranty.trim() } : {}),
    };
    const finalBox = pBoxText.split('\n').map((s) => s.trim()).filter(Boolean);
    const finalHighlights = pHighlightsText.split('\n').map((s) => s.trim()).filter(Boolean);
    const finalCare = pCareText.split('\n').map((s) => s.trim()).filter(Boolean);
    const finalVariants = pVariants
      .filter((v) => v.label.trim())
      .map((v, idx) => ({
        ...v,
        capacityOrSize: v.capacityOrSize.trim() || v.label.trim(),
        price: v.price > 0 ? v.price : idx === 0 ? numPrice : numPrice,
        mrp: v.mrp > 0 ? Math.max(v.mrp, v.price || numPrice) : Math.max(numMrp, v.price || numPrice),
        inStock: pInStock,
      }));

    if (finalVariants.length === 0) {
      finalVariants.push({
        id: 'v-default',
        label: pSize.trim() || 'Standard',
        capacityOrSize: pSize.trim() || 'Standard',
        price: numPrice,
        mrp: Math.max(numMrp, numPrice),
        sku: `AB-${Date.now().toString().slice(-5)}`,
        inStock: pInStock,
      });
    }

    const badgeVal = (pBadge || undefined) as Product['badge'];

    if (editingProductId) {
      updateProduct(editingProductId, {
        name: pName.trim(),
        subtitle: pSubtitle.trim() || `${pBrand} · ${pMat}`,
        brand: pBrand,
        category: pCat,
        material: pMat,
        price: numPrice,
        mrp: Math.max(numMrp, numPrice),
        badge: badgeVal,
        description: pDesc.trim(),
        imageBases: finalImages,
        imageAlts: finalAlts,
        usage: pUsage,
        specs: finalSpecs,
        highlights: finalHighlights.length ? finalHighlights : [`Genuine ${pBrand} quality`],
        inTheBox: finalBox.length ? finalBox : [`1 × ${pName.trim()}`],
        careInstructions: finalCare.length ? finalCare : ['Follow manufacturer care instructions.'],
        variants: finalVariants,
        addonIds: pAddonIds,
        inStock: pInStock,
        isFeatured: pFeatured,
        isBestSeller: pBestSeller,
        isCombo: pCombo,
      });
    } else {
      const id = `custom-${Date.now()}`;
      addProduct({
        id,
        slug: `${slugify(pName)}-${Date.now().toString().slice(-4)}`,
        name: pName.trim(),
        subtitle: pSubtitle.trim() || `${pBrand} · ${pMat}`,
        category: pCat,
        brand: pBrand,
        material: pMat,
        usage: pUsage,
        badge: badgeVal,
        price: numPrice,
        mrp: Math.max(numMrp, numPrice),
        rating: 4.8,
        reviewCount: 1,
        inStock: pInStock,
        isFeatured: pFeatured,
        isBestSeller: pBestSeller,
        isCombo: pCombo,
        imageBases: finalImages,
        imageAlts: finalAlts,
        description:
          pDesc.trim() || `Genuine ${pBrand} product available at ${BUSINESS_CONFIG.name}.`,
        highlights: finalHighlights.length
          ? finalHighlights
          : [`Genuine ${pBrand} quality`, `GST Invoice included`],
        specs: finalSpecs,
        inTheBox: finalBox.length ? finalBox : [`1 × ${pName.trim()}`],
        careInstructions: finalCare.length ? finalCare : ['Follow manufacturer care guide.'],
        variants: finalVariants,
        addonIds: pAddonIds,
        reviews: [],
      });
    }
    setProductModalOpen(false);
  };

  // Open Category Create / Edit
  const openCreateCategory = () => {
    setEditingCatSlug(null);
    setCName('');
    setCShortName('');
    setCGroup('Cookware & Metals');
    setCMaterial(MATERIALS[0]);
    setCImages(['cat-stainless-steel']);
    setCDesc('');
    setCatFormOpen(true);
  };

  const openEditCategory = (cat: CategoryInfo) => {
    setEditingCatSlug(cat.slug);
    setCName(cat.name);
    setCShortName(cat.shortName);
    setCGroup(cat.group);
    setCMaterial(cat.featuredMaterials[0] || MATERIALS[0]);
    setCImages([cat.imageBase]);
    setCDesc(cat.description);
    setCatFormOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;
    const chosenImg = cImages[0] || 'cat-stainless-steel';
    if (editingCatSlug) {
      updateCategory(editingCatSlug, {
        name: cName.trim(),
        shortName: cShortName.trim() || cName.trim(),
        group: cGroup,
        featuredMaterials: [cMaterial],
        imageBase: chosenImg,
        alt: cName.trim(),
        description: cDesc.trim(),
      });
    } else {
      const slug = slugify(cName) || `category-${Date.now()}`;
      addCategory({
        slug,
        name: cName.trim(),
        shortName: cShortName.trim() || cName.trim(),
        group: cGroup,
        featuredMaterials: [cMaterial],
        imageBase: chosenImg,
        alt: cName.trim(),
        description:
          cDesc.trim() || `Shop genuine ${cName.trim()} at ${BUSINESS_CONFIG.name}, ${BUSINESS_CONFIG.city}.`,
        megaHighlights: [{ label: cName.trim(), query: cName.trim().toLowerCase() }],
      });
    }
    setCatFormOpen(false);
  };

  const handleCreateManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const product = allProducts.find((p) => p.id === moProductId) || allProducts[0];
    if (!product || !moName.trim() || !moPhone.trim()) return;
    const total = product.price * moQty;
    const record: OrderRecord = {
      orderId: generateOrderId(),
      placedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      status: 'Confirmed',
      customerName: moName.trim(),
      phone: moPhone.trim(),
      email: 'walk-in@store.local',
      address: `${BUSINESS_CONFIG.streetAddress} (Walk-in / Phone Order)`,
      city: BUSINESS_CONFIG.city,
      pincode: BUSINESS_CONFIG.postalCode,
      deliveryMethod: 'pickup',
      paymentMethod: moPayment,
      paymentDetail: `${moPayment.toUpperCase()} (Admin Entry)`,
      items: [
        {
          name: product.name,
          variantLabel: product.variants[0]?.label || 'Standard',
          quantity: moQty,
          price: product.price,
          imageBase: product.imageBases[0],
        },
      ],
      subtotal: total,
      discount: 0,
      deliveryFee: 0,
      total,
    };
    placeOrder(record);
    showToast(`Manual order ${record.orderId} created`);
    setMoName('');
    setMoPhone('');
    setMoQty(1);
    setManualOrderOpen(false);
  };

  const exportOrdersCSV = () => {
    if (orders.length === 0) {
      showToast('No orders to export yet.');
      return;
    }
    const header = ['Order ID', 'Date', 'Status', 'Customer', 'Phone', 'Payment', 'Total (INR)', 'Items'];
    const rows = orders.map((o) => [
      o.orderId,
      `"${o.placedAt}"`,
      o.status || 'Pending',
      `"${o.customerName}"`,
      o.phone,
      `"${o.paymentDetail}"`,
      o.total,
      `"${o.items.map((i) => `${i.name} x${i.quantity}`).join('; ')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aashirwad-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Orders CSV downloaded');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginAdmin(identifier, password);
    if (!res.ok) setAuthError(res.message);
    else {
      setAuthError(null);
      setPassword('');
    }
  };

  // =========================================================================
  // LOGIN GATE
  // =========================================================================
  if (!adminLoggedIn) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-14 sm:px-6">
        <div className="w-full rounded-3xl border border-[#E5DED4] bg-white p-7 shadow-[0_18px_45px_rgba(51,51,51,0.08)] sm:p-9">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EAEC] text-[#8B1E2D]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-center font-display text-3xl font-medium text-[#333333]">
            Admin Sign In
          </h1>
          <p className="mt-1.5 text-center text-xs text-[#78716A]">
            {BUSINESS_CONFIG.name} · Full CRUD Management Portal
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-id" className="mb-1 block text-xs font-semibold text-[#333333]">
                Admin Email or Mobile
              </label>
              <input
                id="admin-id"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3.5 text-sm focus:border-[#8B1E2D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-pw" className="mb-1 block text-xs font-semibold text-[#333333]">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="h-11 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] pr-11 pl-3.5 text-sm focus:border-[#8B1E2D] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#78716A]"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="flex items-start gap-2 rounded-xl bg-[#FEF3F2] p-3 text-xs text-[#b42318]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-shimmer h-11 w-full cursor-pointer rounded-full bg-[#8B1E2D] text-sm font-semibold text-white hover:bg-[#6B1622]"
            >
              Sign In to Admin Portal
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-[#E5DED4] bg-[#F8F5F0] p-4 text-[11px] leading-relaxed text-[#5F5A54]">
            <p className="flex items-center gap-1.5 font-semibold text-[#333333]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#8B1E2D]" />
              Local Demo Credentials
            </p>
            <p className="mt-1">
              Login: <code>{BUSINESS_CONFIG.email}</code> or <code>9253888999</code> or <code>admin</code>
            </p>
            <p>Password: <code>Aashirwad@2026</code></p>
          </div>
        </div>
      </div>
    );
  }

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const outOfStockCount = allProducts.filter((p) => !p.inStock).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DED4] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#8B1E2D] uppercase">
            Admin Portal · {BUSINESS_CONFIG.ownerName}
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#333333]">
            Store Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetCatalogChanges}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-medium text-[#5F5A54] hover:border-[#8B1E2D] hover:text-[#8B1E2D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <Link
            to="/"
            className="inline-flex h-10 items-center rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-semibold text-[#333333] hover:border-[#8B1E2D]"
          >
            View Live Store
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#333333] px-4 text-xs font-semibold text-white hover:bg-[#8B1E2D]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: `Products (${allProducts.length})`, icon: Boxes },
            { id: 'categories', label: `Categories (${allCategories.length})`, icon: Folders },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
            { id: 'settings', label: 'Brands, Promos & Settings', icon: Settings },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-semibold transition-colors ${
              activeTab === id
                ? 'bg-[#8B1E2D] text-white'
                : 'border border-[#E5DED4] bg-white text-[#333333] hover:border-[#8B1E2D]'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E5DED4] bg-white p-5">
              <IndianRupee className="h-5 w-5 text-[#8B1E2D]" />
              <p className="mt-3 text-xs text-[#78716A]">Recorded Revenue</p>
              <p className="mt-0.5 text-2xl font-bold text-[#333333]">{formatINR(totalRevenue)}</p>
            </div>
            <div className="rounded-2xl border border-[#E5DED4] bg-white p-5">
              <ShoppingBag className="h-5 w-5 text-[#8B1E2D]" />
              <p className="mt-3 text-xs text-[#78716A]">Total Orders</p>
              <p className="mt-0.5 text-2xl font-bold text-[#333333]">{orders.length}</p>
            </div>
            <div className="rounded-2xl border border-[#E5DED4] bg-white p-5">
              <Boxes className="h-5 w-5 text-[#8B1E2D]" />
              <p className="mt-3 text-xs text-[#78716A]">Products / Categories</p>
              <p className="mt-0.5 text-2xl font-bold text-[#333333]">
                {allProducts.length} / {allCategories.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DED4] bg-white p-5">
              <AlertCircle className="h-5 w-5 text-[#C89B4B]" />
              <p className="mt-3 text-xs text-[#78716A]">Out of Stock</p>
              <p className="mt-0.5 text-2xl font-bold text-[#333333]">{outOfStockCount}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => { setActiveTab('products'); openCreateProduct(); }}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#8B1E2D] px-6 text-xs font-semibold text-white hover:bg-[#6B1622]"
            >
              <PackagePlus className="h-4 w-4" />
              Add New Product
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('categories'); openCreateCategory(); }}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#8B1E2D] bg-white px-6 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F6EAEC]"
            >
              <FolderPlus className="h-4 w-4" />
              Add New Category
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('orders'); setManualOrderOpen(true); }}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#E5DED4] bg-white px-6 text-xs font-semibold text-[#333333] hover:border-[#8B1E2D]"
            >
              <Plus className="h-4 w-4" />
              Create Walk-in Order
            </button>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS CRUD TAB */}
      {activeTab === 'products' && (
        <div className="mt-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative min-w-[210px] flex-1 max-w-xs">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78716A]" />
                <input
                  type="search"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search product or brand..."
                  className="h-10 w-full rounded-full border border-[#E5DED4] bg-white pr-3 pl-9 text-xs focus:border-[#8B1E2D] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter by category"
                value={prodCatFilter}
                onChange={(e) => setProdCatFilter(e.target.value)}
                className="h-10 cursor-pointer rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-medium focus:border-[#8B1E2D] focus:outline-none"
              >
                <option value="all">All Categories</option>
                {allCategories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={openCreateProduct}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#8B1E2D] px-5 text-xs font-semibold text-white hover:bg-[#6B1622]"
            >
              <PackagePlus className="h-4 w-4" />
              Add Product
            </button>
          </div>

          {productModalOpen && (
            <form
              onSubmit={handleSaveProduct}
              className="space-y-6 rounded-3xl border border-[#8B1E2D]/30 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-[#E5DED4] pb-3">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#333333]">
                    {editingProductId ? 'Edit Product & Utensil Details' : 'Add New Product / Utensil'}
                  </h2>
                  <p className="text-xs text-[#78716A]">Upload multiple real photos, add sizes/capacities, specs, and paired add-ons.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-[#F8F5F0]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* 1. REAL MULTI-PHOTO UPLOADER */}
              <ImageUploader images={pImages} onChange={setPImages} multiple label="Product Photos (Upload from PC/Phone, Paste URL, or Pick Library)" />

              {/* 2. BASIC INFO */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="pm-name" className="mb-1 block text-xs font-semibold">Product Name *</label>
                  <input id="pm-name" required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="e.g. Heavy Tri-Ply Stainless Steel Kadhai" className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="pm-brand" className="mb-1 block text-xs font-semibold">Brand</label>
                  <select id="pm-brand" value={pBrand} onChange={(e) => setPBrand(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm">
                    {allBrands.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="pm-sub" className="mb-1 block text-xs font-semibold">Short Tagline / Subtitle</label>
                  <input id="pm-sub" value={pSubtitle} onChange={(e) => setPSubtitle(e.target.value)} placeholder="e.g. 2.6 mm induction base with glass lid & cool-touch handles" className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="pm-badge" className="mb-1 block text-xs font-semibold">Badge</label>
                  <select id="pm-badge" value={pBadge} onChange={(e) => setPBadge(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm">
                    <option value="">None</option>
                    {BADGE_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pm-cat" className="mb-1 block text-xs font-semibold">Category</label>
                  <select id="pm-cat" value={pCat} onChange={(e) => setPCat(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm">
                    {allCategories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pm-mat" className="mb-1 block text-xs font-semibold">Metal / Material</label>
                  <select id="pm-mat" value={pMat} onChange={(e) => setPMat(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm">
                    {MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="pm-price" className="mb-1 block text-xs font-semibold">Price (₹) *</label>
                    <input id="pm-price" type="number" min={1} required value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="pm-mrp" className="mb-1 block text-xs font-semibold">MRP (₹)</label>
                    <input id="pm-mrp" type="number" min={1} value={pMrp} onChange={(e) => setPMrp(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
                  </div>
                </div>
              </div>

              {/* 3. UTENSIL SPECIFICATIONS */}
              <div className="rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/60 p-4">
                <p className="mb-3 text-xs font-semibold tracking-wider text-[#8B1E2D] uppercase">Utensil Specs &amp; Cooktop Compatibility</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <input value={pGauge} onChange={(e) => setPGauge(e.target.value)} placeholder="Gauge / Thickness (e.g. 2.6 mm)" className="h-9 rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs" />
                  <input value={pWeight} onChange={(e) => setPWeight(e.target.value)} placeholder="Weight (e.g. 1.8 kg)" className="h-9 rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs" />
                  <input value={pLidType} onChange={(e) => setPLidType(e.target.value)} placeholder="Lid Type (e.g. Outer Lid / Glass)" className="h-9 rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs" />
                  <input value={pFinish} onChange={(e) => setPFinish(e.target.value)} placeholder="Finish (e.g. Mirror / Hammered)" className="h-9 rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs" />
                  <input value={pWarranty} onChange={(e) => setPWarranty(e.target.value)} placeholder="Warranty (e.g. 5 Years)" className="h-9 rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {USAGE_TAGS.map((tag) => {
                    const active = pUsage.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleUsage(tag)}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                          active ? 'border-[#8B1E2D] bg-[#8B1E2D] text-white' : 'border-[#D8D0C5] bg-white text-[#5F5A54]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. MULTI-SIZE / CAPACITY VARIANTS */}
              <div className="rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/60 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold tracking-wider text-[#8B1E2D] uppercase">
                    Sizes / Capacity Variants ({pVariants.length})
                  </p>
                  <button type="button" onClick={addVariantRow} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#8B1E2D] border border-[#8B1E2D]/30 hover:bg-[#F6EAEC]">
                    <Plus className="h-3 w-3" /> Add Size
                  </button>
                </div>
                <div className="space-y-2">
                  {pVariants.map((v, idx) => (
                    <div key={v.id} className="grid grid-cols-2 gap-2 sm:grid-cols-[1.2fr_1.2fr_0.7fr_0.7fr_0.9fr_auto]">
                      <input value={v.label} onChange={(e) => updateVariantRow(idx, { label: e.target.value })} placeholder="Size (e.g. 3 Litre)" className="h-9 rounded-lg border border-[#D8D0C5] bg-white px-2.5 text-xs" />
                      <input value={v.capacityOrSize} onChange={(e) => updateVariantRow(idx, { capacityOrSize: e.target.value })} placeholder="Note (e.g. Serves 3–4)" className="h-9 rounded-lg border border-[#D8D0C5] bg-white px-2.5 text-xs" />
                      <input type="number" value={v.price || ''} onChange={(e) => updateVariantRow(idx, { price: Number(e.target.value) })} placeholder="Price ₹" className="h-9 rounded-lg border border-[#D8D0C5] bg-white px-2.5 text-xs" />
                      <input type="number" value={v.mrp || ''} onChange={(e) => updateVariantRow(idx, { mrp: Number(e.target.value) })} placeholder="MRP ₹" className="h-9 rounded-lg border border-[#D8D0C5] bg-white px-2.5 text-xs" />
                      <input value={v.sku} onChange={(e) => updateVariantRow(idx, { sku: e.target.value })} placeholder="SKU" className="h-9 rounded-lg border border-[#D8D0C5] bg-white px-2.5 text-xs" />
                      <button type="button" onClick={() => removeVariantRow(idx)} disabled={pVariants.length <= 1} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5DED4] bg-white text-[#b42318] disabled:opacity-40">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. DESCRIPTION, BOX, HIGHLIGHTS & CARE */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <label htmlFor="pm-desc" className="mb-1 block text-xs font-semibold">Full Description</label>
                  <textarea id="pm-desc" rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="Detailed material, cooking performance & warranty info..." className="w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] p-3 text-xs" />
                </div>
                <div>
                  <label htmlFor="pm-box" className="mb-1 block text-xs font-semibold">What’s in the Box (1 item per line)</label>
                  <textarea id="pm-box" rows={3} value={pBoxText} onChange={(e) => setPBoxText(e.target.value)} placeholder={"1 × 26 cm Tri-Ply Kadhai\n1 × Glass Lid\n1 × Care Card"} className="w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] p-3 text-xs" />
                </div>
                <div>
                  <label htmlFor="pm-hl" className="mb-1 block text-xs font-semibold">Key Highlights (1 per line)</label>
                  <textarea id="pm-hl" rows={3} value={pHighlightsText} onChange={(e) => setPHighlightsText(e.target.value)} placeholder={"Heavy 2.6 mm gauge\nGas & Induction safe"} className="w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] p-3 text-xs" />
                </div>
                <div>
                  <label htmlFor="pm-care" className="mb-1 block text-xs font-semibold">Care Instructions (1 per line)</label>
                  <textarea id="pm-care" rows={3} value={pCareText} onChange={(e) => setPCareText(e.target.value)} placeholder={"Hand wash with mild soap\nDry immediately after washing"} className="w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] p-3 text-xs" />
                </div>
              </div>

              {/* 6. RECOMMENDED ADD-ONS (Lids, Tools, Combos) */}
              <div className="rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/60 p-4">
                <p className="mb-2 text-xs font-semibold tracking-wider text-[#8B1E2D] uppercase">
                  Recommended Add-Ons (Shown on Product Page)
                </p>
                <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto">
                  {allProducts
                    .filter((item) => item.id !== editingProductId)
                    .map((item) => {
                      const active = pAddonIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleAddon(item.id)}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                            active ? 'border-[#8B1E2D] bg-[#8B1E2D] text-white' : 'border-[#D8D0C5] bg-white text-[#333333]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}{item.name}
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-xs font-medium">
                <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={pInStock} onChange={(e) => setPInStock(e.target.checked)} className="accent-[#8B1E2D]" /> In Stock</label>
                <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} className="accent-[#8B1E2D]" /> Featured</label>
                <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={pBestSeller} onChange={(e) => setPBestSeller(e.target.checked)} className="accent-[#8B1E2D]" /> Best Seller</label>
                <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={pCombo} onChange={(e) => setPCombo(e.target.checked)} className="accent-[#8B1E2D]" /> Value Combo / Gift</label>
              </div>

              <div className="flex gap-2.5 border-t border-[#E5DED4] pt-4">
                <button type="submit" className="h-11 cursor-pointer rounded-full bg-[#8B1E2D] px-8 text-xs font-semibold text-white hover:bg-[#6B1622]">
                  {editingProductId ? 'Save Changes Live' : 'Publish Product Live'}
                </button>
                <button type="button" onClick={() => setProductModalOpen(false)} className="h-11 cursor-pointer rounded-full border border-[#E5DED4] px-6 text-xs font-semibold">
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-3xl border border-[#E5DED4] bg-white">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-[#E5DED4] bg-[#F8F5F0] text-[11px] font-semibold tracking-wider text-[#78716A] uppercase">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">MRP</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EBE2]">
                {filteredProducts.map((p) => {
                  const catName = allCategories.find((c) => c.slug === p.category)?.shortName || p.category;
                  return (
                    <tr key={p.id} className="hover:bg-[#F8F5F0]/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#F8F5F0]">
                            <OptimizedPicture base={p.imageBases[0]} alt={p.name} widths={[400]} sizes="40px" width={40} height={40} />
                          </div>
                          <div className="min-w-0">
                            <Link to={`/product/${p.slug}`} className="block max-w-[230px] truncate font-semibold text-[#333333] hover:text-[#8B1E2D]">
                              {p.name}
                            </Link>
                            <span className="text-[11px] text-[#78716A]">{p.brand}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5F5A54]">{catName}</td>
                      <td className="px-4 py-3 font-semibold text-[#8B1E2D]">{formatINR(p.price)}</td>
                      <td className="px-4 py-3 text-xs text-[#78716A] line-through">{formatINR(p.mrp)}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => updateProduct(p.id, { inStock: !p.inStock })}
                          className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold ${
                            p.inStock ? 'bg-[#EAF2EE] text-[#2F5D4A]' : 'bg-[#FEF3F2] text-[#b42318]'
                          }`}
                        >
                          {p.inStock ? 'In Stock' : 'Out'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button type="button" onClick={() => openEditProduct(p)} aria-label={`Edit ${p.name}`} className="cursor-pointer rounded-lg p-1.5 text-[#333333] hover:bg-[#F6EAEC] hover:text-[#8B1E2D]">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button type="button" onClick={() => deleteProduct(p.id)} aria-label={`Delete ${p.name}`} className="cursor-pointer rounded-lg p-1.5 text-[#78716A] hover:bg-[#FEF3F2] hover:text-[#b42318]">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. CATEGORIES FULL CRUD TAB */}
      {activeTab === 'categories' && (
        <div className="mt-8 space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#5F5A54]">
              Add, edit, or remove categories — updates live in the homepage grid, navigation bar, and shop filters.
            </p>
            <button
              type="button"
              onClick={openCreateCategory}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#8B1E2D] px-5 text-xs font-semibold text-white hover:bg-[#6B1622]"
            >
              <FolderPlus className="h-4 w-4" />
              Add Category
            </button>
          </div>

          {catFormOpen && (
            <form onSubmit={handleSaveCategory} className="rounded-3xl border border-[#8B1E2D]/30 bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-medium">
                  {editingCatSlug ? 'Edit Category' : 'Add New Category'}
                </h2>
                <button type="button" onClick={() => setCatFormOpen(false)} className="cursor-pointer rounded-full p-1 hover:bg-[#F8F5F0]">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label htmlFor="cat-name" className="mb-1 block text-xs font-semibold">Category Name *</label>
                  <input id="cat-name" required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="e.g. Cast Iron Cookware" className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="cat-short" className="mb-1 block text-xs font-semibold">Short Mobile Label</label>
                  <input id="cat-short" value={cShortName} onChange={(e) => setCShortName(e.target.value)} placeholder="e.g. Cast Iron" className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="cat-group" className="mb-1 block text-xs font-semibold">Menu Group</label>
                  <select id="cat-group" value={cGroup} onChange={(e) => setCGroup(e.target.value as CategoryGroup)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm">
                    {CATEGORY_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="cat-mat" className="mb-1 block text-xs font-semibold">Primary Material</label>
                  <select id="cat-mat" value={cMaterial} onChange={(e) => setCMaterial(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm">
                    {MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <ImageUploader images={cImages} onChange={setCImages} multiple={false} label="Category Photo (Upload, URL, or Studio Library)" />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label htmlFor="cat-desc" className="mb-1 block text-xs font-semibold">Description</label>
                  <textarea id="cat-desc" rows={2} value={cDesc} onChange={(e) => setCDesc(e.target.value)} className="w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] p-3 text-sm" />
                </div>
              </div>
              <div className="mt-4 flex gap-2.5">
                <button type="submit" className="h-10 cursor-pointer rounded-full bg-[#8B1E2D] px-7 text-xs font-semibold text-white hover:bg-[#6B1622]">
                  {editingCatSlug ? 'Save Category' : 'Publish Category Live'}
                </button>
                <button type="button" onClick={() => setCatFormOpen(false)} className="h-10 cursor-pointer rounded-full border border-[#E5DED4] px-5 text-xs font-semibold">
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allCategories.map((cat) => {
              const count = allProducts.filter((p) => p.category === cat.slug).length;
              return (
                <div key={cat.slug} className="flex items-center gap-3.5 rounded-2xl border border-[#E5DED4] bg-white p-4">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F8F5F0]">
                    <OptimizedPicture base={cat.imageBase} alt={cat.name} widths={[400]} sizes="56px" width={56} height={56} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-[#333333]">{cat.name}</h3>
                    <p className="text-[11px] text-[#78716A]">{cat.group} · {count} items</p>
                    <p className="truncate text-[10px] text-[#8B1E2D]">/category/{cat.slug}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button type="button" onClick={() => openEditCategory(cat)} aria-label={`Edit ${cat.name}`} className="cursor-pointer rounded-lg p-1.5 text-[#333333] hover:bg-[#F6EAEC] hover:text-[#8B1E2D]">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => deleteCategory(cat.slug)} aria-label={`Delete ${cat.name}`} className="cursor-pointer rounded-lg p-1.5 text-[#78716A] hover:bg-[#FEF3F2] hover:text-[#b42318]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. ORDERS FULL CRUD TAB */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap gap-2.5">
              <div className="relative min-w-[200px] max-w-xs flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78716A]" />
                <input type="search" value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} placeholder="Search order ID, name, phone..." className="h-10 w-full rounded-full border border-[#E5DED4] bg-white pr-3 pl-9 text-xs" />
              </div>
              <select value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)} className="h-10 rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-medium">
                <option value="all">All Statuses</option>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setManualOrderOpen((o) => !o)} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E2D] px-4 text-xs font-semibold text-white hover:bg-[#6B1622]">
                <Plus className="h-4 w-4" /> Manual Order
              </button>
              <button type="button" onClick={exportOrdersCSV} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-semibold text-[#333333] hover:border-[#8B1E2D]">
                <Download className="h-4 w-4" /> Export CSV
              </button>
            </div>
          </div>

          {manualOrderOpen && (
            <form onSubmit={handleCreateManualOrder} className="grid grid-cols-1 gap-4 rounded-3xl border border-[#8B1E2D]/30 bg-white p-6 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Customer Name *</label>
                <input required value={moName} onChange={(e) => setMoName(e.target.value)} placeholder="Name" className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Phone *</label>
                <input required value={moPhone} onChange={(e) => setMoPhone(e.target.value)} placeholder="98XXXXXXXX" className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Product</label>
                <select value={moProductId} onChange={(e) => setMoProductId(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs">
                  {allProducts.map((p) => <option key={p.id} value={p.id}>{p.name} ({formatINR(p.price)})</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <div className="w-20">
                  <label className="mb-1 block text-xs font-semibold">Qty</label>
                  <input type="number" min={1} value={moQty} onChange={(e) => setMoQty(Number(e.target.value) || 1)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-2 text-sm" />
                </div>
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-semibold">Mode</label>
                  <select value={moPayment} onChange={(e) => setMoPayment(e.target.value as 'cod' | 'upi' | 'card' | 'netbanking')} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-2 text-xs">
                    <option value="cod">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                    <option value="netbanking">Net Banking</option>
                  </select>
                </div>
              </div>
              <div className="flex items-end">
                <button type="submit" className="h-10 w-full cursor-pointer rounded-full bg-[#8B1E2D] text-xs font-semibold text-white">Save Order</button>
              </div>
            </form>
          )}

          {filteredOrders.length === 0 ? (
            <div className="rounded-3xl border border-[#E5DED4] bg-white px-6 py-16 text-center text-sm text-[#5F5A54]">
              No matching orders found. Place an order via Checkout or add a Manual Walk-in Order above.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.orderId} className="rounded-2xl border border-[#E5DED4] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1EBE2] pb-3">
                    <div>
                      <p className="text-sm font-bold text-[#333333]">{order.orderId}</p>
                      <p className="text-xs text-[#78716A]">{order.placedAt} · {order.paymentDetail}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-base font-bold text-[#8B1E2D]">{formatINR(order.total)}</span>
                      <select
                        value={order.status || 'Pending'}
                        onChange={(e) => updateOrderStatus(order.orderId, e.target.value as OrderStatus)}
                        className="h-9 rounded-full border border-[#E5DED4] bg-[#F8F5F0] px-3 text-xs font-semibold"
                      >
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button type="button" onClick={() => deleteOrder(order.orderId)} aria-label={`Delete ${order.orderId}`} className="cursor-pointer rounded-lg p-1.5 text-[#78716A] hover:bg-[#FEF3F2] hover:text-[#b42318]">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 text-xs text-[#5F5A54] sm:grid-cols-2">
                    <div>
                      <p className="font-semibold text-[#333333]">{order.customerName} ({order.phone})</p>
                      <p>{order.address}, {order.city} – {order.pincode}</p>
                    </div>
                    <ul className="space-y-1">
                      {order.items.map((it) => (
                        <li key={`${it.name}-${it.variantLabel}`} className="flex justify-between">
                          <span>{it.name} ({it.variantLabel}) × {it.quantity}</span>
                          <span className="font-semibold text-[#333333]">{formatINR(it.price * it.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. BRANDS, PROMOS & STORE SETTINGS TAB */}
      {activeTab === 'settings' && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Brands CRUD */}
          <div className="rounded-3xl border border-[#E5DED4] bg-white p-6">
            <h2 className="font-display text-xl font-medium text-[#333333]">Manage Brands</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = addBrand(newBrand);
                if (res.ok) setNewBrand('');
              }}
              className="mt-4 flex gap-2"
            >
              <input value={newBrand} onChange={(e) => setNewBrand(e.target.value)} placeholder="Add new brand (e.g. Butterfly)" className="h-10 flex-1 rounded-full border border-[#D8D0C5] bg-[#F8F5F0] px-4 text-xs" />
              <button type="submit" className="h-10 cursor-pointer rounded-full bg-[#8B1E2D] px-5 text-xs font-semibold text-white">Add</button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              {allBrands.map((b) => (
                <span key={b} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DED4] bg-[#F8F5F0] px-3 py-1.5 text-xs font-medium text-[#333333]">
                  {b}
                  <button type="button" onClick={() => deleteBrand(b)} aria-label={`Remove ${b}`} className="cursor-pointer text-[#78716A] hover:text-[#b42318]">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Promo Codes CRUD */}
          <div className="rounded-3xl border border-[#E5DED4] bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[#333333]">
              <Tag className="h-5 w-5 text-[#8B1E2D]" /> Promo Codes
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!promoCodeInput.trim()) return;
                savePromoCode(promoCodeInput, {
                  percent: Number(promoPercent) || 10,
                  maxDiscount: Number(promoMax) || 1000,
                  label: promoLabel.trim() || `${promoPercent}% off order`,
                });
                setPromoCodeInput('');
                setPromoLabel('');
              }}
              className="mt-4 grid grid-cols-2 gap-2"
            >
              <input required value={promoCodeInput} onChange={(e) => setPromoCodeInput(e.target.value)} placeholder="CODE (e.g. SAVE15)" className="h-10 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs uppercase" />
              <input type="number" min={1} max={80} value={promoPercent} onChange={(e) => setPromoPercent(e.target.value)} placeholder="% Off" className="h-10 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs" />
              <input type="number" min={1} value={promoMax} onChange={(e) => setPromoMax(e.target.value)} placeholder="Max ₹ discount" className="h-10 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs" />
              <input value={promoLabel} onChange={(e) => setPromoLabel(e.target.value)} placeholder="Short label" className="h-10 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs" />
              <button type="submit" className="col-span-2 h-10 cursor-pointer rounded-full bg-[#8B1E2D] text-xs font-semibold text-white">Save Promo Code</button>
            </form>
            <ul className="mt-4 space-y-2">
              {Object.entries(promoCodes).map(([code, rule]) => (
                <li key={code} className="flex items-center justify-between rounded-xl border border-[#E5DED4] bg-[#F8F5F0] px-3.5 py-2 text-xs">
                  <span><strong className="text-[#8B1E2D]">{code}</strong> · {rule.percent}% off (max {formatINR(rule.maxDiscount)})</span>
                  <button type="button" onClick={() => deletePromoCode(code)} aria-label={`Delete ${code}`} className="cursor-pointer text-[#78716A] hover:text-[#b42318]">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Delivery & Store Settings */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateStoreSettings({
                freeDeliveryThreshold: Number(freeThreshold) || 999,
                standardDeliveryFee: Number(deliveryFee) || 0,
                phoneDisplay: storePhone.trim() || BUSINESS_CONFIG.phoneDisplay,
                expressPromise: expressText.trim() || BUSINESS_CONFIG.expressPromise,
              });
            }}
            className="rounded-3xl border border-[#E5DED4] bg-white p-6 lg:col-span-2"
          >
            <h2 className="font-display text-xl font-medium text-[#333333]">Delivery &amp; Store Settings</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Free Delivery Above (₹)</label>
                <input type="number" min={0} value={freeThreshold} onChange={(e) => setFreeThreshold(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Standard Delivery Fee (₹)</label>
                <input type="number" min={0} value={deliveryFee} onChange={(e) => setDeliveryFee(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Support Phone</label>
                <input value={storePhone} onChange={(e) => setStorePhone(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Delivery Promise Text</label>
                <input value={expressText} onChange={(e) => setExpressText(e.target.value)} className="h-10 w-full rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-sm" />
              </div>
            </div>
            <button type="submit" className="mt-5 h-10 cursor-pointer rounded-full bg-[#8B1E2D] px-7 text-xs font-semibold text-white hover:bg-[#6B1622]">
              Save Settings
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
