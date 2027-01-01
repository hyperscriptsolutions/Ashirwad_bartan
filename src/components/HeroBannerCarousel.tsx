'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/lib/router';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { OptimizedPicture } from './OptimizedPicture';

interface HeroSlide {
  id: string;
  imageBase: string;
  alt: string;
  mode: 'editorial' | 'baked-light' | 'baked-dark';
  title?: string;
  subtitle?: string;
  ctaLabel: string;
  ctaTo: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'kitchen-deserves',
    imageBase: 'hero-burgundy-steel',
    alt: 'Gleaming stainless steel cooking casserole pot with glass lid resting on folded linen cloth with fresh tomatoes on warm ivory countertop',
    mode: 'editorial',
    title: 'Everything Your Kitchen Deserves.',
    subtitle:
      'Discover premium cookware, utensils and home essentials for modern living.',
    ctaLabel: 'Shop Now',
    ctaTo: '/shop',
  },
  {
    id: 'dining-glassware',
    imageBase: 'hero-dining-essentials',
    alt: 'Dining, glassware, ceramic dinnerware, food storage boxes, and insulated water bottles on a bright marble kitchen island',
    mode: 'baked-light',
    ctaLabel: 'Shop Dining & Glassware',
    ctaTo: '/category/glassware',
  },
  {
    id: 'kitchen-accessories',
    imageBase: 'hero-kitchen-accessories',
    alt: 'Essential stainless steel kitchen tools, mortar and pestle, wooden chopping boards, spice rack, tongs, and whisk on a dark slate counter',
    mode: 'baked-dark',
    ctaLabel: 'Shop Accessories',
    ctaTo: '/category/kitchen-accessories',
  },
];

export const HeroBannerCarousel: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const goTo = useCallback((nextIdx: number) => {
    setIndex(((nextIdx % SLIDES.length) + SLIDES.length) % SLIDES.length);
  }, []);

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [paused, hovered, focused, reducedMotion]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) next();
      else prev();
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured kitchenware collections"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setFocused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden bg-[#F3EEE5]"
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {SLIDES.map((slide, i) => {
          const isActive = i === index;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              inert={!isActive ? true : undefined}
              className="relative w-full shrink-0"
            >
              <div className="relative aspect-[16/10] max-h-[540px] w-full overflow-hidden sm:aspect-[16/7.2] sm:min-h-[420px] lg:min-h-[480px]">
                <OptimizedPicture
                  base={slide.imageBase}
                  alt={slide.alt}
                  widths={[640, 1024, 1440]}
                  sizes="100vw"
                  width={1440}
                  height={810}
                  eager={i === 0}
                  priority={i === 0 ? 'high' : 'low'}
                  className="block h-full w-full"
                  imgClassName={`h-full w-full object-cover object-center ${
                    slide.mode === 'editorial' ? 'hero-kenburns' : ''
                  }`}
                />

                {/* Editorial Overlay on Slide 1 matching client approval design */}
                {slide.mode === 'editorial' && (
                  <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#F6F1E9]/95 via-[#F6F1E9]/72 to-transparent">
                    <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-12">
                      <div className="max-w-md lg:max-w-lg">
                        <h1 className="hero-enter font-display text-3xl leading-[1.08] font-medium tracking-tight text-[#333333] sm:text-5xl lg:text-[54px]">
                          {slide.title}
                        </h1>
                        <p className="hero-enter hero-enter-delay-1 mt-3 max-w-sm text-sm leading-relaxed text-[#5F5A54] sm:mt-4 sm:text-base">
                          {slide.subtitle}
                        </p>
                        <div className="hero-enter hero-enter-delay-2 mt-5 sm:mt-7">
                          <Link
                            to={slide.ctaTo}
                            className="btn-shimmer inline-flex h-11 items-center gap-2 rounded-lg bg-[#8B1E2D] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#6B1622]"
                          >
                            {slide.ctaLabel}
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Minimal bottom-left CTA on baked-in artwork slides */}
                {slide.mode !== 'editorial' && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-5 hidden sm:block md:bottom-8">
                    <div className="mx-auto flex max-w-7xl px-10 lg:px-12">
                      <Link
                        to={slide.ctaTo}
                        className={`btn-shimmer pointer-events-auto inline-flex h-10 items-center gap-2 rounded-lg px-5 text-xs font-semibold shadow-sm transition-colors md:h-11 md:px-6 md:text-sm ${
                          slide.mode === 'baked-dark'
                            ? 'bg-white text-[#8B1E2D] hover:bg-[#F8F5F0]'
                            : 'bg-[#8B1E2D] text-white hover:bg-[#6B1622]'
                        }`}
                      >
                        {slide.ctaLabel}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Minimal Arrow Controls */}
      <button
        type="button"
        onClick={prev}
        aria-label="Previous slide"
        className="absolute top-1/2 left-3 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#333333]/10 bg-white/80 text-[#333333] shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-[#8B1E2D]"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next slide"
        className="absolute top-1/2 right-3 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#333333]/10 bg-white/80 text-[#333333] shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-[#8B1E2D]"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Reference-style centered dots + subtle Pause/Play toggle */}
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/75 px-3 py-1.5 shadow-xs backdrop-blur-xs">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 ${
              i === index
                ? 'w-2.5 bg-[#8B1E2D]'
                : 'w-2.5 border border-[#8B1E2D]/50 bg-transparent hover:bg-[#8B1E2D]/30'
            }`}
          />
        ))}
        <span className="mx-0.5 h-3 w-px bg-[#333333]/20" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play hero slideshow' : 'Pause hero slideshow'}
          className="flex h-4 w-4 cursor-pointer items-center justify-center text-[#333333] hover:text-[#8B1E2D]"
        >
          {paused ? (
            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3 fill-current" aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
};
