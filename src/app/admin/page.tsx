import { Metadata } from 'next';
import { AdminPage } from '@/views/AdminPage';

export const metadata: Metadata = {
  title: 'Admin Portal',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <AdminPage />;
}
