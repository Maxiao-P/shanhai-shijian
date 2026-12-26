import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.45,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
  ...props,
});

/** 卷一 · 砂锅瓦罐 (Home Cooking & Soups) */
export function ClayPotIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 10h14v4a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-4Z" />
      <path d="M3 10h2M19 10h2" />
      <path d="M8 10c0-1.7 1.8-3 4-3s4 1.3 4 3" />
      <path d="M11 7h2" />
      <path d="M9.5 4.2c-.3-.7.3-1.3.7-1.7M14 4.2c-.3-.7.3-1.3.7-1.7" />
    </svg>
  );
}

/** 卷二 · 竹蒸笼 (Chinese Steamed Pastry) */
export function BambooSteamerIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="4" y="10" width="16" height="5" rx="1.2" />
      <rect x="4" y="15" width="16" height="4.5" rx="1.2" />
      <path d="M5 10c1.4-2.4 4-3.5 7-3.5s5.6 1.1 7 3.5" />
      <path d="M10.5 6.5h3" />
      <path d="M8 12.5h.01M12 12.5h.01M16 12.5h.01" />
    </svg>
  );
}

/** 卷三 · 青竹衡叶 (Light Fitness & Nutrition) */
export function BambooLeafIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M18.5 5.5c-5.8-.5-11.2 2.4-12.5 8.5-.4 1.8-.3 3.5.3 4.8 1.3.6 3 .7 4.8.3 6.1-1.3 9-6.7 8.5-12.5l-1.1-1.1Z" />
      <path d="M6.3 18.8 14 11" />
      <path d="M10.5 14.5h3M11.5 11.5v2.5" />
    </svg>
  );
}

/** 卷四 · 铜药碾与本草叶 (Medicinal Herbs & Wellness) */
export function HerbMortarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 12h14l-1.2 3.8A5.5 5.5 0 0 1 12.5 19.5h-1a5.5 5.5 0 0 1-5.3-3.7L5 12Z" />
      <path d="M9 19.5h6" />
      <path d="M15.5 12 18.8 6.2" />
      <path d="M10.5 9.2c-1.8-.2-3-1.4-3-3.2 1.9 0 3.2 1.2 3 3.2Z" />
      <path d="M10.5 9.2V12" />
    </svg>
  );
}

/** 宋式竹签筒 (Bamboo Fortune Shaker) */
export function FortuneShakerIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7.5 10.5h9l-1 9a1.8 1.8 0 0 1-1.8 1.5h-3.4a1.8 1.8 0 0 1-1.8-1.5l-1-9Z" />
      <path d="M7.8 14.5h8.4" />
      <path d="M9.5 10.5 8.2 4.2M12 10.5V3M14.5 10.5l1.3-5.8" />
    </svg>
  );
}

/** 二十四节气日晷 (24 Solar Terms Dial) */
export function SolarDialIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2" />
      <path d="M12 10V6.8M13.5 13.5l2.3 2.3" />
    </svg>
  );
}

/** 竹编菜篮 (Woven Shopping Basket) */
export function WovenBasketIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4.5 10.5h15l-1.3 8a2 2 0 0 1-2 1.7H7.8a2 2 0 0 1-2-1.7l-1.3-8Z" />
      <path d="M8 10.5C8 6.8 9.8 4.5 12 4.5s4 2.3 4 6" />
      <path d="M5.4 14.5h13.2M9.5 10.5l.6 9.7M14.5 10.5l-.6 9.7" />
    </svg>
  );
}

/** 线装书签 (Thread-bound Bookmark) */
export function ThreadBookmarkIcon({ filled, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(props)} fill={filled ? 'currentColor' : 'none'}>
      <path d="M7 4.2a1.2 1.2 0 0 1 1.2-1.2h7.6A1.2 1.2 0 0 1 17 4.2V20l-5-3.4L7 20V4.2Z" />
      <path d="M9.5 7.5h5" stroke={filled ? '#F6F1E7' : 'currentColor'} />
    </svg>
  );
}

/** 古磬 (Bronze Chime Bell) */
export function BronzeChimeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4.5 6.5h15M12 6.5v3" />
      <path d="M5.5 17.5 8.5 10h7l3 7.5L12 15.2l-6.5 2.3Z" />
    </svg>
  );
}

/** 三阶火候印记 (Fire Level: 1=文火 2=中火 3=武火) */
export function FireLevelIcon({ level = 2, ...props }: IconProps & { level?: 1 | 2 | 3 }) {
  return (
    <svg {...base(props)}>
      <path d="M12 20c3.6 0 6-2.5 6-5.7 0-2.6-1.7-4.5-3.2-6-.2 1.6-1.2 2.4-2.1 2.4.5-2.6-.7-5.1-2.7-6.7 0 2.6-1.2 4.1-2.6 5.6C6.4 10.7 6 12.4 6 14.3 6 17.5 8.4 20 12 20Z" />
      {level >= 2 && <path d="M12 17.5c1.3 0 2.2-.9 2.2-2.2 0-1.1-.8-1.9-1.5-2.6-.1.8-.6 1.2-1.1 1.2-.5 0-1.1-.5-1.1-1.3-.5.7-.7 1.7-.7 2.7 0 1.3.9 2.2 2.2 2.2Z" />}
    </svg>
  );
}

/** 食材柜六类原创细线图标 */
export function MeatCutIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M14.5 5.5c3 0 5.5 2.5 5.5 5.8 0 4.2-4 7.7-8.7 7.7-3.4 0-6.3-1.8-6.3-4.8 0-3.5 3.8-8.7 9.5-8.7Z" />
      <circle cx="14.2" cy="10.8" r="2.2" />
    </svg>
  );
}

export function RiverFishIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4.5 12c2.5-4 6.5-5.5 10.5-3.5L19.5 6v12l-4.5-2.5c-4 2-8 .5-10.5-3.5Z" />
      <circle cx="9.2" cy="11.2" r="0.8" fill="currentColor" stroke="none" />
      <path d="M12 9.5c-.7 1.5-.7 3.5 0 5" />
    </svg>
  );
}

export function LotusVegIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="7.2" />
      <circle cx="12" cy="8.2" r="1.2" />
      <circle cx="15.3" cy="10.2" r="1.2" />
      <circle cx="14.1" cy="14.5" r="1.2" />
      <circle cx="9.9" cy="14.5" r="1.2" />
      <circle cx="8.7" cy="10.2" r="1.2" />
      <circle cx="12" cy="11.8" r="0.9" />
    </svg>
  );
}

export function ForestMushroomIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4.8 13c0-4.2 3.2-7.5 7.2-7.5s7.2 3.3 7.2 7.5H4.8Z" />
      <path d="M9.5 13v5a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-5" />
      <path d="M9.2 9.3c.6-.7 1.4-1.1 2.3-1.2" />
    </svg>
  );
}

export function WheatGrainIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 20.5V6" />
      <path d="M12 8.5c-2.2 0-3.5-1.5-3.5-3.5 2 0 3.5 1.3 3.5 3.5ZM12 8.5c2.2 0 3.5-1.5 3.5-3.5-2 0-3.5 1.3-3.5 3.5Z" />
      <path d="M12 13c-2.4 0-4-1.6-4-3.8 2.2 0 4 1.5 4 3.8ZM12 13c2.4 0 4-1.6 4-3.8-2.2 0-4 1.5-4 3.8Z" />
      <path d="M12 17.2c-2.2 0-3.6-1.5-3.6-3.5 2 0 3.6 1.4 3.6 3.5ZM12 17.2c2.2 0 3.6-1.5 3.6-3.5-2 0-3.6 1.4-3.6 3.5Z" />
    </svg>
  );
}

export function SpiceStarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3.5 13.8 9l5.7.6-4.5 3.6 1.5 5.6-4.5-3.4-4.5 3.4 1.5-5.6-4.5-3.6 5.7-.6L12 3.5Z" />
      <circle cx="12" cy="12" r="1.4" />
    </svg>
  );
}

/** 药材本草四气徽章 */
export function HerbNatureBadge({ nature }: { nature: '寒' | '凉' | '平' | '温' | '热' }) {
  const styles: Record<typeof nature, string> = {
    寒: 'bg-sky-500/15 text-sky-800 dark:text-sky-200',
    凉: 'bg-celadon-soft text-celadon-deep',
    平: 'bg-xuan-warm text-ink-secondary',
    温: 'bg-amber-soft text-[var(--herb-accent-text)]',
    热: 'bg-cinnabar-soft text-cinnabar-deep',
  };
  return (
    <span
      className={`inline-flex h-5 items-center rounded-full px-2 font-serif-cn text-[10px] font-semibold ${styles[nature]}`}
    >
      性{nature}
    </span>
  );
}

/** 东方茶盏（养生茶饮标识） */
export function TeaCupIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5.5 10h11.5v4.5a5.5 5.5 0 0 1-5.5 5.5H11a5.5 5.5 0 0 1-5.5-5.5V10Z" />
      <path d="M17 11.5h1.6a2.2 2.2 0 0 1 0 4.4H17" />
      <path d="M9 6.8c-.4-.8.4-1.6.8-2.2M13 6.8c-.4-.8.4-1.6.8-2.2" />
    </svg>
  );
}
