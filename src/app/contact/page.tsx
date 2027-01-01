import { Metadata } from 'next';
import { ContactPage } from '@/views/ContactPage';

export const metadata: Metadata = { title: 'Contact & Showroom' };

export default function Page() {
  return <ContactPage />;
}
