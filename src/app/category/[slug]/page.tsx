import { Metadata } from 'next';
import { ShopPage } from '@/views/ShopPage';
import { CATEGORIES } from '@/data/categories';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return { title: 'Shop Category' };
  return {
    title: cat.name,
    description: cat.description,
    openGraph: {
      title: `${cat.name} | Aashirwad Bartan & Kitchenware`,
      description: cat.description,
      images: [`/images/${cat.imageBase}-800.jpg`],
    },
  };
}

export default function Page() {
  return <ShopPage />;
}
