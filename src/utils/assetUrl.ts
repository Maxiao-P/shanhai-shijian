export const MEDIA_VERSION = 'v56';

/**
 * Append a version query string to non-hashed hero and dish photographs so
 * mobile browsers and service workers immediately fetch freshly replaced assets
 * without requiring manual cache clearing.
 */
export function withMediaVersion(src: string): string {
  if (!src) return src;
  if (
    (src.startsWith('/images/hero/') || src.startsWith('/images/dishes/')) &&
    !src.includes('?')
  ) {
    return `${src}?v=${MEDIA_VERSION}`;
  }
  return src;
}

export const HERO_IMAGES = {
  wellness:'/images/dishes/wy-49.webp',
  home: withMediaVersion('/images/hero/volume-home.webp'),
  pastry: withMediaVersion('/images/hero/volume-pastry.webp'),
  fitness: withMediaVersion('/images/hero/volume-fitness.webp'),
  herbs: withMediaVersion('/images/hero/volume-herbs.webp'),
} as const;
