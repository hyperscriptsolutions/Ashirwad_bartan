import { Metadata } from 'next';
import { ProductDetailPage } from '@/views/ProductDetailPage';
import { PRODUCTS } from '@/data/products';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prod = PRODUCTS.find((p) => p.slug === slug);
  if (!prod) return { title: 'Product Details' };
  return {
    title: prod.name,
    description: prod.description.slice(0, 155),
    openGraph: {
      title: `${prod.name} — ₹${prod.price}`,
      description: prod.subtitle,
      images: prod.imageBases[0]?.startsWith('/') || prod.imageBases[0]?.startsWith('http')
        ? [prod.imageBases[0]]
        : [`/images/${prod.imageBases[0]}-800.jpg`],
    },
  };
}

export default function Page() {
  return <ProductDetailPage />;
}
