'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/lib/router';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { OptimizedPicture } from './OptimizedPicture';
import { useStore } from '../context/StoreContext';

export const HeroBannerCarousel: React.FC = () => {
  const { heroSlides: slides } = useStore();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const safeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (safeIndex !== index) setIndex(safeIndex);
  }, [safeIndex, index]);

  const goTo = useCallback(
    (nextIdx: number) => {
      if (count === 0) return;
      setIndex(((nextIdx % count) + count) % count);
    },
    [count]
  );

  const next = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);
  const prev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);

  useEffect(() => {
    if (count <= 1 || hovered || focused || reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % count);
    }, 5500);
    return () => window.clearInterval(id);
  }, [count, hovered, focused, reducedMotion]);

  if (count === 0) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || count <= 1) return;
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
        style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
      >
        {slides.map((slide, i) => {
          const isActive = i === safeIndex;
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

                {/* Editorial Overlay */}
                {slide.mode === 'editorial' && (
                  <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#F6F1E9]/95 via-[#F6F1E9]/72 to-transparent">
                    <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-12">
                      <div className="max-w-md lg:max-w-lg">
                        {slide.title && (
                          <h1 className="hero-enter font-display text-3xl leading-[1.08] font-medium tracking-tight text-[#333333] sm:text-5xl lg:text-[54px]">
                            {slide.title}
                          </h1>
                        )}
                        {slide.subtitle && (
                          <p className="hero-enter hero-enter-delay-1 mt-3 max-w-sm text-sm leading-relaxed text-[#5F5A54] sm:mt-4 sm:text-base">
                            {slide.subtitle}
                          </p>
                        )}
                        {slide.ctaLabel && (
                          <div className="hero-enter hero-enter-delay-2 mt-5 sm:mt-7">
                            <Link
                              to={slide.ctaTo || '/shop'}
                              className="btn-shimmer inline-flex h-11 items-center gap-2 rounded-lg bg-[#8B1E2D] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#6B1622]"
                            >
                              {slide.ctaLabel}
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Minimal bottom-left CTA on baked-in artwork slides */}
                {slide.mode !== 'editorial' && slide.ctaLabel && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-5 hidden sm:block md:bottom-8">
                    <div className="mx-auto flex max-w-7xl px-10 lg:px-12">
                      <Link
                        to={slide.ctaTo || '/shop'}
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

      {/* Minimal Arrow Controls (shown when more than 1 slide) */}
      {count > 1 && (
        <>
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
        </>
      )}
    </section>
  );
};
