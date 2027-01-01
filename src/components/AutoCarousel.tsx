'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface AutoCarouselProps {
  children: React.ReactNode[];
  label: string;
  /** Interval between automatic sideways steps in ms */
  intervalMs?: number;
  /** Card width responsive utility classes */
  itemClassName?: string;
}

/**
 * Smooth snap-scrolling horizontal product carousel with gentle automatic sideways advance.
 * - Native CSS scroll-snap for crisp touch swiping on mobile 4G/5G devices.
 * - Pauses on pointer hover, keyboard focus, or user manual pause.
 * - Respects prefers-reduced-motion (disables auto-advance while keeping manual buttons/swipe).
 */
export const AutoCarousel: React.FC<AutoCarouselProps> = ({
  children,
  label,
  intervalMs = 3600,
  itemClassName = 'w-[80vw] sm:w-[46%] lg:w-[29%] xl:w-[24.2%]',
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeDot, setActiveDot] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const getStepSize = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 320;
    const first = track.firstElementChild as HTMLElement | null;
    if (!first) return 320;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap || '20') || 20;
    return first.offsetWidth + gap;
  }, []);

  const scrollStep = useCallback(
    (dir: 1 | -1) => {
      const track = trackRef.current;
      if (!track) return;
      const step = getStepSize();
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

      if (dir === 1 && track.scrollLeft >= maxScroll - 8) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else if (dir === -1 && track.scrollLeft <= 8) {
        track.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: dir * step, behavior: 'smooth' });
      }
    },
    [getStepSize]
  );

  // Automatic sideways advance
  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      scrollStep(1);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [paused, hovered, focused, reducedMotion, intervalMs, scrollStep]);

  // Track active dot indicator cleanly (passive scroll handler)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const step = getStepSize();
      const idx = Math.round(track.scrollLeft / step);
      setActiveDot(Math.max(0, Math.min(children.length - 1, idx)));
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, [children.length, getStepSize]);

  return (
    <div
      role="region"
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setFocused(false);
        }
      }}
      className="relative"
    >
      {/* Controls bar */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {children.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === activeDot ? 'w-6 bg-[#8B1E2D]' : 'w-1.5 bg-[#D6CEC2]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? `Play ${label}` : `Pause ${label}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-white text-[#5F5A54] transition-colors hover:border-[#8B1E2D] hover:text-[#333333]"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => scrollStep(-1)}
            aria-label={`Previous ${label}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-white text-[#333333] transition-colors hover:border-[#8B1E2D] hover:bg-[#F6EAEC]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollStep(1)}
            aria-label={`Next ${label}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5DED4] bg-white text-[#333333] transition-colors hover:border-[#8B1E2D] hover:bg-[#F6EAEC]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scroll-snap track */}
      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 scroll-smooth"
      >
        {children.map((child, idx) => (
          <div key={idx} className={`shrink-0 snap-start ${itemClassName}`}>
            {child}
          </div>
        ))}
      </div>
    </div>
  );
};
