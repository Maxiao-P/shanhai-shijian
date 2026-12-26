import { SheetHandle } from './SheetHandle';
import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../types/family';
import '../styles/v7.css';
import { DesktopControls } from '../desktop/Controls';
export type DisplayPreferences = { size: number; theme: ThemeMode | 'auto'; quiet: boolean; awake: boolean };
export function getDisplay(): DisplayPreferences {
  const fallback = {
    size: localStorage.getItem('wy-large') === '1' ? 18 : 16,
    theme: localStorage.getItem('shanhai_theme_v3') === 'dark' ? 'dark' : 'light',
    quiet: false,
    awake: true,
  } as DisplayPreferences;
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem('sj-display') || '{}') };
  } catch {
    return fallback;
  }
}
export const settings = () => (document.querySelector('#reading') as HTMLDialogElement)?.showModal();
export function Reading({ apply }: { apply: (t: ThemeMode, quiet: boolean) => void }) {
  const [p, set] = useState(getDisplay);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme:dark)');
    function update() {
      apply(p.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : p.theme, p.quiet);
    }
    update();
    document.documentElement.style.setProperty('--reader', p.size + 'px');
    document.documentElement.dataset.size = String(p.size);
    document.documentElement.classList.toggle('quiet', p.quiet);
    localStorage.setItem('sj-display', JSON.stringify(p));
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [p, apply]);
  return (
    <dialog
      id="reading"
      data-lenis-prevent
      ref={dialog}
      className="v7 sheet"
      aria-label="阅读与显示"
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <SheetHandle close={() => dialog.current?.close()} />
      <div>
        <div className="v-row">
          <h2>阅读与显示</h2>
          <button onClick={() => dialog.current?.close()}>完成</button>
        </div>
        {(
          [
            ['size', '字号', { 标准: 16, 较大: 18, 特大: 22 }],
            ['theme', '外观', { 浅色: 'light', 深色: 'dark', 跟随系统: 'auto' }],
            ['quiet', '动态效果', { 跟随系统: false, 减少: true }],
            ['awake', '下厨常亮', { 开: true, 关: false }],
          ] as const
        ).map(([field, title, options]) => (
          <div key={field} className="v-line">
            <b>{title}</b>
            {Object.entries(options).map(([label, value]) => (
              <button
                key={label}
                aria-pressed={p[field] === value}
                onClick={() => set({ ...p, [field]: value })}
              >
                {label}
              </button>
            ))}
          </div>
        ))}
        <p className="v-paper">试读 · 小火慢炖，等米粒开花再放南瓜。</p>
        {import.meta.env.MODE === 'desktop' && <DesktopControls />}
      </div>
    </dialog>
  );
}
