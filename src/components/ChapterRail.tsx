import { useEffect, useState } from 'react';

export interface ChapterItem {
  id: string;
  label: string;
}

interface ChapterRailProps {
  items: ChapterItem[];
  onNavigate: (id: string) => void;
}

/**
 * Quiet Song-edition right-margin bookmark rail visible only on ultra-wide (2xl) viewports,
 * balancing the fixed 68px left spine while offering instant chapter navigation.
 */
export function ChapterRail({ items, onNavigate }: ChapterRailProps) {
  const [presentIds, setPresentIds] = useState<string[]>(() => items.map((i) => i.id));
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');

  useEffect(() => {
    const visibleItems = items
      .map((item) => ({ item, el: document.getElementById(item.id) }))
      .filter((x): x is { item: ChapterItem; el: HTMLElement } => Boolean(x.el));

    setPresentIds(visibleItems.map((v) => v.item.id));
    if (visibleItems.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const intersecting = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (intersecting[0]?.target.id) {
          setActiveId(intersecting[0].target.id);
        }
      },
      { rootMargin: '-22% 0px -58% 0px', threshold: [0.05, 0.25] }
    );

    for (const { el } of visibleItems) {
      io.observe(el);
    }
    return () => io.disconnect();
  }, [items]);

  const renderedItems = items.filter((item) => presentIds.includes(item.id));
  if (renderedItems.length === 0) return null;

  return (
    <nav
      aria-label="章节速览"
      style={{ right: 'calc(0.75rem + var(--scrollbar-comp, 0px))' }}
      className="fixed top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 2xl:flex"
    >
      <span className="h-6 w-[1px] bg-ink/12" aria-hidden="true" />
      {renderedItems.map((item) => {
        const active = activeId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={active ? 'location' : undefined}
            className={`group flex items-center gap-2 text-[12.5px] tracking-[0.14em] transition-colors cursor-pointer ${
              active ? 'font-serif-cn font-semibold text-ink' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <span className="transition-transform group-hover:-translate-x-0.5">{item.label}</span>
            <span
              className={`block rounded-full transition-[width,height,background-color] duration-150 ease-out ${
                active ? 'h-1.5 w-1.5 bg-cinnabar' : 'h-1 w-1 bg-ink/20 group-hover:bg-ink/50'
              }`}
            />
          </button>
        );
      })}
      <span className="h-6 w-[1px] bg-ink/12" aria-hidden="true" />
    </nav>
  );
}
