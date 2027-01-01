import { Metadata } from 'next';
import { CartPage } from '@/views/CartPage';

export const metadata: Metadata = { title: 'Shopping Cart' };

export default function Page() {
  return <CartPage />;
}
