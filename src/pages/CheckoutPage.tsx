import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Store,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { BUSINESS_CONFIG } from '../config/business';
import { formatINR, generateOrderId } from '../utils/format';
import { updatePageSEO } from '../utils/seo';
import { OptimizedPicture } from '../components/OptimizedPicture';

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'];
const POPULAR_BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank'];

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotal, promoCode, promoDiscount, placeOrder } = useStore();
  const navigate = useNavigate();

  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Customer Details
  const [fullname, setFullname] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState(BUSINESS_CONFIG.city);
  const [pincode, setPincode] = useState('');

  // Card details
  const [ccNumber, setCcNumber] = useState('');
  const [ccName, setCcName] = useState('');
  const [ccExp, setCcExp] = useState('');
  const [ccCsc, setCcCsc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    updatePageSEO({
      title: `Secure Checkout | ${BUSINESS_CONFIG.shortName}`,
      description: 'Fast, secure checkout supporting UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery.',
      path: '/checkout',
    });
  }, []);

  const lineItems = cart
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      return {
        name: product.name,
        variantLabel: variant.label,
        quantity: item.quantity,
        price: variant.price,
        imageBase: product.imageBases[0],
        imageAlt: product.imageAlts[0],
      };
    })
    .filter((i): i is NonNullable<typeof i> => Boolean(i));

  const deliveryFee =
    deliveryMethod === 'pickup' || cartSubtotal >= BUSINESS_CONFIG.freeDeliveryThreshold
      ? 0
      : BUSINESS_CONFIG.standardDeliveryFee;
  const total = Math.max(0, cartSubtotal - promoDiscount + deliveryFee);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) return;

    setSubmitting(true);
    const paymentDetail =
      paymentMethod === 'upi'
        ? `${selectedUpiApp} (${upiId || 'QR / App Intent'})`
        : paymentMethod === 'card'
          ? `Card ending ${ccNumber.replace(/\s+/g, '').slice(-4) || '••••'}`
          : paymentMethod === 'netbanking'
            ? `${selectedBank} Net Banking`
            : deliveryMethod === 'pickup'
              ? 'Pay at Showroom'
              : 'Cash on Delivery';

    const orderId = generateOrderId();
    const record = {
      orderId,
      placedAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: fullname.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: deliveryMethod === 'pickup' ? BUSINESS_CONFIG.fullAddress : address.trim(),
      city: deliveryMethod === 'pickup' ? BUSINESS_CONFIG.city : city.trim(),
      pincode: deliveryMethod === 'pickup' ? BUSINESS_CONFIG.postalCode : pincode.trim(),
      deliveryMethod,
      paymentMethod,
      paymentDetail,
      items: lineItems.map(({ imageAlt: _a, ...rest }) => rest),
      subtotal: cartSubtotal,
      discount: promoDiscount,
      deliveryFee,
      total,
      promoCode: promoCode || undefined,
    };

    window.setTimeout(() => {
      placeOrder(record);
      navigate(`/order-success?id=${encodeURIComponent(orderId)}`);
    }, 550);
  };

  if (lineItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-[#1F1C18]">Your cart is empty</h1>
        <p className="mt-3 text-sm text-[#5C554C]">
          Add your favourite cookware items before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-[#1F1C18] px-7 text-sm font-semibold text-white"
        >
          Browse Kitchenware
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE5DC] pb-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#944F29] uppercase">
            Step 2 of 2 · Fast Checkout
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#1F1C18] sm:text-4xl">
            Complete Your Order
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2EE] px-3.5 py-1.5 text-xs font-semibold text-[#2F5D4A]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          256-Bit Encrypted Checkout (Demo)
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Customer, Fulfillment & Payment */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Fulfillment Selector */}
          <section className="rounded-3xl border border-[#EAE5DC] bg-white p-5 sm:p-7">
            <h2 className="font-display text-xl font-medium text-[#1F1C18]">
              1. Delivery Option
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDeliveryMethod('delivery')}
                aria-pressed={deliveryMethod === 'delivery'}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                  deliveryMethod === 'delivery'
                    ? 'border-[#B86B3E] bg-[#F6ECE4]/60 ring-1 ring-[#B86B3E]'
                    : 'border-[#E4DFD6] hover:border-[#B86B3E]/50'
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#944F29]" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold text-[#1F1C18]">
                    Express Local Delivery
                  </span>
                  <span className="mt-0.5 block text-xs text-[#5C554C]">
                    {BUSINESS_CONFIG.expressPromise}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('pickup')}
                aria-pressed={deliveryMethod === 'pickup'}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                  deliveryMethod === 'pickup'
                    ? 'border-[#B86B3E] bg-[#F6ECE4]/60 ring-1 ring-[#B86B3E]'
                    : 'border-[#E4DFD6] hover:border-[#B86B3E]/50'
                }`}
              >
                <Store className="mt-0.5 h-5 w-5 shrink-0 text-[#944F29]" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold text-[#1F1C18]">
                    Free Showroom Pickup
                  </span>
                  <span className="mt-0.5 block text-xs text-[#5C554C]">
                    Ready in 2 hrs · Always Free
                  </span>
                </div>
              </button>
            </div>
          </section>

          {/* 2. Contact & Address (Modern Web Guidance Autofill + :user-invalid) */}
          <section className="rounded-3xl border border-[#EAE5DC] bg-white p-5 sm:p-7">
            <h2 className="font-display text-xl font-medium text-[#1F1C18]">
              2. Contact {deliveryMethod === 'delivery' ? '& Delivery Address' : 'Details'}
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullname" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                  Full Name *
                </label>
                <input
                  id="fullname"
                  name="fullname"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  placeholder="Enter your full name"
                  className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-[#FAF9F6] px-3.5 text-sm text-[#1F1C18] focus:border-[#B86B3E] focus:outline-none"
                />
                <span className="field-error mt-1 items-center gap-1 text-xs text-[#b42318]">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> Please enter your full name.
                </span>
              </div>

              <div>
                <label htmlFor="phone" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                  Mobile Number (WhatsApp updates) *
                </label>
                <span id="phone-hint" className="mb-1 block text-[11px] text-[#787065]">
                  Format: 10-digit Indian mobile number
                </span>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  enterKeyHint="next"
                  required
                  pattern="(\+91[\-\s]?)?[6-9]\d{9}"
                  aria-describedby="phone-hint"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9253888999"
                  className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-[#FAF9F6] px-3.5 text-sm text-[#1F1C18] focus:border-[#B86B3E] focus:outline-none"
                />
                <span className="field-error mt-1 items-center gap-1 text-xs text-[#b42318]">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> Enter a valid 10-digit mobile number.
                </span>
              </div>

              <div>
                <label htmlFor="email" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                  Email for Invoice *
                </label>
                <span id="email-hint" className="mb-1 block text-[11px] text-[#787065]">
                  Format: you@example.com
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  enterKeyHint="next"
                  required
                  aria-describedby="email-hint"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-[#FAF9F6] px-3.5 text-sm text-[#1F1C18] focus:border-[#B86B3E] focus:outline-none"
                />
                <span className="field-error mt-1 items-center gap-1 text-xs text-[#b42318]">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> Enter a valid email address.
                </span>
              </div>

              {deliveryMethod === 'delivery' && (
                <>
                  <div className="sm:col-span-2">
                    <label htmlFor="address" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                      Complete Street Address &amp; Landmark *
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      rows={2}
                      autoComplete="street-address"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House / Flat No., Street, Colony, Nearby Landmark"
                      className="checkout-input w-full rounded-xl border border-[#D6CEC2] bg-[#FAF9F6] p-3.5 text-sm text-[#1F1C18] focus:border-[#B86B3E] focus:outline-none"
                    />
                    <span className="field-error mt-1 items-center gap-1 text-xs text-[#b42318]">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> Please enter your delivery address.
                    </span>
                  </div>

                  <div>
                    <label htmlFor="city" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                      City / Town *
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      autoComplete="address-level2"
                      enterKeyHint="next"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Enter your city"
                      className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-[#FAF9F6] px-3.5 text-sm text-[#1F1C18] focus:border-[#B86B3E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="pincode" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                      PIN Code *
                    </label>
                    <input
                      id="pincode"
                      name="pincode"
                      type="text"
                      autoComplete="postal-code"
                      inputMode="numeric"
                      maxLength={6}
                      pattern="[0-9]{6}"
                      enterKeyHint="next"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="6-digit PIN"
                      className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-[#FAF9F6] px-3.5 text-sm text-[#1F1C18] focus:border-[#B86B3E] focus:outline-none"
                    />
                    <span className="field-error mt-1 items-center gap-1 text-xs text-[#b42318]">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> Enter a valid 6-digit PIN code.
                    </span>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* 3. Payment Methods (UPI, Cards, Net Banking, COD) */}
          <section className="rounded-3xl border border-[#EAE5DC] bg-white p-5 sm:p-7">
            <h2 className="font-display text-xl font-medium text-[#1F1C18]">
              3. Payment Method
            </h2>
            <p className="mt-1 text-xs text-[#787065]">
              Popular Indian payment methods supported. No real charges are made in this preview build.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(
                [
                  { id: 'upi', label: 'UPI', sub: 'GPay / PhonePe', icon: Smartphone },
                  { id: 'card', label: 'Card', sub: 'RuPay / Visa / MC', icon: CreditCard },
                  { id: 'netbanking', label: 'Net Banking', sub: 'All Major Banks', icon: Building2 },
                  {
                    id: 'cod',
                    label: deliveryMethod === 'pickup' ? 'Pay at Store' : 'COD',
                    sub: 'Cash / QR on delivery',
                    icon: Banknote,
                  },
                ] as const
              ).map(({ id, label, sub, icon: Icon }) => {
                const active = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    aria-pressed={active}
                    className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-[#1F1C18] bg-[#1F1C18] text-white'
                        : 'border-[#E4DFD6] bg-[#FAF9F6] text-[#1F1C18] hover:border-[#B86B3E]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${active ? 'text-[#E6C27E]' : 'text-[#944F29]'}`}
                      aria-hidden="true"
                    />
                    <span className="mt-2 text-xs font-semibold">{label}</span>
                    <span className={`text-[10px] ${active ? 'text-white/75' : 'text-[#787065]'}`}>
                      {sub}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Method-specific details */}
            <div className="mt-5 rounded-2xl border border-[#EAE5DC] bg-[#FAF9F6] p-4 sm:p-5">
              {paymentMethod === 'upi' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {UPI_APPS.map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setSelectedUpiApp(app)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          selectedUpiApp === app
                            ? 'border-[#B86B3E] bg-[#B86B3E] text-white'
                            : 'border-[#E4DFD6] bg-white text-[#1F1C18]'
                        }`}
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label htmlFor="upi-id" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                      Enter UPI ID (Optional if paying via app)
                    </label>
                    <span id="upi-hint" className="mb-1 block text-[11px] text-[#787065]">
                      Format: yourname@okicici / number@ybl
                    </span>
                    <input
                      id="upi-id"
                      type="text"
                      aria-describedby="upi-hint"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="h-11 w-full rounded-xl border border-[#D6CEC2] bg-white px-3.5 text-sm focus:border-[#B86B3E] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="cc-number" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                      Card Number *
                    </label>
                    <input
                      id="cc-number"
                      name="cc-number"
                      type="text"
                      autoComplete="cc-number"
                      inputMode="numeric"
                      maxLength={23}
                      pattern="[\d ]{12,23}"
                      required={paymentMethod === 'card'}
                      value={ccNumber}
                      onChange={(e) => setCcNumber(e.target.value)}
                      placeholder="4111 1111 1111 1111"
                      className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-white px-3.5 text-sm focus:border-[#B86B3E] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="cc-name" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                      Name on Card *
                    </label>
                    <input
                      id="cc-name"
                      name="cc-name"
                      type="text"
                      autoComplete="cc-name"
                      required={paymentMethod === 'card'}
                      value={ccName}
                      onChange={(e) => setCcName(e.target.value)}
                      placeholder="Exact name printed on card"
                      className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-white px-3.5 text-sm focus:border-[#B86B3E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cc-exp" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                      Expiry Date *
                    </label>
                    <span id="exp-hint" className="mb-1 block text-[11px] text-[#787065]">
                      Format: MM/YY
                    </span>
                    <input
                      id="cc-exp"
                      name="cc-exp"
                      type="text"
                      autoComplete="cc-exp"
                      aria-describedby="exp-hint"
                      maxLength={5}
                      required={paymentMethod === 'card'}
                      value={ccExp}
                      onChange={(e) => setCcExp(e.target.value)}
                      placeholder="09/29"
                      className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-white px-3.5 text-sm focus:border-[#B86B3E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cc-csc" className="mb-1 block text-xs font-semibold text-[#1F1C18]">
                      CVV / Security Code *
                    </label>
                    <span id="csc-hint" className="mb-1 block text-[11px] text-[#787065]">
                      3 or 4 digits on card
                    </span>
                    {/* Per Modern Web Guidance: keep CVV visible (type="text" + inputmode="numeric") */}
                    <input
                      id="cc-csc"
                      name="cc-csc"
                      type="text"
                      autoComplete="cc-csc"
                      inputMode="numeric"
                      aria-describedby="csc-hint"
                      maxLength={4}
                      pattern="[0-9]{3,4}"
                      enterKeyHint="done"
                      required={paymentMethod === 'card'}
                      value={ccCsc}
                      onChange={(e) => setCcCsc(e.target.value.replace(/\D/g, ''))}
                      placeholder="123"
                      className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-white px-3.5 text-sm focus:border-[#B86B3E] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div>
                  <label htmlFor="bank-select" className="mb-2 block text-xs font-semibold text-[#1F1C18]">
                    Select Your Bank
                  </label>
                  <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {POPULAR_BANKS.map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                          selectedBank === bank
                            ? 'border-[#B86B3E] bg-[#F6ECE4] font-semibold text-[#944F29]'
                            : 'border-[#E4DFD6] bg-white text-[#1F1C18]'
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                  <select
                    id="bank-select"
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#D6CEC2] bg-white px-3 text-sm focus:border-[#B86B3E] focus:outline-none"
                  >
                    {[...POPULAR_BANKS, 'Bank of Baroda', 'Canara Bank', 'IndusInd Bank', 'Yes Bank'].map(
                      (bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#5C554C]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D4A]" aria-hidden="true" />
                  <span>
                    {deliveryMethod === 'pickup'
                      ? 'Reserve your items online and pay by Cash, UPI, or Card when you inspect and collect them at our showroom.'
                      : 'Pay easily by Cash or scan our delivery partner’s UPI QR code upon inspecting your sealed box.'}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right: Sticky Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#EAE5DC] bg-white p-5 sm:p-7">
            <h2 className="font-display text-xl font-medium text-[#1F1C18]">Order Summary</h2>
            <ul className="mt-5 divide-y divide-[#F3F0EA]">
              {lineItems.map((item) => (
                <li key={`${item.name}-${item.variantLabel}`} className="flex gap-3 py-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F6F3EE]">
                    <OptimizedPicture
                      base={item.imageBase}
                      alt={item.imageAlt}
                      widths={[400]}
                      sizes="64px"
                      width={64}
                      height={64}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#1F1C18]">{item.name}</p>
                    <p className="text-xs text-[#787065]">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#1F1C18]">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-[#EAE5DC] pt-4 text-sm">
              <div className="flex justify-between text-[#5C554C]">
                <dt>Subtotal</dt>
                <dd>{formatINR(cartSubtotal)}</dd>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-[#2F5D4A]">
                  <dt>Promo ({promoCode})</dt>
                  <dd>−{formatINR(promoDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#5C554C]">
                <dt>{deliveryMethod === 'pickup' ? 'Showroom Pickup' : 'Local Delivery'}</dt>
                <dd>{deliveryFee === 0 ? <span className="font-semibold text-[#2F5D4A]">Free</span> : formatINR(deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#EAE5DC] pt-3 text-lg font-bold text-[#1F1C18]">
                <dt>Total Payable</dt>
                <dd>{formatINR(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#587A5F] text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#45624B] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Confirming Order...' : `Place Order · ${formatINR(total)}`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#787065]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2F5D4A]" aria-hidden="true" />
              GST invoice included ·{' '}
              <Link to="/returns-policy" className="underline hover:text-[#944F29]">
                Open-box video return policy
              </Link>
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
};
