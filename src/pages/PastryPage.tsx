import { VolumeCover } from '../components/VolumeCover';
import { memo, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { PASTRY_RECIPES } from '../data/recipes';
import { ThreadBookmarkIcon } from '../components/ChineseIcons';
import { DishImage } from '../components/DishImage';
import type { PastrySubCategory, Recipe } from '../types/recipe';

interface PastryPageProps {
  recipes?: Recipe[];
  savedIds: Set<string>;
  onOpenRecipe: (recipe: Recipe) => void;
  onToggleSave: (id: string) => void;
  onOpenStapleInspiration?: () => void;
}

const SUB_TABS: { id: 'all' | PastrySubCategory; label: string }[] = [
  { id: 'all', label: '全部面点' },
  { id: 'breakfast', label: '中式早餐' },
  { id: 'bake', label: '家庭烘焙' },
  { id: 'mantou', label: '馒头花卷' },
  { id: 'baozi', label: '鲜汁包子' },
  { id: 'wonton', label: '馄饨水饺' },
  { id: 'pancake', label: '烙饼手擀面' },
];

export const PastryPage = memo(function PastryPage({
  recipes = PASTRY_RECIPES,
  savedIds,
  onOpenRecipe,
  onToggleSave,
  onOpenStapleInspiration,
}: PastryPageProps) {
  const [flour, weigh] = useState(500),
    [style, pick] = useState(0);
  const [sub, setSub] = useState<'all' | PastrySubCategory>('all');

  const list = useMemo(() => {
    if (sub === 'all') return recipes;
    return recipes.filter((r) => r.pastryMeta?.subCategory === sub);
  }, [sub, recipes]);

  return (
    <div>
      <VolumeCover
        volume="pastry"
        primary={['摇一顿简餐', onOpenStapleInspiration ?? 'pastry-gallery']}
        secondary={['全部面点', 'pastry-gallery']}
      />
      <section className="v7 v-shell">
        <div className="v-cols">
          <div>
            <small>面点手记　／　换算</small>
            <h2>面水比例尺</h2>
            <div className="v-actions">
              {['暄软馒头', '鲜汁包子', '半烫烙饼'].map((s, i) => (
                <button aria-pressed={i === style} key={s} onClick={() => pick(i)}>
                  {s}
                </button>
              ))}
            </div>
            <div className="v-line">
              <label>
                面粉{' '}
                <input
                  aria-label="面粉克数"
                  type="number"
                  min={1}
                  max={5000}
                  style={{ width: 96 }}
                  value={flour || ''}
                  onChange={(e) => weigh(Math.max(0, Math.min(5000, +e.target.value)))}
                />{' '}
                克
              </label>
              <b>
                {style === 2 ? '80℃ 水' : '水'} {Math.round(flour * [0.52, 0.55, 190 / 300][style])} 毫升
              </b>
              {style !== 2 && <b>干酵母 {Math.round(flour / 10) / 10} 克</b>}
            </div>
            <p>
              {style === 2
                ? '热水边倒边搅成絮，放至不烫手再揉匀，盖好松弛后擀薄。'
                : '预留少量水，按面粉吸水性补足。盖好面团，等到体积接近两倍，手指蘸粉轻按，凹痕缓慢回弹即可。天冷时多留些发酵时间。'}
            </p>
          </div>
          <div>
            <small>早餐搭配　／　配一碗豆浆和当季鲜果</small>
            <div className="v-cols" style={{ marginTop: 20 }}>
              {recipes
                .filter((r) => r.pastryMeta?.subCategory === 'breakfast')
                .slice(0, 2)
                .map((r) => (
                  <button key={r.id} className="v-card" onClick={() => onOpenRecipe(r)}>
                    <img src={r.image} alt="" />
                    <b>{r.name}</b>
                    <small>{r.prepTime + r.cookTime} 分钟</small>
                  </button>
                ))}
            </div>
          </div>
        </div>
      </section>
      {/* Hairline Filter Bar & Borderless Gallery */}
      <section
        id="pastry-gallery"
        className="cover-target page-canvas px-4 pb-16 sm:px-6 sm:pb-24 lg:px-10 xl:px-14 2xl:px-16"
      >
        <div className="mobile-fade-r flex items-center gap-5 overflow-x-auto no-scrollbar border-t border-b border-ink/10 py-3 pr-6 lg:pr-0">
          {SUB_TABS.map((t) => {
            const active = sub === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSub(t.id)}
                className={`relative shrink-0 pb-1 text-[14px] sm:text-[14.5px] transition-colors cursor-pointer ${
                  active ? 'font-serif-cn font-bold text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.id === 'all' ? `${t.label} ${recipes.length}` : t.label}
                {active && (
                  <motion.span
                    layoutId="pastry-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-[-13px] h-[1.5px] bg-[var(--pastry-accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-7 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:mt-9 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-10 xl:grid-cols-4 xl:gap-x-8 xl:gap-y-11">
          {list.map((recipe) => {
            const isSaved = savedIds.has(recipe.id);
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
                    <h3 className="truncate font-serif-cn text-[15.5px] font-semibold text-ink group-hover:text-[var(--pastry-accent)] transition-colors sm:text-[17.5px]">
                      {recipe.name}
                    </h3>
                    <span className="shrink-0 font-num text-[12.5px] text-ink-muted tabular-nums">
                      {recipe.prepTime + recipe.cookTime}′
                    </span>
                  </div>
                  {recipe.pastryMeta && (
                    <p className="mt-1 line-clamp-1 text-[12px] text-[var(--pastry-accent)] sm:text-[12.5px]">
                      {recipe.pastryMeta.doughType} · {recipe.pastryMeta.ratioNote}
                    </p>
                  )}
                  <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-secondary sm:text-[13.5px]">
                    {recipe.summary}
                  </p>
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
});
