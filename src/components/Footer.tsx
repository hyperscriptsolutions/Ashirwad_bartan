'use client';
import React, { useState } from 'react';
import { Link } from '@/lib/router';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const { showToast, allCategories } = useStore();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Subscribed! Watch your inbox for festive cookware offers.');
    setEmail('');
  };

  return (
    <footer className="below-fold-section border-t border-[#E5DED4] bg-[#333333] text-[#E5DED4]">
      {/* Footer matches clean sage-white reference lightness */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & GMB NAP Column */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B1E2D] text-white"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 11h14v3a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-3Z" />
                  <path d="M3 11h18" />
                  <path d="M9 7h6" />
                </svg>
              </span>
              <span className="font-display text-xl font-medium text-white">
                {BUSINESS_CONFIG.shortName}
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#C9C1B5]">
              {BUSINESS_CONFIG.tagline}. Serving families for {BUSINESS_CONFIG.yearsInBusiness} years under the stewardship of {BUSINESS_CONFIG.ownerName}.
            </p>
            <div className="mt-5 space-y-2.5 text-xs text-[#D6CEC2]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4955F]" aria-hidden="true" />
                <a
                  href={BUSINESS_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white hover:underline"
                >
                  {BUSINESS_CONFIG.fullAddress}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#D4955F]" aria-hidden="true" />
                <a href={`tel:${BUSINESS_CONFIG.phoneHref}`} className="hover:text-white">
                  {BUSINESS_CONFIG.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#D4955F]" aria-hidden="true" />
                <span>{BUSINESS_CONFIG.hoursShort}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#D4955F]" aria-hidden="true" />
                <a href={`mailto:${BUSINESS_CONFIG.email}`} className="hover:text-white">
                  {BUSINESS_CONFIG.email}
                </a>
              </p>
            </div>
          </div>

          {/* All Shop Categories (hidden on mobile phones for a cleaner compact footer) */}
          <div className="hidden md:block">
            <h2 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#D4955F] uppercase">
              All {allCategories.length} Categories
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#C9C1B5]">
              {allCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="transition-colors hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#D4955F] uppercase">
              Customer Care
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C9C1B5]">
              <li><Link to="/shop" className="hover:text-white">All Kitchenware</Link></li>
              <li><Link to="/category/corporate-gifting" className="hover:text-white">Corporate Gifting &amp; Gift Sets</Link></li>
              <li><Link to="/about" className="hover:text-white">About Aashirwad</Link></li>
              <li><Link to="/contact" className="hover:text-white">Store Directions &amp; Hours</Link></li>
              <li><Link to="/returns-policy" className="hover:text-white">Return &amp; Refund Policy</Link></li>
              <li><Link to="/admin" className="hover:text-white">Admin Portal</Link></li>
              <li><Link to="/cart" className="hover:text-white">Shopping Cart</Link></li>
              <li>
                <a
                  href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=Hello%20Aashirwad%20Bartan%2C%20I%20have%20a%20product%20inquiry.`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#E6C27E] hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Order via WhatsApp
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter (hidden on mobile phones for a cleaner compact footer) */}
          <div className="hidden md:block">
            <h2 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#D4955F] uppercase">
              Care Guides &amp; Offers
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#C9C1B5]">
              Get seasonal festive deals, steel seasoning tips, and new arrivals straight from our showroom.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              <label htmlFor="footer-email" className="visually-hidden">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="h-11 rounded-full border border-white/15 bg-white/8 px-4 text-sm text-white placeholder:text-[#A9A094] focus:border-[#D4955F] focus:outline-none"
              />
              <button
                type="submit"
                className="h-11 cursor-pointer rounded-full bg-[#8B1E2D] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#6B1622]"
              >
                Subscribe
              </button>
            </form>
            <p className="mt-4 text-[11px] text-[#A9A094]">
              Secure payments: UPI · RuPay · Visa · Mastercard · Net Banking · COD
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#A9A094] sm:flex-row">
          <p>© {new Date().getFullYear()} {BUSINESS_CONFIG.name}. All rights reserved.</p>
          <p>{BUSINESS_CONFIG.gstNote}</p>
        </div>
      </div>
    </footer>
  );
};
