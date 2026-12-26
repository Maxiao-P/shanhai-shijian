import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Search, X } from 'lucide-react';
import { RecipeCard } from './RecipeCard';
import { CraftButton } from './CraftButton';
import { FortuneShakerIcon } from './ChineseIcons';
import type { CookwareScene } from '../utils/kitchenMeta';
import type { DifficultyLevel, MatchResult, Recipe } from '../types/recipe';

interface RecipeGalleryProps {
  results: MatchResult[];
  hasIngredientFilter: boolean;
  isFilteredView: boolean;
  difficulty: 'all' | DifficultyLevel;
  onSelectDifficulty: (d: 'all' | DifficultyLevel) => void;
  cookwareScene: CookwareScene;
  onSelectCookwareScene: (s: CookwareScene) => void;
  sortBy: 'default' | 'fastest';
  onSelectSortBy: (s: 'default' | 'fastest') => void;
  query: string;
  onQueryChange: (q: string) => void;
  savedIds: Set<string>;
  onOpenRecipe: (recipe: Recipe) => void;
  onToggleSave: (recipeId: string) => void;
  onResetAll: () => void;
  onOpenInspiration: () => void;
}

const DEFAULT_VISIBLE_COUNT = 16;

export function RecipeGallery({
  results,
  hasIngredientFilter,
  isFilteredView,
  difficulty,
  onSelectDifficulty,
  cookwareScene,
  onSelectCookwareScene,
  sortBy,
  onSelectSortBy,
  query,
  onQueryChange,
  savedIds,
  onOpenRecipe,
  onToggleSave,
  onResetAll,
  onOpenInspiration,
}: RecipeGalleryProps) {
  const [expandedAll, setExpandedAll] = useState(false);

  useEffect(() => {
    if (isFilteredView) setExpandedAll(false);
  }, [isFilteredView]);

  const showAll = isFilteredView || expandedAll || results.length <= DEFAULT_VISIBLE_COUNT;
  const visibleResults = showAll ? results : results.slice(0, DEFAULT_VISIBLE_COUNT);
  const hiddenCount = results.length - visibleResults.length;

  return (
    <section
      id="recipe-gallery"
      className="scroll-mt-16 pb-16 pt-2 sm:pb-24"
      aria-label="食谱画廊"
    >
      <div className="page-canvas px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
        {/* Clean Hairline Toolbar: compact single-strip on mobile, full row on xl */}
        <div className="mb-5 flex flex-col gap-2.5 sm:mb-8 sm:gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center justify-between gap-3 sm:hidden">
            <span className="text-[13px] text-ink-muted tabular-nums">
              {isFilteredView ? '命中' : '总目共'}{' '}
              <strong className="font-num text-[15px] font-semibold text-ink">{results.length}</strong> 道
            </span>
            <div className="flex shrink-0 items-center gap-2 text-[12.5px] text-ink-muted">
              <button
                type="button"
                onClick={() => onSelectSortBy('default')}
                className={`cursor-pointer ${sortBy === 'default' ? 'font-semibold text-ink' : ''}`}
              >
                默认
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => onSelectSortBy('fastest')}
                className={`cursor-pointer ${sortBy === 'fastest' ? 'font-semibold text-ink' : ''}`}
              >
                最短
              </button>
              {isFilteredView && (
                <button
                  type="button"
                  onClick={onResetAll}
                  className="ml-1.5 inline-flex items-center gap-0.5 text-cinnabar cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                  重置
                </button>
              )}
            </div>
          </div>

          <div className="mobile-fade-r flex items-center gap-2.5 overflow-x-auto no-scrollbar pr-6 sm:flex-wrap sm:gap-x-5 sm:gap-y-2.5 sm:overflow-visible sm:pr-0">
            <span className="hidden text-[13.5px] text-ink-muted tabular-nums sm:inline">
              {isFilteredView ? '命中' : '总目共'}{' '}
              <strong className="font-num text-[16px] font-semibold text-ink">{results.length}</strong> 道
            </span>

            {/* Fire difficulty */}
            <div className="flex shrink-0 items-center gap-3 text-[13px] sm:gap-3.5 sm:text-[13.5px]">
              {(
                [
                  { id: 'all', label: '全部火候' },
                  { id: '新手快手', label: '快手' },
                  { id: '家常经典', label: '经典' },
                  { id: '慢炖好味', label: '慢炖' },
                ] as const
              ).map((opt) => {
                const active = difficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectDifficulty(opt.id)}
                    className={`relative shrink-0 pb-1 transition-colors cursor-pointer ${
                      active
                        ? 'font-semibold text-ink'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {opt.label}
                    {active && (
                      <motion.span
                        layoutId="difficulty-ink-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-ink"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <span className="h-3 w-[1px] shrink-0 bg-ink/15" aria-hidden="true" />

            {/* Kitchen scene / cookware filter */}
            <div className="flex shrink-0 items-center gap-2 text-[12.5px] sm:text-[13px]">
              {(
                [
                  { id: 'all', label: '不限做法' },
                  { id: 'instant', label: '立刻能做' },
                  { id: 'steam', label: '免油烟蒸拌' },
                  { id: 'stew', label: '一锅炖煮' },
                ] as const
              ).map((opt) => {
                const active = cookwareScene === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectCookwareScene(opt.id)}
                    className={`relative h-7 shrink-0 overflow-hidden rounded-[2px] border px-2.5 transition-colors cursor-pointer ${
                      active
                        ? 'border-celadon text-[#F6F1E7] font-medium'
                        : 'border-ink/12 bg-transparent text-ink-secondary hover:border-ink/35 hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cookware-celadon-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 bg-celadon"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex h-9 flex-1 items-center border-b border-ink/15 md:hidden">
              <Search className="pointer-events-none h-3.5 w-3.5 text-ink-muted shrink-0" strokeWidth={1.5} />
              <input
                type="search"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="搜菜名或食材…"
                aria-label="搜索菜名或食材"
                className="w-full bg-transparent px-2 text-[13.5px] text-ink placeholder:text-ink-muted focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  className="text-ink-muted hover:text-ink cursor-pointer"
                  aria-label="清除搜索"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>

            <div className="hidden shrink-0 items-center gap-3 text-[13px] text-ink-muted sm:flex">
              {(
                [
                  { id: 'default', label: '默认排序' },
                  { id: 'fastest', label: '耗时最短' },
                ] as const
              ).map((opt) => {
                const active = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectSortBy(opt.id)}
                    className={`relative pb-0.5 transition-colors cursor-pointer ${
                      active ? 'font-semibold text-ink' : 'hover:text-ink'
                    }`}
                  >
                    {opt.label}
                    {active && (
                      <motion.span
                        layoutId="sort-ink-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-cinnabar"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {isFilteredView && (
              <button
                type="button"
                onClick={onResetAll}
                className="hidden shrink-0 items-center gap-1 text-xs text-cinnabar hover:underline cursor-pointer sm:inline-flex"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                重置
              </button>
            )}
          </div>
        </div>

        {/* Exhibition Gallery Grid: 2-col Mobile · 3-col Laptop · 4-col Widescreen/4K */}
        {results.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center border-t border-b border-ink/10 py-16 text-center"
          >
            <span className="seal-stamp-outline h-9 w-9 text-sm">空</span>
            <h3 className="mt-4 font-serif-cn text-base font-bold text-ink">
              暂未找到完全匹配的食谱
            </h3>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-secondary">
              可减少筛选条件，或摇一桌两菜一汤找些灵感。
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <CraftButton variant="ink" size="sm" onClick={onResetAll}>
                查看全部食谱
              </CraftButton>
              <CraftButton variant="seal" size="sm" onClick={onOpenInspiration}>
                <FortuneShakerIcon className="btn-arrow-glide btn-shaker-tilt h-3.5 w-3.5" strokeWidth={1.5} />
                <span>摇两菜一汤</span>
              </CraftButton>
            </div>
          </motion.div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-10 xl:grid-cols-4 xl:gap-x-8 xl:gap-y-11">
              {visibleResults.map((result) => (
                <RecipeCard
                  key={result.recipe.id}
                  result={result}
                  isSaved={savedIds.has(result.recipe.id)}
                  hasIngredientFilter={hasIngredientFilter}
                  onOpenRecipe={onOpenRecipe}
                  onToggleSave={onToggleSave}
                />
              ))}
            </div>

            {hiddenCount > 0 && (
              <div className="mt-10 flex flex-col items-center justify-center border-t border-ink/10 pt-8 sm:mt-14">
                <p className="mb-3 text-xs text-ink-muted tabular-nums">
                  已先呈现前 {visibleResults.length} 道代表菜谱 · 其余 {hiddenCount} 道收录于总目中
                </p>
                <CraftButton variant="ink" size="md" onClick={() => setExpandedAll(true)}>
                  展开其余 {hiddenCount} 道总目（共 {results.length} 道）
                </CraftButton>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
