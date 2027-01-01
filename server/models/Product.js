import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    capacityOrSize: { type: String, default: '' },
    sku: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    stockQty: { type: Number, default: 25, min: 0 },
    inStock: { type: Boolean, default: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, default: '', trim: true, index: true },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    category: { type: String, required: true, index: true },
    subcategory: { type: String, default: '' },
    brand: { type: String, required: true, index: true },
    material: { type: String, default: '' },
    weight: { type: String, default: '' },
    size: { type: String, default: '' },
    capacity: { type: String, default: '' },
    color: { type: String, default: '' },
    gauge: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
    gstPercent: { type: Number, default: 12, min: 0, max: 28 },
    stockQty: { type: Number, default: 25, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    inStock: { type: Boolean, default: true },
    badge: { type: String, default: '' },
    images: { type: [String], default: [] },
    imageAlts: { type: [String], default: [] },
    specs: { type: mongoose.Schema.Types.Mixed, default: {} },
    highlights: { type: [String], default: [] },
    inTheBox: { type: [String], default: [] },
    careInstructions: { type: [String], default: [] },
    usage: { type: [String], default: [] },
    variants: { type: [variantSchema], default: [] },
    addonIds: { type: [String], default: [] },
    crossSellIds: { type: [String], default: [] },
    relatedIds: { type: [String], default: [] },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isCombo: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
    /** Prevents duplicate stock deduction if webhooks or status updates fire repeatedly */
    stockDeductedOrderIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

productSchema.pre('save', function (next) {
  if (this.mrp > this.price && this.mrp > 0) {
    this.discountPercent = Math.round(((this.mrp - this.price) / this.mrp) * 100);
  } else {
    this.discountPercent = 0;
  }
  this.inStock = this.stockQty > 0;
  next();
});

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
