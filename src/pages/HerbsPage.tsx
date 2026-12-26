import { Topics, culinary } from '../components/Topics';
import { VolumeCover } from '../components/VolumeCover';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, X } from 'lucide-react';
import { HERB_CATEGORIES, HERB_MAP, HERBS } from '../data/herbs';
import { ALL_RECIPES, HERBAL_RECIPES } from '../data/recipes';
import { HerbNatureBadge, ThreadBookmarkIcon } from '../components/ChineseIcons';
import { DishImage } from '../components/DishImage';
import type { HerbCategory, HerbalSubCategory, Recipe } from '../types/recipe';

interface HerbsPageProps {
  topic: string;
  clearTopic: () => void;
  allRecipes?: Recipe[];
  herbalRecipes?: Recipe[];
  initialHerbId?: string | null;
  onClearInitialHerb?: () => void;
  onScrollToElement?: (id: string) => void;
  savedIds: Set<string>;
  onOpenRecipe: (recipe: Recipe) => void;
  onToggleSave: (id: string) => void;
}

export const HerbsPage = memo(function HerbsPage({
  topic,
  clearTopic,
  allRecipes = ALL_RECIPES,
  herbalRecipes = HERBAL_RECIPES,
  initialHerbId,
  onClearInitialHerb,
  onScrollToElement,
  savedIds,
  onOpenRecipe,
  onToggleSave,
}: HerbsPageProps) {
  const [herbCat, setHerbCat] = useState<'all' | HerbCategory>('all');
  const [selectedHerbId, setSelectedHerbId] = useState<string | null>(initialHerbId ?? null);
  const [recipeType, setRecipeType] = useState<'all' | HerbalSubCategory>('all');
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!initialHerbId) return;
    setSelectedHerbId(initialHerbId);

    setHerbCat('all');
    onClearInitialHerb?.();
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      scrollTimerRef.current = null;
      if (onScrollToElement) onScrollToElement('herb-detail-panel');
      else
        document.getElementById('herb-detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 520);
  }, [initialHerbId, onClearInitialHerb, onScrollToElement]);

  const herbRecipeCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of allRecipes) {
      for (const hid of new Set(r.herbIds ?? [])) {
        map.set(hid, (map.get(hid) ?? 0) + 1);
      }
    }
    return map;
  }, [allRecipes]);

  const visibleHerbs = useMemo(() => {
    return HERBS.filter((h) => {
      if (herbCat !== 'all' && h.category !== herbCat) return false;
      return true;
    });
  }, [herbCat]);

  const selectedHerb = selectedHerbId ? (HERB_MAP.get(selectedHerbId) ?? null) : null;

  const displayedRecipes = useMemo(() => {
    if (selectedHerbId) {
      return allRecipes.filter((r) => (r.herbIds ?? []).includes(selectedHerbId));
    }

    if (recipeType === 'all') return herbalRecipes;
    return herbalRecipes.filter((r) => r.herbalSubCategory === recipeType);
  }, [selectedHerbId, recipeType, allRecipes, herbalRecipes]);

  const quickHerbs = useMemo(
    () =>
      ['huangqi', 'fuling', 'hongzao', 'chenpi']
        .map((id) => HERB_MAP.get(id))
        .filter((h): h is NonNullable<typeof h> => Boolean(h)),
    [],
  );

  return (
    <div>
      <VolumeCover
        volume="herbs"
        primary={['翻阅本草图鉴', 'herbs-atlas']}
        secondary={['药膳茶饮', 'herbs-recipes']}
      />
      <Topics recipes={allRecipes} open={onOpenRecipe} initial={topic} clear={clearTopic} />
      <div className="cover-strip">
        {quickHerbs.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {quickHerbs.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  setHerbCat('all');
                  setSelectedHerbId(h.id);
                  setTimeout(() => {
                    if (onScrollToElement) onScrollToElement('herb-detail-panel');
                    else
                      document
                        .getElementById('herb-detail-panel')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 100);
                }}
                className="group flex items-center gap-2.5 rounded-[2px] border border-ink/10 bg-silk/70 p-2 text-left transition-colors hover:border-[var(--herb-accent)] cursor-pointer"
              >
                <img
                  src={h.image}
                  alt={h.name}
                  className="h-9 w-9 shrink-0 rounded-[2px] object-cover bg-xuan-warm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-serif-cn text-[13.5px] font-semibold text-ink group-hover:text-[var(--herb-accent-text)]">
                      {h.name}
                    </span>
                    <HerbNatureBadge nature={h.nature} />
                  </div>
                  <div className="truncate text-[12px] text-ink-muted">{culinary(h.id)}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--herb-accent-text)]/85">
          仅供药食同源日常参考，非医疗处方；孕期与服药人群请先遵医嘱。
        </p>
      </div>
      {/* 24 Herb Visual Atlas */}
      <section
        id="herbs-atlas"
        className="cover-target page-canvas px-4 pb-16 sm:px-6 sm:pb-24 lg:px-10 xl:px-14 2xl:px-16"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-ink/10 pt-7 sm:pt-9">
          <div>
            <h2 className="font-serif-cn text-[20px] font-semibold tracking-[0.14em] text-ink sm:text-[22px]">
              二十四味本草图鉴
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              传统分类供文化参考。仅使用正规食品原料，儿童、孕哺期与用药人群请先咨询专业人员。
            </p>
          </div>
          {(selectedHerbId || herbCat !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSelectedHerbId(null);
                setHerbCat('all');
              }}
              className="inline-flex items-center gap-1 text-xs text-cinnabar hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
              重置筛选
            </button>
          )}
        </div>

        <div className="mobile-fade-r mt-3 flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-ink/10 pb-2.5 pr-6 text-[14px] lg:pr-0">
          <button
            type="button"
            onClick={() => setHerbCat('all')}
            className={`shrink-0 pb-0.5 cursor-pointer ${
              herbCat === 'all'
                ? 'border-b border-ink font-semibold text-ink'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            全部 {HERBS.length}
          </button>
          {HERB_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setHerbCat(c.id)}
              className={`shrink-0 pb-0.5 cursor-pointer ${
                herbCat === c.id
                  ? 'border-b border-ink font-semibold text-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Clean Unboxed Herb Atlas Grid */}
        <div className="mt-6 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-6 2xl:grid-cols-8 sm:gap-x-5">
          {visibleHerbs.map((herb) => {
            const active = selectedHerbId === herb.id;
            const cnt = herbRecipeCounts.get(herb.id) ?? 0;
            return (
              <button
                key={herb.id}
                type="button"
                onClick={() => setSelectedHerbId((prev) => (prev === herb.id ? null : herb.id))}
                className="group flex flex-col text-left transition-transform duration-150 active:scale-[0.97] cursor-pointer"
              >
                <div
                  className={`aspect-square w-full overflow-hidden rounded-[2px] bg-xuan-warm/60 transition-[box-shadow,border-color] duration-150 ${
                    active ? 'ring-2 ring-[var(--herb-accent)] ring-offset-2 ring-offset-xuan' : ''
                  }`}
                >
                  <img
                    src={herb.image}
                    alt={herb.name}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.opacity = '0';
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <span
                    className={`font-serif-cn text-[14.5px] font-semibold sm:text-[15.5px] ${active ? 'text-[var(--herb-accent-text)]' : 'text-ink'}`}
                  >
                    {herb.name}
                  </span>
                  <HerbNatureBadge nature={herb.nature} />
                </div>
                <div className="mt-0.5 truncate text-[12px] text-ink-muted sm:text-[12.5px]">
                  {culinary(herb.id)} · {cnt} 方
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Herb Biography (Hairline Split, No Nested Boxes) */}
        <AnimatePresence>
          {selectedHerb && (
            <motion.div
              id="herb-detail-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-8 grid grid-cols-1 gap-6 border-t border-b border-[var(--herb-accent)]/30 py-6 md:grid-cols-12"
            >
              <div className="md:col-span-3">
                <div className="aspect-square max-w-[200px] overflow-hidden rounded-[2px] bg-xuan-warm/60">
                  <img
                    src={selectedHerb.image}
                    alt={selectedHerb.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="md:col-span-9">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-serif-cn text-xl font-bold text-ink">{selectedHerb.name}</h3>
                      <HerbNatureBadge nature={selectedHerb.nature} />
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      性味：{selectedHerb.flavor} · 归经：{selectedHerb.meridians.join('、')}经
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedHerbId(null)}
                    aria-label="收起本草详卡"
                    className="flex h-8 w-8 items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>

                <p className="mt-3 text-xs font-medium text-[var(--herb-accent-text)]">
                  传统记载（非临床疗效） · {selectedHerb.benefits.slice(0, 2).join(' · ')}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-ink/10 pt-4 text-xs sm:grid-cols-2">
                  <div>
                    <div className="font-semibold text-ink">厨房搭配</div>
                    <p className="mt-1 leading-relaxed text-ink-secondary">{culinary(selectedHerb.id)}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-cinnabar-deep">注意事项</div>
                    <p className="mt-1 leading-relaxed text-ink-secondary">
                      {selectedHerb.caution}
                      {selectedHerb.id === 'danggui' && (
                        <a
                          href="https://zwfw.nhc.gov.cn/kzx/tzgg/qt_235/202001/t20200106_1452.html"
                          className="underline"
                        >
                          {' '}
                          国家卫健委公告 · 当归仅作香辛料和调味品
                        </a>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Herbal Recipes Showcase */}
        <div id="herbs-recipes" className="cover-target mt-12 border-t border-ink/10 pt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-serif-cn text-[18px] font-semibold tracking-[0.12em] text-ink sm:text-[20px]">
              {selectedHerb
                ? `含「${selectedHerb.name}」的食方 (${displayedRecipes.length})`
                : '本草药膳与四季茶饮'}
            </h2>

            {!selectedHerb && (
              <div className="flex items-center gap-4 text-[12.5px]">
                {(
                  [
                    { id: 'all', label: '全部' },
                    { id: 'soup', label: '靓汤' },
                    { id: 'dish', label: '药膳菜粥' },
                    { id: 'tea', label: '茶饮' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setRecipeType(t.id)}
                    className={`pb-0.5 cursor-pointer ${
                      recipeType === t.id
                        ? 'border-b border-[var(--herb-accent)] font-semibold text-[var(--herb-accent-text)]'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-10 xl:grid-cols-4 xl:gap-x-8 xl:gap-y-11">
            {displayedRecipes.map((recipe) => {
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
                      <h3 className="truncate font-serif-cn text-[15.5px] font-semibold text-ink group-hover:text-[var(--herb-accent-text)] transition-colors sm:text-[17.5px]">
                        {recipe.name}
                      </h3>
                      <span className="shrink-0 text-[12px] text-[var(--herb-accent-text)]/85 tabular-nums sm:text-[12.5px]">
                        {recipe.subTag} ·{' '}
                        <span className="font-num">{recipe.prepTime + recipe.cookTime}′</span>
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-ink-secondary sm:text-[13.5px]">
                      {recipe.summary}
                    </p>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
});
