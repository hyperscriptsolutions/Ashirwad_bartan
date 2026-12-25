# Aashirwad Bartan and Kitchenware

A modern, minimalist, mobile-first, SEO-friendly e-commerce storefront for **Aashirwad Bartan and Kitchenware**, built with React 19, TypeScript, Vite, and Tailwind CSS v4.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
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

> **Note**: Checkout submission and payment selectors are client-side demo flows (orders and reviews persist in `localStorage`). Connect a payment gateway (e.g., Razorpay/Cashfree) and backend API before accepting live transactions.
