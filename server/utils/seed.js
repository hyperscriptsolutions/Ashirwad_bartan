import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { AdminUser } from '../models/AdminUser.js';
import { Brand } from '../models/Brand.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Coupon } from '../models/Coupon.js';
import { StoreContent } from '../models/StoreContent.js';
import { ROLE_DEFAULT_PERMISSIONS } from '../config/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const catalogPath = path.resolve(__dirname, '../data/seedCatalog.json');
const catalogData = fs.existsSync(catalogPath)
  ? JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
  : { categories: [], brands: [], products: [] };

const DEFAULT_BRANDS = catalogData.brands?.length
  ? catalogData.brands
  : [
      'Aashirwad Craft', 'AGARO', 'Havells', 'Vaya', 'Milton', 'Skyline',
      'Hawkins', 'Prestige', 'Vinod', 'Stahl', 'Borosil', 'Meyer', 'Cello',
    ];

async function seed() {
  await connectDB();

  // 1. Seed initial Super Admin (idempotent — never overwrites password if exists)
  const email = (process.env.SUPER_ADMIN_EMAIL || 'aashirwadbk@gmail.com').toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || 'ChangeMeStrong@2026';
  const existing = await AdminUser.findOne({ email });
  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    await AdminUser.create({
      name: process.env.SUPER_ADMIN_NAME || 'Ansh Sharma',
      email,
      phone: process.env.SUPER_ADMIN_PHONE || '9253888999',
      passwordHash,
      role: 'super_admin',
      permissions: ROLE_DEFAULT_PERMISSIONS.super_admin,
      isActive: true,
    });
    console.log(`✅ Created Super Admin account: ${email}`);
  } else {
    console.log(`ℹ️  Super Admin already exists: ${email}`);
  }

  // 2. Seed Brands idempotently
  for (let i = 0; i < DEFAULT_BRANDS.length; i++) {
    const name = DEFAULT_BRANDS[i];
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await Brand.updateOne(
      { slug },
      { $setOnInsert: { name, slug, displayOrder: i, isActive: true } },
      { upsert: true }
    );
  }
  console.log(`✅ Brands verified (${DEFAULT_BRANDS.length})`);

  // 2b. Seed Categories idempotently ($setOnInsert preserves existing edits)
  for (let i = 0; i < (catalogData.categories || []).length; i++) {
    const c = catalogData.categories[i];
    await Category.updateOne(
      { slug: c.slug },
      {
        $setOnInsert: {
          name: c.name,
          shortName: c.shortName || c.name,
          slug: c.slug,
          group: c.group || 'Cookware & Metals',
          image: c.imageBase || 'cat-stainless-steel',
          alt: c.alt || c.name,
          description: c.description || '',
          featuredMaterials: c.featuredMaterials || [],
          displayOrder: i,
          isActive: true,
        },
      },
      { upsert: true }
    );
  }
  console.log(`✅ Categories verified (${(catalogData.categories || []).length})`);

  // 2c. Seed Products idempotently ($setOnInsert preserves existing edits)
  for (const p of catalogData.products || []) {
    await Product.updateOne(
      { slug: p.slug },
      {
        $setOnInsert: {
          legacyId: p.id,
          name: p.name,
          slug: p.slug,
          sku: p.variants?.[0]?.sku || p.id.toUpperCase(),
          shortDescription: p.subtitle || '',
          description: p.description || '',
          category: p.category,
          brand: p.brand,
          material: p.material || '',
          gauge: p.specs?.['Gauge / Thickness'] || p.specs?.['Gauge'] || '',
          weight: p.specs?.['Weight'] || '',
          capacity: p.specs?.['Capacity'] || p.variants?.[0]?.capacityOrSize || '',
          price: p.price,
          mrp: p.mrp,
          gstPercent: 12,
          stockQty: p.inStock ? 25 : 0,
          lowStockThreshold: 5,
          inStock: Boolean(p.inStock),
          badge: p.badge || '',
          images: p.imageBases || [],
          imageAlts: p.imageAlts || [],
          specs: p.specs || {},
          highlights: p.highlights || [],
          inTheBox: p.inTheBox || [],
          careInstructions: p.careInstructions || [],
          usage: p.usage || [],
          variants: (p.variants || []).map((v) => ({
            id: v.id,
            label: v.label,
            capacityOrSize: v.capacityOrSize || '',
            sku: v.sku || '',
            price: v.price,
            mrp: v.mrp,
            stockQty: v.inStock ? 25 : 0,
            inStock: Boolean(v.inStock),
          })),
          addonIds: p.addonIds || [],
          isFeatured: Boolean(p.isFeatured),
          isBestSeller: Boolean(p.isBestSeller),
          isNewArrival: p.badge === 'New Arrival',
          isCombo: Boolean(p.isCombo),
          isActive: true,
          rating: p.rating || 4.8,
          reviewCount: p.reviewCount || 0,
        },
      },
      { upsert: true }
    );
  }
  console.log(`✅ Products verified (${(catalogData.products || []).length})`);

  // 3. Seed Default Coupons idempotently
  await Coupon.updateOne(
    { code: 'WELCOME10' },
    {
      $setOnInsert: {
        code: 'WELCOME10',
        label: '10% off your first order',
        type: 'percent',
        value: 10,
        maxDiscount: 1000,
        isActive: true,
      },
    },
    { upsert: true }
  );
  await Coupon.updateOne(
    { code: 'FESTIVE5' },
    {
      $setOnInsert: {
        code: 'FESTIVE5',
        label: '5% extra festive savings',
        type: 'percent',
        value: 5,
        maxDiscount: 1500,
        isActive: true,
      },
    },
    { upsert: true }
  );

  // 4. Seed singleton StoreContent document idempotently
  await StoreContent.updateOne(
    { key: 'main' },
    {
      $setOnInsert: {
        key: 'main',
        settings: {
          freeDeliveryThreshold: 999,
          standardDeliveryFee: 79,
          expressPromise: 'Fast local dispatch in Bahadurgarh & nearby NCR',
          phoneDisplay: '+91 92538 88999',
          whatsappNumber: '919253888999',
          email: 'aashirwadbk@gmail.com',
          address: 'Opposite Metro Pillar 848, Jhajjar Road, Bahadurgarh, Haryana',
          gstNumber: '06ABUFA2325H1ZG',
        },
      },
    },
    { upsert: true }
  );
  console.log('✅ StoreContent & default coupons verified');
  console.log('Seed completed cleanly (existing data untouched).');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
