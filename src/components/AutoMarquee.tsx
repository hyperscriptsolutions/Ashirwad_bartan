'use client';
import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface AutoMarqueeProps {
  children: React.ReactNode;
  /** Duration in seconds for one full loop */
  duration?: number;
  /** Scroll direction */
  direction?: 'left' | 'right';
  /** Gap class between items (Tailwind) */
  gapClass?: string;
  /** Accessible label for the marquee region */
  label: string;
  /** Theme variant for pause button contrast */
  theme?: 'light' | 'dark' | 'warm';
  /** Optional class on the outer container */
  className?: string;
  /** Show subtle pause/play toggle button (WCAG 2.2.2) */
  showControls?: boolean;
}

/**
 * GPU-accelerated infinite horizontal auto-scrolling marquee.
 * - Uses transform: translate3d(...) for 60fps compositor-only motion.
 * - Pauses automatically on hover and keyboard focus-within.
 * - Provides an accessible Pause/Play toggle button without conflicting aria-pressed.
 * - Respects prefers-reduced-motion by falling back to calm horizontal scroll.
 */
export const AutoMarquee: React.FC<AutoMarqueeProps> = ({
  children,
  duration = 32,
  direction = 'left',
  gapClass = 'gap-6',
  label,
  theme = 'light',
  className = '',
  showControls = true,
}) => {
  const [paused, setPaused] = useState(false);

  const btnClasses =
    theme === 'dark'
      ? 'border-white/20 bg-white/10 text-[#F3F0EA] hover:bg-white/20'
      : theme === 'warm'
        ? 'border-[#B86B3E]/25 bg-white/80 text-[#1F1C18] hover:border-[#B86B3E]'
        : 'border-[#E4DFD6] bg-white/90 text-[#5C554C] hover:border-[#B86B3E] hover:text-[#1F1C18]';

  return (
    <div
      className={`marquee-root relative ${paused ? 'is-paused' : ''} ${className}`}
      role="region"
      aria-label={label}
    >
      {/* Masked viewport (kept non-focusable so focus outlines are never clipped) */}
      <div className="marquee-viewport overflow-x-auto overflow-y-hidden no-scrollbar">
        <div
          className={`marquee-track flex w-max ${direction === 'right' ? 'marquee-reverse' : ''}`}
          style={{ ['--marquee-duration' as string]: `${duration}s` }}
        >
          {/* Primary interactive copy */}
          <div className={`flex shrink-0 items-stretch ${gapClass} pr-6 sm:pr-8`}>
            {children}
          </div>
          {/* Seamless visual clone (hidden from assistive tech & keyboard focus) */}
          <div
            className={`marquee-clone flex shrink-0 items-stretch ${gapClass} pr-6 sm:pr-8`}
            aria-hidden="true"
            inert
          >
            {children}
          </div>
        </div>
      </div>

      {/* Subtle Pause / Play control (WCAG 2.2.2) */}
      {showControls && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? `Play ${label}` : `Pause ${label}`}
          title={paused ? 'Resume scrolling' : 'Pause scrolling'}
          className={`marquee-toggle absolute top-1/2 right-3 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border shadow-xs backdrop-blur-xs transition-colors ${btnClasses}`}
        >
          {paused ? (
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
};
