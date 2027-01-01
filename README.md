# Aashirwad Bartan and Kitchenware

A modern, minimalist, mobile-first, SEO-friendly **Next.js 15 (App Router)** full-stack e-commerce storefront & **17-module Admin Portal** for **Aashirwad Bartan and Kitchenware** — **one server, one `npm run dev`, built-in MongoDB API routes**.

## Quick Start (Single Next.js Server)

```bash
npm install
# Copy server/.env.example to .env.local and add your MONGODB_URI, JWT_SECRET, and optional Razorpay keys
npm run seed   # Idempotently seeds Super Admin, 14 Categories, 13 Brands, 24 Products, Coupons & StoreContent
npm run dev    # Runs storefront + all /api/* routes on http://localhost:3000
```

Production build & start:

```bash
npm run build
npm start
```

## Updating Google My Business (GMB) Data

All business details live in **one file**: [`src/config/business.ts`](src/config/business.ts).

Update the fields marked `// TODO: Replace with exact GMB ...`:
- `city`, `state`, `postalCode`, `streetAddress`, `fullAddress`, `googleMapsUrl`
- `phoneDisplay`, `phoneHref`, `whatsappNumber`, `email`
- `hoursShort`, `hoursDetail`
- `siteUrl` (also update `canonical` and `og:` tags in `index.html` and URLs in `public/sitemap.xml` / `public/robots.txt`)

Every header bar, footer NAP block, contact card, WhatsApp inquiry link, checkout pickup address, and SEO JSON-LD block reads automatically from `BUSINESS_CONFIG`.

## Key Features

- **Responsive Mega-Menu & Mobile Drawer**: Semantic `<nav>` with thumbnail category previews, material highlights, and wedding gifting promo rail.
- **Optimized Imagery (AVIF + WebP + JPG Fallback)**: All images are served via `<picture>` with responsive `srcset`, `sizes`, explicit dimensions (zero CLS), `loading="lazy"` below the fold, and `fetchpriority="high"` + `<link rel="preload">` on the hero LCP image.
- **Dynamic Product Filtering**: Filter by category, material, brand, price range, cooktop/usage tags, and in-stock status with mobile slide-over filter drawer and live sorting.
- **Product Galleries with Zoom**: Hover lens zoom on desktop, tap-to-open fullscreen lightbox zoom (`<dialog>`), variant selection updating SKU/price/MRP, pincode delivery estimator, specs/care tabs, and customer reviews with live submission persisted in `localStorage`.
- **Fast Indian Checkout Flow**: Modern HTML5 autofill + `:user-invalid` post-interaction validation with Express Local Delivery or Free Showroom Pickup and support for **UPI (GPay, PhonePe, Paytm, BHIM)**, **Cards (RuPay, Visa, Mastercard)**, **Net Banking**, and **COD / Pay at Store**.
- **Demo Promo Codes**: `WELCOME10` (10% off, up to ₹1,000) and `FESTIVE5` (5% off, up to ₹1,500).
- **SEO & Structured Data**: Clean URLs (`/category/:slug`, `/product/:slug`), semantic `H1–H6` hierarchy, `robots.txt`, `sitemap.xml`, `HomeGoodsStore` JSON-LD, and dynamic `Product` + `AggregateRating` + `BreadcrumbList` schema per product route.
- **Re-optimizing Images**: Drop new JPG/PNG photos into `raw-images/` and run `npm run optimize-images` to emit responsive AVIF, WebP, and JPG fallbacks into `public/images/`.

> **Note**: Storefront works seamlessly offline using `localStorage` fallback. To enable live MongoDB persistence, JWT RBAC auth, bulk Excel upload, server-side Razorpay verification, and real-time notifications across all 17 Admin modules, start the `/server` backend below.

## Single-Server Production Setup (Option A — Frontend + Backend + MongoDB on 1 Port)

```bash
# 1. Configure server/.env (add MONGODB_URI, JWT_SECRET, and optional Razorpay keys)
copy server\.env.example server\.env

# 2. Build frontend + install backend deps
npm run build:all

# 3. Seed MongoDB idempotently (Super Admin, 14 Categories, 13 Brands, 24 Products, Coupons & StoreContent)
npm run seed

# 4. Start the single production server (serves both the React site from dist/ and /api/* on port 5000)
npm start
```

For hot-reload local development, run `npm run dev` (Vite on `5173`, proxies `/api` & `/uploads`) alongside `cd server && npm run dev` (`5000`).

### 17-Module Admin Portal (`/admin`)

1. **Overview Dashboard** (14 KPI cards, Daily/Weekly/Monthly/Yearly sales chart, recent orders, best-sellers, top categories, low-stock alerts, activity feed)
2. **Products** (Full CRUD, duplicate, bulk Excel `.xlsx`/`.csv` upload, variants, specs, add-ons, multi-photo uploads via `/api/upload`)
3. **Categories** (Full CRUD, drag-and-drop display ordering persisted via `PUT /api/admin/categories/reorder`, product counts)
4. **Orders** (10 order statuses, online vs walk-in filter, printable GST Tax Invoice, WhatsApp & Email update links, Excel/CSV export)
5. **Walk-in POS** (Multi-item offline billing, discount, GST, Cash/UPI/Card/NetBanking, paid/pending status, printable receipt)
6. **Inventory** (Total/low/out-of-stock metrics, stock in/out/adjust, movement history, idempotent stock deduction guard)
7. **Customers CRM** (Search, block/unblock, lifetime spend, order history modal)
8. **Brands** (Add/remove brands with product counts)
9. **Promotions & Coupons** (`WELCOME10`, `FESTIVE5`, custom rules)
10. **Cross-Selling & Recommendations** (Complementary add-ons, frequently bought together, related items, category pairings)
11. **Payments Ledger** (Transaction log, server-side Razorpay HMAC-SHA256 verification + idempotent webhook at `POST /api/payments/webhook`)
12. **Shipping & Pincodes** (Thresholds, fees, default courier, COD toggle, serviceable pincodes CRUD, active AWB list)
13. **Reviews Moderation** (Approve, reject, delete reviews with rating filter & verified purchase badge)
14. **Website Content CMS** (About Us, Footer, Contact, Social Links, FAQs, Privacy/Terms/Shipping/Returns policies)
15. **Reports & Backup** (Sales/GST/Inventory CSV/Excel exports, print PDF report, MongoDB JSON database backup)
16. **Admin Users & RBAC** (`super_admin`, `store_manager`, `order_manager`, `inventory_manager`, `content_manager`, activity logs)
17. **Notifications & Security** (Unread bell drawer, Helmet, CORS, rate limiting, bcrypt password hashing, JWT auth, safe Multer uploads)
