'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from '@/lib/router';
import {
  AlertCircle,
  BarChart3,
  Boxes,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  FolderPlus,
  Folders,
  GripVertical,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  MessageSquareQuote,
  PackagePlus,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BUSINESS_CONFIG } from '../config/business';
import { CATEGORY_GROUPS, MATERIALS, USAGE_TAGS } from '../data/categories';
import { CategoryGroup, CategoryInfo, OrderRecord, OrderStatus, Product, ProductVariant } from '../types/store';
import { formatINR } from '../utils/format';
import { updatePageSEO } from '../utils/seo';
import { OptimizedPicture } from '../components/OptimizedPicture';
import { ImageUploader } from '../components/ImageUploader';
import { api, getAdminToken } from '../lib/api';
import { ALL_ORDER_STATUSES, STATUS_COLORS } from '../components/admin/adminShared';
import { AdminDashboardTab } from '../components/admin/AdminDashboardTab';
import { AdminInventoryTab } from '../components/admin/AdminInventoryTab';
import { AdminCustomersTab } from '../components/admin/AdminCustomersTab';
import { AdminCrossSellTab } from '../components/admin/AdminCrossSellTab';
import { AdminPaymentsShippingTab } from '../components/admin/AdminPaymentsShippingTab';
import { AdminReviewsContentTab } from '../components/admin/AdminReviewsContentTab';
import { AdminReportsUsersTab } from '../components/admin/AdminReportsUsersTab';
import { NotificationBell } from '../components/admin/NotificationBell';
import { InvoiceModal } from '../components/admin/InvoiceModal';

const BADGE_OPTIONS: NonNullable<Product['badge']>[] = [
  'Best Seller',
  'New Arrival',
  'Value Combo',
  'Heritage Craft',
  'ISI Certified',
  'Corporate Gift',
];

const ORDER_STATUSES: OrderStatus[] = ALL_ORDER_STATUSES;

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'inventory'
  | 'customers'
  | 'cross_sell'
  | 'payments'
  | 'shipping'
  | 'reviews'
  | 'content'
  | 'reports'
  | 'users'
  | 'settings';

export const AdminPage: React.FC = () => {
  const {
    allProducts,
    allCategories,
    allBrands,
    promoCodes,
    storeSettings,
    orders,
    apiConnected,
    adminUser,
    adminLoggedIn,
    hasAdminPermission,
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
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileSidebarOpen]);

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

  // Orders Filter & Multi-item Walk-in POS Form
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState<'all' | 'online' | 'walk-in'>('all');
  const [manualOrderOpen, setManualOrderOpen] = useState(false);
  const [moName, setMoName] = useState('');
  const [moPhone, setMoPhone] = useState('');
  const [moProductId, setMoProductId] = useState(allProducts[0]?.id || '');
  const [moQty, setMoQty] = useState(1);
  const [moCart, setMoCart] = useState<{ productId: string; name: string; price: number; qty: number; imageBase: string; variantLabel: string }[]>([]);
  const [moDiscount, setMoDiscount] = useState('0');
  const [moGstPct, setMoGstPct] = useState('12');
  const [moPayStatus, setMoPayStatus] = useState<'paid' | 'pending'>('paid');
  const [moPayment, setMoPayment] = useState<'cod' | 'upi' | 'card' | 'netbanking' | 'cash'>('cash');
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);
  const [dragCatSlug, setDragCatSlug] = useState<string | null>(null);
  const [catOrderSlugs, setCatOrderSlugs] = useState<string[]>([]);
  const bulkInputRef = React.useRef<HTMLInputElement>(null);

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

  const addWalkInItem = () => {
    const product = allProducts.find((p) => p.id === moProductId) || allProducts[0];
    if (!product) return;
    setMoCart((prev) => {
      const idx = prev.findIndex((x) => x.productId === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + Math.max(1, moQty) };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          qty: Math.max(1, moQty),
          imageBase: product.imageBases[0],
          variantLabel: product.variants[0]?.label || 'Standard',
        },
      ];
    });
    setMoQty(1);
  };

  const handleCreateManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moName.trim() || !moPhone.trim()) return;
    const fallbackProd = allProducts.find((p) => p.id === moProductId) || allProducts[0];
    const itemsList = moCart.length
      ? moCart
      : fallbackProd
        ? [{ productId: fallbackProd.id, name: fallbackProd.name, price: fallbackProd.price, qty: Math.max(1, moQty), imageBase: fallbackProd.imageBases[0], variantLabel: fallbackProd.variants[0]?.label || 'Standard' }]
        : [];
    if (itemsList.length === 0) return;
    const subtotal = itemsList.reduce((s, it) => s + it.price * it.qty, 0);
    const discount = Math.min(subtotal, Math.max(0, Number(moDiscount) || 0));
    const taxable = subtotal - discount;
    const gstAmount = Math.round((taxable * Math.max(0, Number(moGstPct) || 0)) / 100);
    const total = taxable + gstAmount;
    const record: OrderRecord = {
      orderId: `WI-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      orderType: 'walk-in',
      placedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      status: moPayStatus === 'paid' ? 'Delivered' : 'Pending',
      customerName: moName.trim(),
      phone: moPhone.trim(),
      email: 'walk-in@store.local',
      address: `${BUSINESS_CONFIG.streetAddress} (Walk-in POS Sale)`,
      city: BUSINESS_CONFIG.city,
      pincode: BUSINESS_CONFIG.postalCode,
      deliveryMethod: 'pickup',
      paymentMethod: moPayment,
      paymentStatus: moPayStatus,
      paymentDetail: `${moPayment.toUpperCase()} · ${moPayStatus.toUpperCase()} (Walk-in POS)`,
      items: itemsList.map((it) => ({
        productId: it.productId,
        name: it.name,
        variantLabel: it.variantLabel,
        quantity: it.qty,
        price: it.price,
        imageBase: it.imageBase,
      })),
      subtotal,
      discount,
      gstAmount,
      deliveryFee: 0,
      total,
    };
    placeOrder(record);
    setInvoiceOrder(record);
    showToast(`Walk-in POS invoice ${record.orderId} created`);
    setMoName('');
    setMoPhone('');
    setMoCart([]);
    setMoDiscount('0');
    setMoQty(1);
    setManualOrderOpen(false);
  };

  const handleDuplicateProduct = (p: Product) => {
    const id = `copy-${Date.now()}`;
    addProduct({
      ...p,
      id,
      _id: undefined,
      slug: `${p.slug}-copy-${Date.now().toString().slice(-4)}`,
      name: `${p.name} (Copy)`,
      sku: p.sku ? `${p.sku}-COPY` : undefined,
      soldCount: 0,
    });
  };

  const handleBulkUploadFile = async (file?: File) => {
    if (!file) return;
    if (!apiConnected || !getAdminToken()) {
      showToast('Connect MongoDB backend to bulk upload Excel (.xlsx) products.');
      return;
    }
    try {
      const res = await api.uploadBulkProducts(file);
      showToast(`Imported ${res.created} products from spreadsheet`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Bulk upload failed');
    } finally {
      if (bulkInputRef.current) bulkInputRef.current.value = '';
    }
  };

  const orderedCategories = React.useMemo(() => {
    if (!catOrderSlugs.length) return allCategories;
    const map = new Map(allCategories.map((c) => [c.slug, c]));
    const first = catOrderSlugs.map((s) => map.get(s)).filter(Boolean) as CategoryInfo[];
    const rest = allCategories.filter((c) => !catOrderSlugs.includes(c.slug));
    return [...first, ...rest];
  }, [allCategories, catOrderSlugs]);

  const handleCategoryDrop = async (targetSlug: string) => {
    if (!dragCatSlug || dragCatSlug === targetSlug) {
      setDragCatSlug(null);
      return;
    }
    const current = orderedCategories.map((c) => c.slug);
    const fromIdx = current.indexOf(dragCatSlug);
    const toIdx = current.indexOf(targetSlug);
    if (fromIdx < 0 || toIdx < 0) return;
    current.splice(fromIdx, 1);
    current.splice(toIdx, 0, dragCatSlug);
    setCatOrderSlugs(current);
    setDragCatSlug(null);
    if (apiConnected && getAdminToken()) {
      try {
        await api.put('/admin/categories/reorder', { orderedSlugs: current });
      } catch {
        // local order kept
      }
    }
    showToast('Category display order updated');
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await loginAdmin(identifier, password);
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

  const filteredTypeOrders = filteredOrders.filter((o) =>
    orderTypeFilter === 'all' ? true : (o.orderType || 'online') === orderTypeFilter
  );

  const allNavTabs: { id: AdminTab; perm: string; label: string; icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }> }[] = [
    { id: 'overview', perm: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', perm: 'products', label: `Products (${allProducts.length})`, icon: Boxes },
    { id: 'categories', perm: 'categories', label: `Categories (${allCategories.length})`, icon: Folders },
    { id: 'orders', perm: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
    { id: 'inventory', perm: 'inventory', label: 'Inventory', icon: SlidersHorizontal },
    { id: 'customers', perm: 'customers', label: 'Customers', icon: Users },
    { id: 'cross_sell', perm: 'cross_sell', label: 'Cross-Selling', icon: Link2 },
    { id: 'payments', perm: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'shipping', perm: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'reviews', perm: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
    { id: 'content', perm: 'content', label: 'Hero Banners & CMS', icon: FileText },
    { id: 'reports', perm: 'reports', label: 'Reports & Backup', icon: BarChart3 },
    { id: 'users', perm: 'users', label: 'Admin Users', icon: Shield },
    { id: 'settings', perm: 'settings', label: 'Brands, Promos & Settings', icon: Settings },
  ];
  const navTabs = allNavTabs.filter((t) => hasAdminPermission(t.perm));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DED4] pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#8B1E2D] uppercase">
              Admin Portal · {adminUser?.name || BUSINESS_CONFIG.ownerName}
            </p>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${apiConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
              {apiConnected ? 'MongoDB Live' : 'Offline Preview'}
            </span>
            {adminUser?.role && (
              <span className="rounded-full bg-[#F6EAEC] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#8B1E2D]">
                {adminUser.role.replace('_', ' ')}
              </span>
            )}
          </div>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#333333]">
            Store Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <NotificationBell />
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

      {/* Mobile/Tablet Compact Admin Menu Trigger */}
      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[#E5DED4] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(51,51,51,0.03)] lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          {(() => {
            const current = navTabs.find((t) => t.id === activeTab) || navTabs[0];
            const CurrentIcon = current?.icon || LayoutDashboard;
            return (
              <>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F6EAEC] text-[#8B1E2D]">
                  <CurrentIcon className="h-4 w-4" aria-hidden={true} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-wider text-[#78716A] uppercase">
                    Admin Section
                  </p>
                  <p className="truncate text-sm font-bold text-[#333333]">
                    {current?.label || 'Overview'}
                  </p>
                </div>
              </>
            );
          })()}
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-expanded={mobileSidebarOpen}
          aria-label="Open admin menu"
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E2D] px-4 text-xs font-semibold text-white hover:bg-[#6F1623]"
        >
          <Menu className="h-4 w-4" aria-hidden={true} />
          Menu
        </button>
      </div>

      {/* Mobile/Tablet Slide-Over Vertical Navigation Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <button
            type="button"
            aria-label="Close admin menu backdrop"
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 cursor-pointer bg-black/45 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5DED4] bg-[#F8F5F0] px-5 py-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#8B1E2D] uppercase">
                  Store Management
                </p>
                <p className="font-display text-lg font-semibold text-[#333333]">
                  Admin Menu
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Close admin menu"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-white text-[#333333] hover:bg-[#F6EAEC] hover:text-[#8B1E2D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3">
              <ul className="flex flex-col gap-1">
                {navTabs.map(({ id, label, icon: Icon }) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab(id);
                        setMobileSidebarOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                        activeTab === id
                          ? 'bg-[#8B1E2D] text-white shadow-xs'
                          : 'text-[#333333] hover:bg-[#F8F5F0] hover:text-[#8B1E2D]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
                      <span className="truncate">{label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      )}

      {/* Vertical Sidebar Navigation + Content Layout (17-Module Suite) */}
      <div className="mt-5 flex flex-col gap-6 lg:mt-6 lg:flex-row lg:items-start">
        <aside
          aria-label="Admin navigation"
          className="hidden w-full shrink-0 lg:sticky lg:top-28 lg:block lg:w-[240px]"
        >
          <nav className="rounded-3xl border border-[#E5DED4] bg-white p-2.5 shadow-[0_2px_12px_rgba(51,51,51,0.03)]">
            <ul className="flex flex-col gap-1">
              {navTabs.map(({ id, label, icon: Icon }) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                      activeTab === id
                        ? 'bg-[#8B1E2D] text-white shadow-xs'
                        : 'text-[#333333] hover:bg-[#F8F5F0] hover:text-[#8B1E2D]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
      {/* 1. OVERVIEW TAB (Upgraded 14-KPI + Graph + Widgets) */}
      {activeTab === 'overview' && (
        <div>
          <AdminDashboardTab
            onQuickAddProduct={() => { setActiveTab('products'); openCreateProduct(); }}
            onQuickAddCategory={() => { setActiveTab('categories'); openCreateCategory(); }}
            onQuickWalkIn={() => { setActiveTab('orders'); setManualOrderOpen(true); }}
            onGoToTab={(tab) => setActiveTab(tab as AdminTab)}
          />
        </div>
      )}

      {/* 2. PRODUCTS CRUD TAB */}
      {activeTab === 'products' && (
        <div className="space-y-5">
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

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={bulkInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => void handleBulkUploadFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => bulkInputRef.current?.click()}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#8B1E2D] bg-white px-4 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F6EAEC]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Bulk Excel Upload
              </button>
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#8B1E2D] px-5 text-xs font-semibold text-white hover:bg-[#6B1622]"
              >
                <PackagePlus className="h-4 w-4" />
                Add Product
              </button>
            </div>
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
                          <button type="button" onClick={() => handleDuplicateProduct(p)} title="Duplicate" aria-label={`Duplicate ${p.name}`} className="cursor-pointer rounded-lg p-1.5 text-[#5F5A54] hover:bg-[#F8F5F0] hover:text-[#8B1E2D]">
                            <Copy className="h-4 w-4" />
                          </button>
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
        <div className="space-y-5">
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
            {orderedCategories.map((cat) => {
              const count = allProducts.filter((p) => p.category === cat.slug).length;
              return (
                <div
                  key={cat.slug}
                  draggable
                  onDragStart={() => setDragCatSlug(cat.slug)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => void handleCategoryDrop(cat.slug)}
                  className={`flex cursor-grab items-center gap-3 rounded-2xl border bg-white p-4 transition-all active:cursor-grabbing ${
                    dragCatSlug === cat.slug ? 'border-[#8B1E2D] opacity-60' : 'border-[#E5DED4]'
                  }`}
                >
                  <GripVertical className="h-4 w-4 shrink-0 text-[#A8A19A]" aria-hidden="true" />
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
        <div className="space-y-5">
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
              <select value={orderTypeFilter} onChange={(e) => setOrderTypeFilter(e.target.value as 'all' | 'online' | 'walk-in')} className="h-10 rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-medium">
                <option value="all">Online + Walk-in</option>
                <option value="online">Online Orders</option>
                <option value="walk-in">Walk-in POS</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setManualOrderOpen((o) => !o)} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#8B1E2D] px-4 text-xs font-semibold text-white hover:bg-[#6B1622]">
                <Plus className="h-4 w-4" /> Walk-in POS Order
              </button>
              <button
                type="button"
                onClick={() => {
                  if (apiConnected && getAdminToken()) {
                    void api.downloadFile('/admin/orders/export', 'aashirwad-orders.xlsx').catch(exportOrdersCSV);
                  } else exportOrdersCSV();
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5DED4] bg-white px-4 text-xs font-semibold text-[#333333] hover:border-[#8B1E2D]"
              >
                <Download className="h-4 w-4" /> Export Excel
              </button>
            </div>
          </div>

          {manualOrderOpen && (
            <form onSubmit={handleCreateManualOrder} className="space-y-4 rounded-3xl border border-[#8B1E2D]/30 bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#E5DED4] pb-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#333333]">Walk-in Store POS Invoice</h3>
                  <p className="text-[11px] text-[#78716A]">Add multiple items, apply discount & GST, choose paid/pending, and print the receipt immediately.</p>
                </div>
                <button type="button" onClick={() => setManualOrderOpen(false)} className="cursor-pointer rounded-full p-1 hover:bg-[#F8F5F0]"><X className="h-4 w-4" /></button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input required value={moName} onChange={(e) => setMoName(e.target.value)} placeholder="Customer Name *" className="h-10 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs" />
                <input required value={moPhone} onChange={(e) => setMoPhone(e.target.value)} placeholder="Phone Number *" className="h-10 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs" />
                <select value={moPayment} onChange={(e) => setMoPayment(e.target.value as typeof moPayment)} className="h-10 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs">
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="netbanking">Net Banking</option>
                </select>
                <select value={moPayStatus} onChange={(e) => setMoPayStatus(e.target.value as 'paid' | 'pending')} className="h-10 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3 text-xs">
                  <option value="paid">Payment Status: PAID</option>
                  <option value="pending">Payment Status: PENDING</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5DED4] bg-[#F8F5F0]/60 p-3">
                <select value={moProductId} onChange={(e) => setMoProductId(e.target.value)} className="h-9 min-w-[200px] flex-1 rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs">
                  {allProducts.map((p) => <option key={p.id} value={p.id}>{p.name} — {formatINR(p.price)}</option>)}
                </select>
                <input type="number" min={1} value={moQty} onChange={(e) => setMoQty(Number(e.target.value) || 1)} className="h-9 w-20 rounded-xl border border-[#D8D0C5] bg-white px-2 text-xs" />
                <button type="button" onClick={addWalkInItem} className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full bg-[#333333] px-4 text-xs font-semibold text-white hover:bg-[#8B1E2D]">
                  <Plus className="h-3.5 w-3.5" /> Add Item
                </button>
              </div>
              {moCart.length > 0 && (
                <div className="divide-y divide-[#F0EAE1] rounded-2xl border border-[#E5DED4] text-xs">
                  {moCart.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between px-4 py-2">
                      <span><strong>{item.name}</strong> × {item.qty}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[#8B1E2D]">{formatINR(item.price * item.qty)}</span>
                        <button type="button" onClick={() => setMoCart((prev) => prev.filter((x) => x.productId !== item.productId))} className="cursor-pointer text-rose-700"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-end justify-between gap-3 pt-2">
                <div className="flex gap-3 text-xs">
                  <div>
                    <label className="mb-1 block font-semibold">Discount (₹)</label>
                    <input type="number" min={0} value={moDiscount} onChange={(e) => setMoDiscount(e.target.value)} className="h-9 w-28 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">GST (%)</label>
                    <input type="number" min={0} max={28} value={moGstPct} onChange={(e) => setMoGstPct(e.target.value)} className="h-9 w-24 rounded-xl border border-[#D8D0C5] bg-[#F8F5F0] px-3" />
                  </div>
                </div>
                <button type="submit" className="h-10 cursor-pointer rounded-full bg-[#8B1E2D] px-7 text-xs font-semibold text-white hover:bg-[#6B1622]">
                  Generate Walk-in Invoice
                </button>
              </div>
            </form>
          )}

          {filteredTypeOrders.length === 0 ? (
            <div className="rounded-3xl border border-[#E5DED4] bg-white px-6 py-16 text-center text-sm text-[#5F5A54]">
              No matching orders found. Place an order via Checkout or create a Walk-in POS Invoice above.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTypeOrders.map((order) => {
                const waText = encodeURIComponent(`Hello ${order.customerName}, your Aashirwad Bartan order ${order.orderId} is now *${order.status || 'Pending'}*. Total: ${formatINR(order.total)}. Thank you!`);
                const mailHref = order.email && !order.email.includes('store.local')
                  ? `mailto:${order.email}?subject=${encodeURIComponent(`Order ${order.orderId} Update`)}&body=${waText}`
                  : undefined;
                return (
                <div key={order.orderId} className="rounded-2xl border border-[#E5DED4] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1EBE2] pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-[#333333]">{order.orderId}</p>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${order.orderType === 'walk-in' ? 'bg-[#F6EAEC] text-[#8B1E2D]' : 'bg-[#F8F5F0] text-[#5F5A54]'}`}>
                          {order.orderType === 'walk-in' ? 'Walk-in POS' : 'Online'}
                        </span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[order.status || 'Pending'] || 'bg-stone-100'}`}>
                          {order.status || 'Pending'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#78716A]">{order.placedAt} · {order.paymentDetail}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#8B1E2D]">{formatINR(order.total)}</span>
                      <select
                        value={order.status || 'Pending'}
                        onChange={(e) => updateOrderStatus(order.orderId, e.target.value as OrderStatus)}
                        className="h-9 rounded-full border border-[#E5DED4] bg-[#F8F5F0] px-3 text-xs font-semibold"
                      >
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button type="button" onClick={() => setInvoiceOrder(order)} title="View / Print GST Invoice" className="cursor-pointer rounded-full border border-[#E5DED4] p-2 text-[#333333] hover:bg-[#F6EAEC] hover:text-[#8B1E2D]">
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                      <a href={`https://wa.me/91${order.phone.replace(/\D/g, '').slice(-10)}?text=${waText}`} target="_blank" rel="noreferrer" title="Send WhatsApp Update" className="rounded-full border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100">
                        <MessageCircle className="h-3.5 w-3.5" />
                      </a>
                      {mailHref && (
                        <a href={mailHref} title="Send Email Update" className="rounded-full border border-[#E5DED4] p-2 text-[#333333] hover:bg-[#F8F5F0]">
                          <Mail className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button type="button" onClick={() => deleteOrder(order.orderId)} aria-label={`Delete ${order.orderId}`} className="cursor-pointer rounded-lg p-1.5 text-[#78716A] hover:bg-[#FEF3F2] hover:text-[#b42318]">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 text-xs text-[#5F5A54] sm:grid-cols-2">
                    <div>
                      <p className="font-semibold text-[#333333]">{order.customerName} ({order.phone})</p>
                      <p>{order.address}, {order.city} – {order.pincode}</p>
                      {order.trackingId && <p className="mt-1 font-mono text-[11px] text-[#8B1E2D]">Tracking/AWB: {order.awbNumber || order.trackingId}</p>}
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
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* NEW MODULAR ADMIN TABS (Modules 5–17) */}
      {activeTab === 'inventory' && <AdminInventoryTab />}
      {activeTab === 'customers' && <AdminCustomersTab />}
      {activeTab === 'cross_sell' && <AdminCrossSellTab />}
      {activeTab === 'payments' && <AdminPaymentsShippingTab mode="payments" />}
      {activeTab === 'shipping' && <AdminPaymentsShippingTab mode="shipping" />}
      {activeTab === 'reviews' && <AdminReviewsContentTab mode="reviews" />}
      {activeTab === 'content' && <AdminReviewsContentTab mode="content" />}
      {activeTab === 'reports' && <AdminReportsUsersTab mode="reports" />}
      {activeTab === 'users' && <AdminReportsUsersTab mode="users" />}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />

      {/* 5. BRANDS, PROMOS & STORE SETTINGS TAB */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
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
      </div>
    </div>
  );
};
