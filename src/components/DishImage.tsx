import { useEffect, useRef, useState } from 'react';
import { ClayPotIcon } from './ChineseIcons';
import { withMediaVersion } from '../utils/assetUrl';

interface DishImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  label?: string;
  compact?: boolean;
}

/**
 * Renders a dish/pastry/herbal photograph with a warm Xuan loading ground
 * and soft opacity fade-in, falling back gracefully if an asset is pending.
 */
export function DishImage({ src, alt, className = '', loading = 'lazy', label, compact = false }: DishImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const resolvedSrc = withMediaVersion(src);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    setLoaded(Boolean(el && el.complete && el.naturalWidth > 0));
  }, [resolvedSrc]);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-1 bg-xuan-warm/90 px-2 text-center text-ink-muted ${className}`}
        role="img"
        aria-label={alt}
      >
        <ClayPotIcon className={compact ? 'h-5 w-5 opacity-45' : 'h-7 w-7 opacity-45'} strokeWidth={1.3} />
        {!compact && label && <span className="font-serif-cn text-xs text-ink-secondary/80">{label}</span>}
        <span className="text-[10px] tracking-[0.04em] opacity-75">{compact ? '待补录' : '实拍图补录中'}</span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} ${loaded ? 'dish-img-loaded' : 'dish-img-loading'}`}
    />
  );
}
