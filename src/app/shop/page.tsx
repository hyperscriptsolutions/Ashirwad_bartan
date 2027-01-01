import { Metadata } from 'next';
import { ShopPage } from '@/views/ShopPage';

export const metadata: Metadata = {
  title: 'Shop All Kitchenware & Utensils',
  description:
    'Browse stainless steel, copper, brass, aluminium, non-stick cookware, pressure cookers, dinner sets, glassware, bottles, appliances & gifting in Bahadurgarh.',
};

export default function Page() {
  return <ShopPage />;
}
