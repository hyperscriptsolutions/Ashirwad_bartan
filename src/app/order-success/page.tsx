import { Metadata } from 'next';
import { OrderSuccessPage } from '@/views/OrderSuccessPage';

export const metadata: Metadata = { title: 'Order Confirmed' };

export default function Page() {
  return <OrderSuccessPage />;
}
