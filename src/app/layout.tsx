import type { Metadata, Viewport } from 'next';
import { AppShell } from '@/components/AppShell';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#8B1E2D',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: 'Aashirwad Bartan & Kitchenware | Bahadurgarh Cookware, Steel, Copper & Gifting',
    template: '%s | Aashirwad Bartan & Kitchenware',
  },
  description:
    'Shop stainless steel, copper & brass utensils, aluminium & non-stick cookware, pressure cookers, dinner sets, glassware, crockery, bottles, kitchen appliances & corporate gifting at Aashirwad Bartan & Kitchenware, Jhajjar Road, Bahadurgarh.',
  metadataBase: new URL('https://aashirwadbartan.in'),
  openGraph: {
    type: 'website',
    siteName: 'Aashirwad Bartan & Kitchenware',
    title: 'Aashirwad Bartan & Kitchenware | Bahadurgarh',
    description:
      '7 years of trusted kitchenware on Jhajjar Road, Opposite Metro Pillar 848, Bahadurgarh. Stainless steel, copper, brass, cookware, appliances, crockery & corporate gifting.',
    images: ['/images/hero-kitchenware.jpg'],
  },
  icons: {
    icon: '/images/aashirwad-logo.png',
    apple: '/images/aashirwad-logo.png',
  },
};

const STORE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'HomeGoodsStore',
  name: 'Aashirwad Bartan & Kitchenware',
  founder: { '@type': 'Person', name: 'Ansh Sharma' },
  foundingDate: '2019',
  taxID: '06ABUFA2325H1ZG',
  url: 'https://aashirwadbartan.in',
  image: 'https://aashirwadbartan.in/images/showroom-heritage.jpg',
  telephone: '+91-92538-88999',
  email: 'aashirwadbk@gmail.com',
  hasMap: 'https://maps.app.goo.gl/GCU7v6kAAMQkFMSu8?g_st=ic',
  priceRange: '₹₹',
  currenciesAccepted: 'INR',
  paymentAccepted: 'UPI, Credit Card, Debit Card, Net Banking, Cash',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Opposite Metro Pillar 848, Jhajjar Road',
    addressLocality: 'Bahadurgarh',
    addressRegion: 'Haryana',
    postalCode: '124507',
    addressCountry: 'IN',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F8F5F0] text-[#333333] antialiased selection:bg-[#8B1E2D]/15 selection:text-[#333333]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_JSON_LD) }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
