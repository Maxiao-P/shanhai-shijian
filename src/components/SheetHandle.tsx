import { useRef, type PointerEvent } from 'react';
const quiet = () =>
  document.documentElement.classList.contains('quiet') ||
  matchMedia('(prefers-reduced-motion:reduce)').matches;
export function SheetHandle({ close }: { close: () => void }) {
  const origin = useRef<number | null>(null);
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (origin.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const node = e.currentTarget.parentElement!;
    const dy = Math.max(0, e.clientY - origin.current);
    if (e.type === 'pointermove') {
      node.style.translate = '0 ' + dy + 'px';
    } else {
      origin.current = null;
      node.style.translate = '';
      if (e.type === 'pointerup' && dy > Math.min(105, node.offsetHeight * 0.23)) {
        close();
        return;
      }
      if (!quiet())
        node.animate([{ translate: '0 ' + dy + 'px' }, { translate: '0 0' }], {
          duration: 160,
          easing: 'ease-out',
        });
    }
  }
  return (
    <div
      aria-hidden
      className="v-grip"
      onPointerDown={(e) => {
        if (e.isPrimary && e.button === 0) {
          origin.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerMove={drag}
      onPointerUp={drag}
      onPointerCancel={drag}
    >
      <span className="sheet-grab-bar" />
    </div>
  );
}

// Use the actual clicked image. Opening from a keyboard shortcut or text link just fades the sheet.
export function revealDish(src: string, open: () => void) {
  const image = document.activeElement?.querySelector('img');
  if (!src || !image?.currentSrc.includes(src) || quiet() || !image.complete) {
    open();
    return;
  }
  const from = image.getBoundingClientRect();
  open();
  if (!from.width || from.bottom <= 0 || from.top >= innerHeight) return;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>('[data-detail-photo]');
      if (!target) return;
      const end = target.getBoundingClientRect();
      if (!end.width) return;
      const clone = image.cloneNode() as HTMLImageElement;
      clone.alt = '';
      clone.setAttribute('aria-hidden', 'true');
      clone.style.cssText =
        'position:fixed;z-index:100;pointer-events:none;object-fit:cover;transform-origin:0 0;border-radius:3px;left:' +
        end.left +
        'px;top:' +
        end.top +
        'px;width:' +
        end.width +
        'px;height:' +
        end.height +
        'px';
      document.body.append(clone);
      clone
        .animate(
          [
            {
              transform:
                'translate(' +
                (from.left - end.left) +
                'px,' +
                (from.top - end.top) +
                'px) scale(' +
                from.width / end.width +
                ',' +
                from.height / end.height +
                ')',
            },
            { transform: 'none', opacity: 1, offset: 0.78 },
            { opacity: 0 },
          ],
          { duration: 270, easing: 'cubic-bezier(.22,.78,.24,1)' },
        )
        .finished.finally(() => clone.remove());
    }),
  );
}
