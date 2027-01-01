'use client';
import React, { useEffect } from 'react';
import { Link } from '@/lib/router';
import { AlertTriangle, CheckCircle2, Clock, Gift, MapPin, PackageCheck, Phone, ShieldAlert, Video } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { updatePageSEO } from '../utils/seo';

export const ReturnsPolicyPage: React.FC = () => {
  useEffect(() => {
    updatePageSEO({
      title: `Return & Refund Policy | ${BUSINESS_CONFIG.name}`,
      description: `Read the official Return and Refund Policy for ${BUSINESS_CONFIG.name}, Bahadurgarh. No general returns/exchanges; defective or wrong products covered with mandatory open-box video within 24 hours.`,
      path: '/returns-policy',
    });
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Header */}
      <div className="border-b border-[#E5DED4] pb-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#6B1622] uppercase">
          Store Policies
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium text-[#333333] sm:text-4xl lg:text-5xl">
          Return &amp; Refund Policy
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5F5A54] sm:text-base">
          Thank you for shopping at <strong>{BUSINESS_CONFIG.name}</strong>. Please review the conditions below carefully before placing an order.
        </p>
      </div>

      {/* Quick Summary Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E5DED4] bg-white p-5">
          <Video className="h-5 w-5 text-[#8B1E2D]" aria-hidden="true" />
          <h2 className="mt-3 font-sans text-sm font-semibold text-[#333333]">
            Open-Box Video Required
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5F5A54]">
            Mandatory continuous unboxing video for any defective or wrong-item claim.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DED4] bg-white p-5">
          <Clock className="h-5 w-5 text-[#8B1E2D]" aria-hidden="true" />
          <h2 className="mt-3 font-sans text-sm font-semibold text-[#333333]">
            24-Hour Claim Window
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5F5A54]">
            Complaints must be filed within 24 hours of receiving the parcel.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DED4] bg-white p-5">
          <PackageCheck className="h-5 w-5 text-[#8B1E2D]" aria-hidden="true" />
          <h2 className="mt-3 font-sans text-sm font-semibold text-[#333333]">
            24–72 Hr Refund Processing
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5F5A54]">
            Initiated within 24 hrs of receipt; credited within 72 hrs (subject to bank timelines).
          </p>
        </div>
      </div>

      {/* Important Notice */}
      <div className="mt-8 rounded-2xl border border-[#8B1E2D]/30 bg-[#F6EAEC] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#6B1622]" aria-hidden="true" />
          <div>
            <h2 className="font-sans text-sm font-bold text-[#333333]">
              General Returns &amp; Exchanges Are Not Offered
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5F5A54]">
              We do not offer any returns or exchanges. Return and refund will be initiated <strong>only</strong> under the following two conditions:
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-[#333333]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1622]" aria-hidden="true" />
                <span>The product received by you is <strong>defective</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1622]" aria-hidden="true" />
                <span>The delivered product is <strong>not the product you ordered</strong>.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Detailed Policy Body */}
      <div className="mt-10 space-y-8 text-sm leading-relaxed text-[#5F5A54] sm:text-[15px]">
        <section className="rounded-3xl border border-[#E5DED4] bg-white p-6 sm:p-8">
          <h2 className="font-display text-2xl font-medium text-[#333333]">
            Eligibility &amp; Processing Timelines
          </h2>
          <ul className="mt-4 space-y-3">
            <li>
              If either of the above conditions applies, an <strong>Open Box Video is mandatory</strong> to claim Return or Refund benefits.
            </li>
            <li>
              The complaint must be filed within <strong>24 hours of receiving</strong> the defective or incorrect product.
            </li>
            <li>
              <strong>Refunds:</strong> Initiated within <strong>24 hours</strong> and credited within <strong>72 hours</strong> after we have received your returned product (unless delayed by bank servers).
            </li>
            <li>
              <strong>Replacement / Return Dispatch:</strong> Initiated within <strong>24 hours</strong> and delivered within <strong>7–10 days</strong> after we have received your returned product (unless delayed by the courier service).
            </li>
            <li>
              We reserve the right to refuse returns of any merchandise that does not meet the above return conditions, at our sole discretion.
            </li>
            <li>
              <strong>Sale Items:</strong> Only regular-priced goods may be refunded. Unfortunately, goods on sale cannot be refunded. This exclusion may not apply to you if prohibited by applicable law.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl border border-[#E5DED4] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-5 w-5 text-[#8B1E2D]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-medium text-[#333333]">
              Returning Goods
            </h2>
          </div>
          <p className="mt-4">
            You are responsible for the cost and risk of returning the goods to us. Please send approved returns to the following address:
          </p>
          <address className="mt-4 rounded-2xl border border-[#E5DED4] bg-[#F8F5F0] p-5 not-italic text-[#333333]">
            <p className="font-semibold">{BUSINESS_CONFIG.name}</p>
            <p className="mt-1">{BUSINESS_CONFIG.streetAddress}</p>
            <p>
              {BUSINESS_CONFIG.city}, {BUSINESS_CONFIG.state}
            </p>
            <p className="mt-1 font-medium">Mobile: {BUSINESS_CONFIG.phonePolicyFormat}</p>
          </address>
          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#F8F5F0] p-3.5 text-xs text-[#5F5A54]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1E2D]" aria-hidden="true" />
            <p>
              We cannot be held responsible for goods damaged or lost in return shipment. We therefore recommend using an insured mail or courier service. Refunds cannot be issued without actual receipt of the goods or proof of received return delivery.
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-[#E5DED4] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <Gift className="h-5 w-5 text-[#8B1E2D]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-medium text-[#333333]">
              Gifts
            </h2>
          </div>
          <p className="mt-4">
            If the goods were marked as a gift when purchased and shipped directly to you, you will receive a <strong>gift credit</strong> for the value of your return. Once the returned product is received, a gift certificate will be mailed to you.
          </p>
          <p className="mt-3">
            If the goods were not marked as a gift when purchased, or if the gift giver had the order shipped to themselves to give to you later, we will send the refund to the gift giver.
          </p>
        </section>

        <section className="rounded-3xl border border-[#E5DED4] bg-[#333333] p-6 text-[#E5DED4] sm:p-8">
          <h2 className="font-display text-2xl font-medium text-white">
            Questions About a Return or Refund?
          </h2>
          <p className="mt-2 text-sm text-[#C9C1B5]">
            Contact our Bahadurgarh store desk within 24 hours of delivery with your order ID and open-box video.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={`tel:${BUSINESS_CONFIG.phoneHref}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#8B1E2D] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#D4955F] hover:text-[#333333]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {BUSINESS_CONFIG.phonePolicyFormat}
            </a>
            <a
              href={`https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=Hello%20Aashirwad%20Bartan%2C%20I%20have%20a%20question%20regarding%20a%20return%20or%20refund.`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center rounded-full border border-white/25 px-6 text-xs font-semibold text-white hover:bg-white/10"
            >
              Message on WhatsApp
            </a>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center rounded-full border border-white/25 px-6 text-xs font-semibold text-white hover:bg-white/10"
            >
              Visit Store Details
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
