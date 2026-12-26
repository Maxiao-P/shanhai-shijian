import { useLayoutEffect, useRef } from 'react';
import type { VolumeId } from '../types/recipe';

interface VolumeCurtainProps {
  volume: VolumeId;
  direction: 1 | -1;
  seq: number;
}

const VOLUME_META: Record<
  VolumeId,
  { seal: string; index: string; title: string; sub: string; accent: string }
> = {
  home: {
    seal: '味',
    index: '卷壹',
    title: '烟火家常',
    sub: '十二方家常与四季靓汤',
    accent: '#B33A2B',
  },
  pastry: {
    seal: '麦',
    index: '卷贰',
    title: '麦香面点',
    sub: '一笼烟火 · 面水黄金比',
    accent: '#94642C',
  },
  fitness: {
    seal: '轻',
    index: '卷叁',
    title: '轻膳体态',
    sub: '热乎高蛋白中国胃',
    accent: '#587874',
  },
  wellness:{seal:'颐',index:'卷伍',title:'颐养食笺',sub:'为家人，好好做一顿饭',accent:'#48634F'},
  herbs: {
    seal: '草',
    index: '卷肆',
    title: '本草食养',
    sub: '二十四味药食同源',
    accent: '#7A512B',
  },
};

export function VolumeCurtain({ volume, direction, seq }: VolumeCurtainProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const lockupRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLSpanElement | null>(null);
  const runIdRef = useRef(0);

  const meta = VOLUME_META[volume];
  const isForward = direction >= 0;

  useLayoutEffect(() => {
    if (seq === 0) return;
    const root = rootRef.current;
    const panel = panelRef.current;
    const lockup = lockupRef.current;
    const seal = sealRef.current;
    const line = lineRef.current;
    if (!root || !panel || !lockup || !seal || !line) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.documentElement.classList.contains('quiet')||prefersReduced || typeof panel.animate !== 'function') {
      root.style.visibility = 'hidden';
      return;
    }

    const myRunId = ++runIdRef.current;

    panel.getAnimations().forEach((a) => a.cancel());
    lockup.getAnimations().forEach((a) => a.cancel());
    seal.getAnimations().forEach((a) => a.cancel());
    line.getAnimations().forEach((a) => a.cancel());

    root.style.visibility = 'visible';

    const enterFrom = isForward ? '100%' : '-100%';
    const exitTo = isForward ? '-100%' : '100%';
    const duration = window.matchMedia('(max-width: 700px)').matches ? 300 : 480;

    // 1. Silk paper curtain sweeps across, dwells cleanly, then peels off
    const panelAnim = panel.animate(
      [
        { transform: `translate3d(${enterFrom}, 0, 0)`, offset: 0, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        { transform: 'translate3d(0%, 0, 0)', offset: 0.28, easing: 'linear' },
        { transform: 'translate3d(0%, 0, 0)', offset: 0.54, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
        { transform: `translate3d(${exitTo}, 0, 0)`, offset: 1 },
      ],
      { duration, fill: 'none' }
    );

    // 2. Centered volume title lockup gently floats in and dissolves out before peel finishes
    lockup.animate(
      [
        { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.96)', offset: 0 },
        { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.96)', offset: 0.14, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', offset: 0.34, easing: 'linear' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', offset: 0.52, easing: 'cubic-bezier(0.4, 0, 1, 1)' },
        { opacity: 0, transform: 'translate3d(0, -10px, 0) scale(0.985)', offset: 0.74 },
        { opacity: 0, transform: 'translate3d(0, -10px, 0) scale(0.985)', offset: 1 },
      ],
      { duration, fill: 'none' }
    );

    // 3. Carved seal firmly presses onto the silk curtain (decisive ease-out, zero bounce)
    seal.animate(
      [
        { opacity: 0, transform: 'scale(1.32) rotate(-5deg)', offset: 0 },
        { opacity: 0, transform: 'scale(1.32) rotate(-5deg)', offset: 0.16, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
        { opacity: 1, transform: 'scale(0.98) rotate(-0.5deg)', offset: 0.32, easing: 'ease-out' },
        { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.42 },
        { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 1 },
      ],
      { duration, fill: 'none' }
    );

    // 4. Fine horizontal hairline rule draws out from center beneath the title
    line.animate(
      [
        { transform: 'scaleX(0)', opacity: 0, offset: 0 },
        { transform: 'scaleX(0)', opacity: 0, offset: 0.18, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
        { transform: 'scaleX(1)', opacity: 0.85, offset: 0.38 },
        { transform: 'scaleX(1)', opacity: 0.85, offset: 0.56, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
        { transform: 'scaleX(0.6)', opacity: 0, offset: 0.76 },
        { transform: 'scaleX(0.6)', opacity: 0, offset: 1 },
      ],
      { duration, fill: 'none' }
    );

    const hideIfCurrent = () => {
      if (runIdRef.current === myRunId && rootRef.current) {
        rootRef.current.style.visibility = 'hidden';
      }
    };

    panelAnim.onfinish = hideIfCurrent;
    panelAnim.oncancel = hideIfCurrent;
  }, [volume, direction, seq, isForward]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      style={{ visibility: 'hidden' }}
      className="pointer-events-none fixed inset-x-0 top-12 bottom-[calc(58px+env(safe-area-inset-bottom))] z-40 overflow-hidden lg:top-0 lg:bottom-0 lg:left-[68px]"
    >
      <div
        ref={panelRef}
        className="relative flex h-full w-full items-center justify-center bg-xuan shadow-[0_0_48px_rgba(31,26,23,0.16)] will-change-transform"
      >
        {/* Subtle inner scroll watermark */}
        <span
          className="pointer-events-none select-none font-serif-cn text-[36vmin] font-bold leading-none opacity-[0.035]"
          style={{ color: meta.accent }}
        >
          {meta.seal}
        </span>

        {/* Crisp 2px leading silk border bar colored by target volume */}
        <span
          style={{ backgroundColor: meta.accent }}
          className={`absolute inset-y-0 w-[2.5px] opacity-90 ${isForward ? 'left-0' : 'right-0'}`}
        />

        {/* Subtle trailing hairline rule */}
        <span
          className={`absolute inset-y-0 w-[1px] bg-ink/12 ${isForward ? 'right-0' : 'left-0'}`}
        />

        {/* Centered editorial seal stamp & volume title */}
        <div
          ref={lockupRef}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center will-change-transform"
        >
          <div
            ref={sealRef}
            style={{ backgroundColor: meta.accent }}
            className="flex h-10 w-10 items-center justify-center rounded-[2px] font-serif-cn text-[20px] font-bold text-[#F6F1E7] shadow-[0_4px_14px_rgba(31,26,23,0.18)] ring-1 ring-inset ring-[#F6F1E7]/45 sm:h-11 sm:w-11 sm:text-[22px]"
          >
            {meta.seal}
          </div>

          <div
            style={{ color: meta.accent }}
            className="mt-4 flex items-center gap-2.5 text-[12px] font-medium tracking-[0.28em] sm:text-[13px]"
          >
            <span className="h-[1px] w-5 opacity-45" style={{ backgroundColor: meta.accent }} />
            <span>{meta.index}</span>
            <span className="h-[1px] w-5 opacity-45" style={{ backgroundColor: meta.accent }} />
          </div>

          <div className="mt-2 font-serif-cn text-[28px] font-semibold tracking-[0.24em] text-ink sm:text-[36px]">
            {meta.title}
          </div>

          <span
            ref={lineRef}
            style={{ backgroundColor: meta.accent }}
            className="mt-3.5 block h-[1px] w-14 origin-center"
          />

          <p className="mt-3 text-[13px] tracking-[0.14em] text-ink-muted sm:text-[14px]">
            {meta.sub}
          </p>
        </div>
      </div>
    </div>
  );
}
