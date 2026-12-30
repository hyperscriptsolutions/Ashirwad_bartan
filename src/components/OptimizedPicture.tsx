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

function isDirectImageUrl(src: string): boolean {
  return (
    src.startsWith('data:') ||
    src.startsWith('blob:') ||
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('/')
  );
}

/**
 * - For uploaded photos (data URLs) or external/direct URLs, renders a clean <img> directly.
 * - For built-in studio image keys, serves AVIF -> WebP -> JPG fallback with responsive srcset,
 *   explicit dimensions (zero CLS), lazy loading below the fold, and fetchpriority support.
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
  if (!base || isDirectImageUrl(base)) {
    return (
      <picture className={className}>
        <img
          src={base || '/images/cat-stainless-steel.jpg'}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : decoding}
          fetchPriority={priority && priority !== 'auto' ? priority : undefined}
          className={imgClassName}
        />
      </picture>
    );
  }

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
