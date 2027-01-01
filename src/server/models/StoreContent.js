import mongoose from 'mongoose';

const storeContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    settings: {
      freeDeliveryThreshold: { type: Number, default: 999 },
      standardDeliveryFee: { type: Number, default: 79 },
      expressPromise: { type: String, default: 'Fast local dispatch in Bahadurgarh & nearby NCR' },
      phoneDisplay: { type: String, default: '+91 92538 88999' },
      whatsappNumber: { type: String, default: '919253888999' },
      email: { type: String, default: 'aashirwadbk@gmail.com' },
      address: { type: String, default: 'Opposite Metro Pillar 848, Jhajjar Road, Bahadurgarh, Haryana' },
      gstNumber: { type: String, default: '06ABUFA2325H1ZG' },
    },
    shippingConfig: {
      defaultCourier: { type: String, default: 'Delhivery / Local Dispatch' },
      serviceablePincodes: { type: [String], default: ['124507', '110041', '110043', '124501'] },
      codEnabled: { type: Boolean, default: true },
    },
    heroBanners: { type: [mongoose.Schema.Types.Mixed], default: [] },
    promoBanners: { type: [mongoose.Schema.Types.Mixed], default: [] },
    aboutUs: { type: String, default: '' },
    faqs: { type: [{ q: String, a: String }], default: [] },
    testimonials: { type: [mongoose.Schema.Types.Mixed], default: [] },
    footerText: { type: String, default: '' },
    socials: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    policies: {
      privacy: { type: String, default: '' },
      terms: { type: String, default: '' },
      shipping: { type: String, default: '' },
      returns: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export const StoreContent = mongoose.models.StoreContent || mongoose.model('StoreContent', storeContentSchema);
