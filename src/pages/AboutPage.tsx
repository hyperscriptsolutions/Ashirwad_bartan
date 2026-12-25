import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, ShieldCheck, Sparkles } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { updatePageSEO } from '../utils/seo';
import { OptimizedPicture } from '../components/OptimizedPicture';
import { Reveal } from '../components/Reveal';

export const AboutPage: React.FC = () => {
  useEffect(() => {
    updatePageSEO({
      title: `Our Story | ${BUSINESS_CONFIG.name}`,
      description: `Discover how ${BUSINESS_CONFIG.name} has helped Indian homes choose durable steel, copper, brass, and ISI-certified cookware since ${BUSINESS_CONFIG.establishedYear}.`,
      path: '/about',
    });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6ECE4] px-3 py-1 text-xs font-semibold tracking-wider text-[#944F29] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {BUSINESS_CONFIG.yearsInBusiness} Years in {BUSINESS_CONFIG.city}
          </span>
          <h1 className="mt-4 font-display text-4xl leading-tight font-medium text-[#1F1C18] sm:text-5xl">
            Honest metal. Honest weight. Built to outlast trends.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#5C554C]">
            Founded by {BUSINESS_CONFIG.ownerName}, {BUSINESS_CONFIG.name} ({BUSINESS_CONFIG.fullAddress}) has spent {BUSINESS_CONFIG.yearsInBusiness} years helping families choose dependable stainless steel, copper, brass, aluminium, non-stick cookware, glassware, crockery, and kitchen appliances.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#5C554C]">
            Whether you are setting up a new home kitchen, replacing worn utensils, or planning bulk corporate &amp; wedding gifting with GST billing ({BUSINESS_CONFIG.gstNumber}), our store delivers honest guidance and competitive pricing.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1F1C18] px-7 text-sm font-semibold text-white hover:bg-[#944F29]"
            >
              Explore Collection
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-12 items-center rounded-full border border-[#1F1C18]/20 bg-white px-6 text-sm font-semibold text-[#1F1C18] hover:border-[#B86B3E]"
            >
              Visit Our Showroom
            </Link>
          </div>
        </div>

        <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-[#EAE5DC] bg-[#F6F3EE]">
          <OptimizedPicture
            base="showroom-heritage"
            alt="Calm modern Aashirwad Bartan and Kitchenware showroom interior with oak shelves displaying stainless steel, copper, and brass cookware"
            widths={[480, 800, 1200]}
            sizes="(max-width: 1024px) 100vw, 50vw"
            width={1200}
            height={900}
            eager
            className="block h-full w-full"
          />
        </div>
      </div>

      <Reveal className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Zero Compromises on Safety',
            body: 'We stock only genuine 304 food-grade steel, PFAS-free ceramic coatings, pure copper/brass, and ISI-certified pressure cookers.',
          },
          {
            icon: Award,
            title: 'Authorised Warranty Support',
            body: 'Skip endless courier returns. Bring your bill to our store for spare gaskets, handles, valves, and official brand warranty assistance.',
          },
          {
            icon: Sparkles,
            title: 'Wedding & Bulk Curation',
            body: 'Custom stainless steel, brass, and gifting bundles packed neatly with GST invoicing and local doorstep delivery.',
          },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-3xl border border-[#EAE5DC] bg-white p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F6ECE4] text-[#944F29]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-5 font-display text-xl font-medium text-[#1F1C18]">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5C554C]">{body}</p>
          </div>
        ))}
      </Reveal>
    </div>
  );
};
