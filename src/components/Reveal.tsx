'use client';
import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Hydration-safe scroll reveal:
 * - Renders identically & visibly on server and initial client pass (zero React hydration mismatch,
 *   zero risk of sections staying stuck at opacity: 0).
 * - Enhances to native CSS Scroll-Driven View Timeline on supported browsers or IntersectionObserver fallback.
 */
export const Reveal: React.FC<RevealProps> = ({ children, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [animClass, setAnimClass] = useState('');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const supportsViewTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

    if (supportsViewTimeline) {
      setAnimClass('reveal-on-scroll');
      return;
    }

    const node = ref.current;
    if (!node) return;
    // If element is already inside viewport, keep it visible immediately
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 1.05) return;

    setAnimClass('reveal-fallback');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setAnimClass('reveal-fallback is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`${animClass} ${className}`}>
      {children}
    </div>
  );
};
