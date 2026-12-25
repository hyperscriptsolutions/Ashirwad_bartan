import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
}

const supportsViewTimeline =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

/**
 * Progressive-enhancement scroll reveal:
 * - Native CSS Scroll-Driven View Timeline on supported browsers (compositor-only).
 * - Lightweight IntersectionObserver fallback otherwise.
 * - Fully respects prefers-reduced-motion.
 */
export const Reveal: React.FC<RevealProps> = ({ children, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(supportsViewTimeline);

  useEffect(() => {
    if (supportsViewTimeline) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const animClass = supportsViewTimeline
    ? 'reveal-on-scroll'
    : `reveal-fallback ${visible ? 'is-visible' : ''}`;

  return (
    <div ref={ref} className={`${animClass} ${className}`}>
      {children}
    </div>
  );
};
