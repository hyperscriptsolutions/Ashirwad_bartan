export type CategorySlug = string;

export type CategoryGroup =
  | 'Cookware & Metals'
  | 'Dining & Serveware'
  | 'Kitchen & Everyday'
  | 'Appliances & Gifting';

export interface CategoryInfo {
  _id?: string;
  slug: CategorySlug;
  name: string;
  shortName: string;
  group: CategoryGroup;
  description: string;
  imageBase: string;
  alt: string;
  featuredMaterials: string[];
  megaHighlights: { label: string; query: string }[];
  subcategories?: string[];
  recommendedCategorySlugs?: string[];
  displayOrder?: number;
  isActive?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  productCount?: number;
}

export interface ProductVariant {
  id: string;
  label: string;
  capacityOrSize: string;
  price: number;
  mrp: number;
  sku: string;
  stockQty?: number;
  inStock: boolean;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  _id?: string;
  id: string;
  slug: string;
  sku?: string;
  name: string;
  subtitle: string;
  category: CategorySlug;
  subcategory?: string;
  brand: string;
  material: string;
  weight?: string;
  size?: string;
  capacity?: string;
  color?: string;
  gauge?: string;
  gstPercent?: number;
  stockQty?: number;
  lowStockThreshold?: number;
  usage: string[];
  badge?: 'Best Seller' | 'New Arrival' | 'Value Combo' | 'Heritage Craft' | 'ISI Certified' | 'Corporate Gift';
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isCombo?: boolean;
  isActive?: boolean;
  soldCount?: number;
  imageBases: string[];
  imageAlts: string[];
  description: string;
  highlights: string[];
  specs: Record<string, string>;
  inTheBox: string[];
  careInstructions: string[];
  variants: ProductVariant[];
  reviews: ProductReview[];
  /** Optional paired utensil/accessory product IDs displayed as add-ons */
  addonIds?: string[];
  crossSellIds?: string[];
  relatedIds?: string[];
  seoTitle?: string;
  seoDescription?: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned'
  | 'Refunded';

export type AdminRole =
  | 'super_admin'
  | 'store_manager'
  | 'order_manager'
  | 'inventory_manager'
  | 'content_manager';

export interface AdminSessionUser {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  role: AdminRole;
  permissions: string[];
  lastLoginAt?: string;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  updatedBy?: string;
  at: string;
}

export interface CustomerUser {
  name: string;
  phone: string;
}

export interface PromoRule {
  percent: number;
  label: string;
  maxDiscount: number;
}

export interface HeroSlide {
  id: string;
  imageBase: string;
  alt: string;
  mode: 'editorial' | 'baked-light' | 'baked-dark';
  title?: string;
  subtitle?: string;
  ctaLabel: string;
  ctaTo: string;
}

export interface StoreSettings {
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  expressPromise: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email?: string;
  address?: string;
  gstNumber?: string;
}

export interface OrderRecord {
  _id?: string;
  orderId: string;
  orderType?: 'online' | 'walk-in';
  placedAt: string;
  status?: OrderStatus;
  statusHistory?: OrderStatusHistoryEntry[];
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  deliveryMethod: 'delivery' | 'pickup';
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'cod' | 'cash' | 'other';
  paymentStatus?: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentDetail: string;
  paymentTransactionId?: string;
  courierPartner?: string;
  trackingId?: string;
  awbNumber?: string;
  shippingStatus?: string;
  items: {
    productId?: string;
    sku?: string;
    gstPercent?: number;
    name: string;
    variantLabel: string;
    quantity: number;
    price: number;
    imageBase: string;
  }[];
  subtotal: number;
  discount: number;
  gstAmount?: number;
  deliveryFee: number;
  total: number;
  promoCode?: string;
}
