import { VolumeCover } from './VolumeCover';
import { HOT_INGREDIENTS } from '../data/ingredients';
interface HeroScrollProps {
  children: React.ReactNode;
  onOpenInspiration: () => void;
  onQuickPickIngredient: (ingredientId: string) => void;
  onJumpToCabinet: () => void;
  onSelectSoups: () => void;
  totalSoups: number;
  onWellness: () => void;
}
export function HeroScroll({
  children,
  onOpenInspiration,
  onQuickPickIngredient,
  onJumpToCabinet,
  onSelectSoups,
  totalSoups,
  onWellness,
}: HeroScrollProps) {
  return (
    <>
      <VolumeCover
        volume="home"
        primary={['摇两菜一汤', onOpenInspiration]}
        secondary={['按食材找菜', onJumpToCabinet]}
      />
      {children}
      <div className="cover-strip flex flex-col gap-3 border-b border-ink/15 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="hidden shrink-0 sm:inline text-sm">冰箱常备</span>
          <div className="mobile-fade-r flex items-center gap-4 overflow-x-auto no-scrollbar pr-6 sm:gap-5 lg:pr-0">
            {HOT_INGREDIENTS.map((ing) => (
              <button
                key={ing.id}
                type="button"
                onClick={() => onQuickPickIngredient(ing.id)}
                className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] text-ink-secondary transition-colors hover:text-cinnabar cursor-pointer sm:text-[14px]"
              >
                <img
                  src={ing.image}
                  alt={ing.name}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                  className="h-5 w-5 rounded-full object-cover bg-xuan-warm"
                />
                <span>{ing.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 border-t border-ink/10 pt-2 xl:border-0 xl:pt-0">
          <button className="cursor-pointer min-h-11 text-sm text-ink-secondary" onClick={onSelectSoups}>
            {totalSoups} 道靓汤 →
          </button>
          <button
            className="cursor-pointer min-h-11 text-sm font-semibold text-celadon-deep"
            onClick={onWellness}
          >
            颐养食笺 · 给爸妈排餐 →
          </button>
        </div>
      </div>
    </>
  );
}
