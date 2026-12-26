import { DailyMenu } from '../components/DailyMenu';
import type { FitnessGoalTag, Recipe } from '../types/recipe';
import { VolumeCover } from '../components/VolumeCover';
import { memo, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ThreadBookmarkIcon } from '../components/ChineseIcons';
import { DishImage } from '../components/DishImage';
interface FitnessPageProps {
  recipes: Recipe[];
  savedIds: Set<string>;
  onOpenRecipe: (r: Recipe) => void;
  onToggleSave: (id: string) => void;
}
const GOAL_FILTERS: { id: 'all' | FitnessGoalTag; label: string }[] = [
  { id: 'all', label: '全部轻膳' },
  { id: 'fat-loss', label: '减脂低卡' },
  { id: 'high-protein', label: '增肌高蛋白' },
  { id: 'post-workout', label: '练后快补' },
  { id: 'light-dinner', label: '晚间轻负担' },
];

export const FitnessPage = memo(function FitnessPage({
  recipes,
  savedIds,
  onOpenRecipe,
  onToggleSave,
}: FitnessPageProps) {
  const [filter, setFilter] = useState<'all' | FitnessGoalTag>('all');
  const list = useMemo(
    () => recipes.filter((r) => filter === 'all' || r.nutrition?.goalTags.includes(filter)),
    [recipes, filter],
  );
  return (
    <div>
      <VolumeCover
        volume="fitness"
        primary={['查看一日三餐', 'fitness-plan']}
        secondary={['全部轻膳', 'fitness-gallery']}
      />
      <DailyMenu kind="fitness" recipes={recipes} open={onOpenRecipe} />
      {/* Filter & Borderless Gallery */}
      <section
        id="fitness-gallery"
        className="cover-target page-canvas px-4 pb-16 pt-10 sm:px-6 sm:pb-24 lg:px-10 xl:px-14 2xl:px-16"
      >
        <div className="mobile-fade-r flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-ink/10 pb-3 pr-6 lg:pr-0">
          {GOAL_FILTERS.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`relative shrink-0 pb-1 text-[14px] sm:text-[14.5px] transition-colors cursor-pointer ${
                  active ? 'font-serif-cn font-bold text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.label}
                {active && (
                  <motion.span
                    layoutId="fitness-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-[-13px] h-[1.5px] bg-celadon"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-7 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:mt-9 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-10 xl:grid-cols-4 xl:gap-x-8 xl:gap-y-11">
          {list.map((recipe) => {
            const isSaved = savedIds.has(recipe.id);
            const n = recipe.nutrition;
            const sum = n ? Math.max(n.protein + n.carbs + n.fat, 1) : 1;
            return (
              <article key={recipe.id} className="recipe-card cv-card group relative flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenRecipe(recipe)}
                  className="block aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-xuan-warm text-left cursor-pointer"
                >
                  <DishImage
                    src={recipe.image}
                    alt={recipe.name}
                    label={recipe.name}
                    loading="lazy"
                    className="recipe-card-img h-full w-full object-cover"
                  />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(recipe.id);
                  }}
                  aria-label={isSaved ? `取消收藏 ${recipe.name}` : `收藏 ${recipe.name}`}
                  className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full transition-colors active:scale-90 cursor-pointer ${
                    isSaved
                      ? 'bg-cinnabar text-[#F6F1E7]'
                      : 'bg-[#181715]/55 text-[#F6F1E7] hover:bg-[#181715]/75'
                  }`}
                >
                  <ThreadBookmarkIcon className="h-3.5 w-3.5" strokeWidth={1.6} filled={isSaved} />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenRecipe(recipe)}
                  className="mt-2.5 flex flex-1 flex-col text-left sm:mt-3 cursor-pointer"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="truncate font-serif-cn text-[15.5px] font-semibold text-ink group-hover:text-celadon-deep transition-colors sm:text-[17.5px]">
                      {recipe.name}
                    </h3>
                    {n && (
                      <span className="shrink-0 font-num text-[12.5px] font-medium text-celadon-deep tabular-nums">
                        {n.calories} kcal
                      </span>
                    )}
                  </div>
                  {n && (
                    <div className="mt-1.5">
                      <div className="flex h-[2px] w-full overflow-hidden bg-ink/8">
                        <div style={{ width: `${(n.protein / sum) * 100}%` }} className="bg-celadon" />
                        <div style={{ width: `${(n.carbs / sum) * 100}%` }} className="bg-amber-broth" />
                        <div style={{ width: `${(n.fat / sum) * 100}%` }} className="bg-cinnabar/70" />
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[12px] text-ink-muted tabular-nums sm:text-[12.5px]">
                        <span>
                          蛋 {n.protein}g · 碳 {n.carbs}g · 脂 {n.fat}g
                        </span>
                        <span className="hidden sm:inline">{recipe.prepTime + recipe.cookTime}′</span>
                      </div>
                    </div>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
});
