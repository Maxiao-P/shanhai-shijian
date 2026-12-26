import { motion } from 'motion/react';
import type { FlavorProfile } from '../types/recipe';

interface FlavorBarsProps {
  profile: FlavorProfile;
  compact?: boolean;
  tone?: 'light' | 'dark';
}

const AXES: { key: keyof FlavorProfile; label: string; color: string }[] = [
  { key: 'umami', label: '鲜', color: '#587874' },
  { key: 'savory', label: '咸', color: '#A6762F' },
  { key: 'sweet', label: '甜', color: '#C28A52' },
  { key: 'sour', label: '酸', color: '#7D9566' },
  { key: 'spicy', label: '辣', color: '#B33A2B' },
  { key: 'numbing', label: '麻', color: '#6E4B42' },
];

export function FlavorBars({ profile, compact = false, tone = 'light' }: FlavorBarsProps) {
  const trackBg = tone === 'dark' ? 'bg-white/10' : 'bg-ink/8';
  const labelColor = tone === 'dark' ? 'text-[#F6F1E7]/75' : 'text-ink-secondary';
  const numColor = tone === 'dark' ? 'text-[#F6F1E7]/60' : 'text-ink-muted';

  return (
    <div className={compact ? 'grid grid-cols-3 gap-x-4 gap-y-2' : 'grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3'}>
      {AXES.map((axis, idx) => {
        const value = profile[axis.key];
        const ratio = Math.max(0, Math.min(1, value / 5));
        return (
          <div key={axis.key} className="flex items-center gap-2">
            <span className={`font-serif-cn text-xs font-semibold w-4 shrink-0 ${labelColor}`}>
              {axis.label}
            </span>
            <div className={`relative h-1.5 flex-1 overflow-hidden rounded-full ${trackBg}`}>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: ratio }}
                transition={{ duration: 0.42, delay: idx * 0.035, ease: [0.23, 1, 0.32, 1] }}
                className="h-full w-full origin-left rounded-full will-change-transform"
                style={{ backgroundColor: axis.color }}
              />
            </div>
            <span className={`font-num text-xs w-3 text-right shrink-0 ${numColor}`}>{value}</span>
          </div>
        );
      })}
    </div>
  );
}
