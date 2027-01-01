'use client';
import React, { useEffect, useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { useStore } from '../context/StoreContext';
import { updatePageSEO } from '../utils/seo';

export const ContactPage: React.FC = () => {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    updatePageSEO({
      title: `Showroom & Contact | ${BUSINESS_CONFIG.name}`,
      description: `Visit ${BUSINESS_CONFIG.name} for cookware demos, wedding gifting quotes, and warranty support. Hours: ${BUSINESS_CONFIG.hoursShort}.`,
      path: '/contact',
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Inquiry received! Our showroom team will call you shortly.');
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#6B1622] uppercase">
          Local Showroom &amp; Support
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium text-[#333333] sm:text-5xl">
          Visit {BUSINESS_CONFIG.shortName}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5F5A54]">
          Questions about sizes, induction compatibility, spare gaskets, or bulk wedding utensil sets? Call, WhatsApp, or stop by our store.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* GMB Contact Details Card */}
        <div className="space-y-6 rounded-3xl border border-[#E5DED4] bg-white p-7 sm:p-9 lg:col-span-5">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#333333]">Store Details</h2>
            <p className="mt-1 text-xs text-[#78716A]">
              Owner: {BUSINESS_CONFIG.ownerName} · GSTIN: {BUSINESS_CONFIG.gstNumber}
            </p>
          </div>

          <div className="space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#8B1E2D]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#333333]">Address</p>
                <p className="mt-0.5 text-[#5F5A54]">{BUSINESS_CONFIG.fullAddress}</p>
                <a
                  href={BUSINESS_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#6B1622] hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#8B1E2D]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#333333]">Phone</p>
                <a href={`tel:${BUSINESS_CONFIG.phoneHref}`} className="mt-0.5 block text-[#5F5A54] hover:text-[#6B1622]">
                  {BUSINESS_CONFIG.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#8B1E2D]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#333333]">Email</p>
                <a href={`mailto:${BUSINESS_CONFIG.email}`} className="mt-0.5 block text-[#5F5A54] hover:text-[#6B1622]">
                  {BUSINESS_CONFIG.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#8B1E2D]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#333333]">Operating Hours</p>
                <ul className="mt-1 space-y-1 text-[#5F5A54]">
                  {BUSINESS_CONFIG.hoursDetail.map((row) => (
                    <li key={row.days} className="flex justify-between gap-4 text-xs">
                      <span>{row.days}</span>
                      <span className="font-medium text-[#333333]">{row.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <a
            href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=Hello%20Aashirwad%20Bartan%2C%20I%20would%20like%20to%20inquire%20about%20your%20products.`}
            target="_blank"
            rel="noreferrer"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#2F5D4A] text-sm font-semibold text-white transition-colors hover:bg-[#244a3b]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp Store Desk
          </a>
        </div>

        {/* Quick Inquiry Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-[#E5DED4] bg-white p-7 sm:p-9 lg:col-span-7"
        >
          <h2 className="font-display text-2xl font-medium text-[#333333]">Send an Inquiry</h2>
          <p className="text-sm text-[#5F5A54]">
            Planning a wedding utensil list, corporate gifting, or looking for a specific Hawkins / Prestige / Stahl model? Write to us below.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="mb-1 block text-xs font-semibold text-[#333333]">
                Your Name *
              </label>
              <input
                id="c-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-[#F8F5F0] px-3.5 text-sm focus:border-[#8B1E2D] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-phone" className="mb-1 block text-xs font-semibold text-[#333333]">
                Phone / WhatsApp Number *
              </label>
              <input
                id="c-phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 92538 88999"
                className="checkout-input h-11 w-full rounded-xl border border-[#D6CEC2] bg-[#F8F5F0] px-3.5 text-sm focus:border-[#8B1E2D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="c-msg" className="mb-1 block text-xs font-semibold text-[#333333]">
              How can we help? *
            </label>
            <textarea
              id="c-msg"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us the product, size, or quantity you need..."
              className="checkout-input w-full rounded-xl border border-[#D6CEC2] bg-[#F8F5F0] p-3.5 text-sm focus:border-[#8B1E2D] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-[#333333] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#6B1622]"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
};
