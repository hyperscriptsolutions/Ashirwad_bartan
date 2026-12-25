/**
 * Central Business Configuration (Google My Business / Verified Store Data)
 * Every header, footer, contact card, WhatsApp link, policy page, checkout pickup
 * address, and SEO JSON-LD block reads directly from this single file.
 */
export const BUSINESS_CONFIG = {
  name: 'Aashirwad Bartan & Kitchenware',
  shortName: 'Aashirwad Bartan',
  ownerName: 'Ansh Sharma',
  tagline: 'Trusted stainless steel, copper, brass & modern kitchenware in Bahadurgarh',
  establishedYear: '2019',
  yearsInBusiness: 7,
  gstNumber: '06ABUFA2325H1ZG',
  siteUrl: 'https://aashirwadbartan.in',

  // Verified Address & Location
  city: 'Bahadurgarh',
  state: 'Haryana',
  postalCode: '124507',
  streetAddress: 'Opposite Metro Pillar 848, Jhajjar Road',
  serviceArea: 'Bahadurgarh, Delhi NCR & Pan-India Dispatch',
  fullAddress: 'Opposite Metro Pillar 848, Jhajjar Road, Bahadurgarh, Haryana',
  googleMapsUrl: 'https://maps.app.goo.gl/GCU7v6kAAMQkFMSu8?g_st=ic',

  // Verified Contact Info
  phoneDisplay: '+91 92538 88999',
  phoneHref: '+919253888999',
  phonePolicyFormat: '+91-92538-88999',
  whatsappNumber: '919253888999',
  email: 'aashirwadbk@gmail.com',

  // Operating Hours (update here if store timings change on GMB)
  hoursShort: 'Mon–Sun: 9:30 AM – 8:30 PM',
  hoursDetail: [
    { days: 'Monday – Saturday', time: '9:30 AM – 8:30 PM' },
    { days: 'Sunday', time: '10:30 AM – 7:00 PM' },
  ],

  // Store Policies & Delivery Promises
  freeDeliveryThreshold: 999,
  standardDeliveryFee: 79,
  expressPromise: 'Fast local dispatch in Bahadurgarh & nearby NCR',
  returnPolicySummary: 'Defective or wrong item? Report with open-box video within 24 hrs.',
  gstNote: 'All prices inclusive of GST. GSTIN: 06ABUFA2325H1ZG · Tax invoice available for all orders.',

  // Core USPs
  usps: [
    {
      title: '14 Complete Categories',
      description: 'From heavy-gauge steel, copper & brass to glassware, crockery, appliances & corporate gifting.',
    },
    {
      title: '7 Years of Local Trust',
      description: 'Serving Bahadurgarh families from Jhajjar Road (Opp. Metro Pillar 848) with honest pricing.',
    },
    {
      title: 'Fast Local Delivery',
      description: 'Free local delivery above ₹999 or quick pickup ready at our Bahadurgarh showroom.',
    },
    {
      title: 'Verified Order Protection',
      description: 'No general returns; full refund or replacement for defective or wrong items with open-box video.',
    },
  ],

  promoCodes: {
    WELCOME10: { percent: 10, label: '10% off your first order', maxDiscount: 1000 },
    FESTIVE5: { percent: 5, label: '5% extra festive savings', maxDiscount: 1500 },
  } as Record<string, { percent: number; label: string; maxDiscount: number }>,
};
