export type CategorySlug = string;

export type CategoryGroup =
  | 'Cookware & Metals'
  | 'Dining & Serveware'
  | 'Kitchen & Everyday'
  | 'Appliances & Gifting';

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortName: string;
  group: CategoryGroup;
  description: string;
  imageBase: string;
  alt: string;
  featuredMaterials: string[];
  megaHighlights: { label: string; query: string }[];
}

export interface ProductVariant {
  id: string;
  label: string;
  capacityOrSize: string;
  price: number;
  mrp: number;
  sku: string;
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
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: CategorySlug;
  brand: string;
  material: string;
  usage: string[];
  badge?: 'Best Seller' | 'New Arrival' | 'Value Combo' | 'Heritage Craft' | 'ISI Certified' | 'Corporate Gift';
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isCombo?: boolean;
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
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Cancelled';

export interface CustomerUser {
  name: string;
  phone: string;
}

export interface PromoRule {
  percent: number;
  label: string;
  maxDiscount: number;
}

export interface StoreSettings {
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  expressPromise: string;
  phoneDisplay: string;
  whatsappNumber: string;
}

export interface OrderRecord {
  orderId: string;
  placedAt: string;
  status?: OrderStatus;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  deliveryMethod: 'delivery' | 'pickup';
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'cod';
  paymentDetail: string;
  items: {
    name: string;
    variantLabel: string;
    quantity: number;
    price: number;
    imageBase: string;
  }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promoCode?: string;
}
