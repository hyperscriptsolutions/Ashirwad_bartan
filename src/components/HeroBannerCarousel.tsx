import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { OptimizedPicture } from './OptimizedPicture';

interface HeroSlide {
  id: string;
  imageBase: string;
  alt: string;
  tone: 'light' | 'dark' | 'editorial';
  ctaPrimary: { label: string; to: string };
  ctaSecondary: { label: string; to: string };
  /** Only used when the image itself does not contain baked-in text */
  overlayTitle?: string;
  overlaySubtitle?: string;
  overlayEyebrow?: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'dining-glassware',
    imageBase: 'hero-dining-essentials',
    alt: 'Dining, glassware, ceramic dinnerware, food storage boxes, and insulated water bottles on a bright marble kitchen island',
    tone: 'light',
    ctaPrimary: { label: 'Shop Dining & Glassware', to: '/category/glassware' },
    ctaSecondary: { label: 'Bottles & Storage', to: '/category/water-bottles-flasks' },
  },
  {
    id: 'kitchen-accessories',
    imageBase: 'hero-kitchen-accessories',
    alt: 'Essential stainless steel kitchen tools, mortar and pestle, wooden chopping boards, spice rack, tongs, and whisk on a dark slate counter',
    tone: 'dark',
    ctaPrimary: { label: 'Shop Kitchen Accessories', to: '/category/kitchen-accessories' },
    ctaSecondary: { label: 'Explore All 14 Categories', to: '/shop' },
  },
  {
    id: 'copper-brass-heritage',
    imageBase: 'hero-kitchenware',
    alt: 'Hammered copper kadhai with brass handles, brushed stainless steel saucepan, and brass masala dabba on a pale travertine counter',
    tone: 'editorial',
    overlayEyebrow: '7 Years Trusted in Bahadurgarh',
    overlayTitle: 'Heirloom Steel, Copper & Brass Cookware',
    overlaySubtitle:
      'Opposite Metro Pillar 848, Jhajjar Road — genuine quality for everyday Indian kitchens & corporate gifting.',
    ctaPrimary: { label: 'Shop Best Sellers', to: '/shop' },
    ctaSecondary: { label: 'Corporate & Gift Sets', to: '/category/corporate-gifting' },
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

  const activeSlide = SLIDES[index];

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
      className="relative overflow-hidden rounded-[28px] border border-[#E3E7E3] bg-white shadow-[0_20px_54px_rgba(23,32,28,0.09)] sm:rounded-[32px]"
    >
      {/* Sliding track */}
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
              {/* Full-bleed 16:9 banner frame preserving all baked-in text */}
              <div className="relative aspect-[16/9] max-h-[540px] w-full overflow-hidden">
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
                    slide.tone === 'editorial' ? 'hero-kenburns' : ''
                  }`}
                />

                {/* Editorial overlay ONLY on Slide 3 (which has no baked-in text) */}
                {slide.tone === 'editorial' && (
                  <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#FAF9F6]/92 via-[#FAF9F6]/62 to-transparent">
                    <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-16">
                      <div className="max-w-lg">
                        <span className="hidden rounded-full border border-[#B86B3E]/30 bg-white/85 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#944F29] uppercase sm:inline-block">
                          {slide.overlayEyebrow}
                        </span>
                        <h2 className="mt-2 font-display text-2xl leading-tight font-medium text-[#1F1C18] sm:mt-4 sm:text-4xl lg:text-5xl">
                          {slide.overlayTitle}
                        </h2>
                        <p className="mt-2 hidden max-w-md text-sm leading-relaxed text-[#5C554C] sm:mt-3 sm:block sm:text-base">
                          {slide.overlaySubtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Desktop & Tablet floating CTAs tucked cleanly at bottom-left */}
                <div className="pointer-events-none absolute inset-x-0 bottom-5 hidden sm:block md:bottom-8 lg:bottom-11">
                  <div className="mx-auto flex max-w-7xl items-center gap-3 px-8 md:px-12 lg:px-16">
                    <Link
                      to={slide.ctaPrimary.to}
                      className={`btn-shimmer pointer-events-auto inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-semibold shadow-sm transition-colors md:h-12 md:px-7 md:text-sm ${
                        slide.tone === 'dark'
                          ? 'bg-[#D4955F] text-[#1F1C18] hover:bg-[#E6C27E]'
                          : 'bg-[#1F1C18] text-white hover:bg-[#944F29]'
                      }`}
                    >
                      {slide.ctaPrimary.label}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={slide.ctaSecondary.to}
                      className={`pointer-events-auto inline-flex h-11 items-center rounded-full border px-5 text-xs font-semibold backdrop-blur-xs transition-colors md:h-12 md:px-6 md:text-sm ${
                        slide.tone === 'dark'
                          ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                          : 'border-[#1F1C18]/20 bg-white/85 text-[#1F1C18] hover:border-[#B86B3E] hover:bg-[#F6ECE4]'
                      }`}
                    >
                      {slide.ctaSecondary.label}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Previous / Next Controls */}
      <button
        type="button"
        onClick={prev}
        aria-label="Previous banner slide"
        className="absolute top-1/2 left-2.5 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-[#1F1C18]/45 text-white backdrop-blur-xs transition-colors hover:bg-[#1F1C18]/75 sm:left-4 sm:h-10 sm:w-10"
      >
        <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next banner slide"
        className="absolute top-1/2 right-2.5 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-[#1F1C18]/45 text-white backdrop-blur-xs transition-colors hover:bg-[#1F1C18]/75 sm:right-4 sm:h-10 sm:w-10"
      >
        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
      </button>

      {/* Bottom Dots + Accessible Pause / Play Toggle */}
      <div className="absolute right-3 bottom-2.5 z-20 flex items-center gap-2 rounded-full bg-[#1F1C18]/55 px-2.5 py-1.5 backdrop-blur-xs sm:right-6 sm:bottom-4">
        <div className="flex items-center gap-1.5">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}: ${s.ctaPrimary.label}`}
              aria-current={i === index}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                i === index ? 'w-6 bg-[#E6C27E]' : 'w-1.5 bg-white/55 hover:bg-white'
              }`}
            />
          ))}
        </div>
        <span className="h-3 w-px bg-white/25" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play hero banner slideshow' : 'Pause hero banner slideshow'}
          className="flex h-5 w-5 cursor-pointer items-center justify-center text-white hover:text-[#E6C27E]"
        >
          {paused ? (
            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3 fill-current" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Slim Mobile-Only CTA Bar underneath the 16:9 banner so zero artwork is covered */}
      <div className="flex items-center justify-between gap-2 border-t border-[#E4DFD6] bg-white px-4 py-3 sm:hidden">
        <Link
          to={activeSlide.ctaPrimary.to}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1F1C18] px-4 text-xs font-semibold text-white"
        >
          {activeSlide.ctaPrimary.label}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link
          to={activeSlide.ctaSecondary.to}
          className="inline-flex h-10 items-center justify-center rounded-full border border-[#E4DFD6] px-4 text-xs font-semibold text-[#1F1C18]"
        >
          {activeSlide.ctaSecondary.label.split(' ')[0]}
        </Link>
      </div>
    </section>
  );
};
