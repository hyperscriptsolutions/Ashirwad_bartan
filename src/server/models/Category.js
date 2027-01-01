import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    shortName: { type: String, default: '', trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    group: {
      type: String,
      enum: ['Cookware & Metals', 'Dining & Serveware', 'Kitchen & Everyday', 'Appliances & Gifting'],
      default: 'Cookware & Metals',
    },
    image: { type: String, default: 'cat-stainless-steel' },
    alt: { type: String, default: '' },
    description: { type: String, default: '' },
    subcategories: { type: [String], default: [] },
    featuredMaterials: { type: [String], default: [] },
    recommendedCategorySlugs: { type: [String], default: [] },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
