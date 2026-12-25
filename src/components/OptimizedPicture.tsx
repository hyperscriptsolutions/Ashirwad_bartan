import React from 'react';

interface OptimizedPictureProps {
  base: string;
  alt: string;
  widths?: number[];
  sizes?: string;
  width: number;
  height: number;
  className?: string;
  imgClassName?: string;
  priority?: 'high' | 'low' | 'auto';
  eager?: boolean;
  decoding?: 'async' | 'sync' | 'auto';
}

/**
 * Serves AVIF -> WebP -> JPG fallback with responsive srcset, explicit dimensions (zero CLS),
 * native lazy loading for below-the-fold assets, and fetchpriority="high" for hero LCP image.
 */
export const OptimizedPicture: React.FC<OptimizedPictureProps> = ({
  base,
  alt,
  widths = [400, 800],
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
  width,
  height,
  className,
  imgClassName = 'h-full w-full object-cover',
  priority,
  eager = false,
  decoding = 'async',
}) => {
  const buildSrcSet = (ext: 'avif' | 'webp') =>
    widths.map((w) => `/images/${base}-${w}.${ext} ${w}w`).join(', ');

  return (
    <picture className={className}>
      <source type="image/avif" srcSet={buildSrcSet('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={buildSrcSet('webp')} sizes={sizes} />
      <img
        src={`/images/${base}.jpg`}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : decoding}
        fetchPriority={priority && priority !== 'auto' ? priority : undefined}
        className={imgClassName}
      />
    </picture>
  );
};
