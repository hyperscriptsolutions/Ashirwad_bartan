import { Metadata } from 'next';
import { ReturnsPolicyPage } from '@/views/ReturnsPolicyPage';

export const metadata: Metadata = { title: 'Returns & Refund Policy' };

export default function Page() {
  return <ReturnsPolicyPage />;
}
