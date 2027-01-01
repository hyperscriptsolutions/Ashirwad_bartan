import { Metadata } from 'next';
import { AboutPage } from '@/views/AboutPage';

export const metadata: Metadata = { title: 'About Us' };

export default function Page() {
  return <AboutPage />;
}
