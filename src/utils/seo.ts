import { BUSINESS_CONFIG } from '../config/business';
import { Product } from '../types/store';

interface MetaOptions {
  title: string;
  description: string;
  path?: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export function updatePageSEO({ title, description, path = '/', ogImage, jsonLd }: MetaOptions) {
  document.title = title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  if (ogImage) {
    setMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
  }

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  const cleanUrl = `${BUSINESS_CONFIG.siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
  canonical.setAttribute('href', cleanUrl);

  // Dynamic route-specific JSON-LD schema
  const existing = document.getElementById('ld-route');
  if (existing) existing.remove();

  if (jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'ld-route';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }
}

export function buildProductJsonLd(product: Product, activePrice: number, activeSku: string) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      sku: activeSku,
      brand: {
        '@type': 'Brand',
        name: product.brand,
      },
      material: product.material,
      image: product.imageBases.map((base) => `${BUSINESS_CONFIG.siteUrl}/images/${base}.jpg`),
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating.toFixed(1),
        reviewCount: product.reviewCount,
      },
      offers: {
        '@type': 'Offer',
        url: `${BUSINESS_CONFIG.siteUrl}/product/${product.slug}`,
        priceCurrency: 'INR',
        price: activePrice,
        priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
        availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        seller: {
          '@type': 'Organization',
          name: BUSINESS_CONFIG.name,
        },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BUSINESS_CONFIG.siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Shop', item: `${BUSINESS_CONFIG.siteUrl}/shop` },
        {
          '@type': 'ListItem',
          position: 3,
          name: product.name,
          item: `${BUSINESS_CONFIG.siteUrl}/product/${product.slug}`,
        },
      ],
    },
  ];
}
