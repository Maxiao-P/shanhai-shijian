import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { DishImage } from './DishImage';
import { resolveSolarRecipes, getCurrentSolarTerm, SOLAR_TERMS, type SolarTermInfo } from '../utils/solarTerm';
import type { Recipe } from '../types/recipe';

interface SolarTermStripProps {
  recipeMap: Map<string, Recipe>;
  onOpenRecipe: (recipe: Recipe) => void;
}

const SEASONS: { key: SolarTermInfo['seasonTone']; label: string }[] = [
  { key: 'spring', label: '春' },
  { key: 'summer', label: '夏' },
  { key: 'autumn', label: '秋' },
  { key: 'winter', label: '冬' },
];

export function SolarTermStrip({ recipeMap, onOpenRecipe }: SolarTermStripProps) {
  const currentTerm = getCurrentSolarTerm();
  const [selectedName, setSelectedName] = useState<string>(currentTerm.name);
  const [atlasOpen, setAtlasOpen] = useState(false);

  const activeTerm = SOLAR_TERMS.find((t) => t.name === selectedName) ?? currentTerm;
  const picks = resolveSolarRecipes(activeTerm, recipeMap);
  const isTodayTerm = activeTerm.name === currentTerm.name;

  return (
    <section
      id="solar-strip"
      className="band-xuan-warm scroll-mt-16 py-6 sm:py-12 xl:py-14"
      aria-label="二十四节气时令当吃"
    >
      <div className="page-canvas px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
        {/* Compact header on < xl viewports */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 xl:hidden">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="font-serif-cn text-[20px] font-semibold tracking-[0.12em] text-ink sm:text-[22px]">
              {isTodayTerm ? `时令 · ${activeTerm.name}` : `节气览胜 · ${activeTerm.name}`}
            </h2>
            <span className="text-[13px] text-ink-muted sm:text-[13.5px]">
              {activeTerm.poem} · {activeTerm.dietNote}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAtlasOpen((o) => !o)}
            className="inline-flex items-center gap-1 border-b border-ink/25 pb-0.5 text-xs text-ink-secondary hover:border-cinnabar hover:text-cinnabar transition-colors cursor-pointer"
          >
            二十四节气图鉴
            {atlasOpen ? <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} /> : <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />}
          </button>
        </div>

        {/* Widescreen editorial split: Left seasonal colophon + Right 3 plates */}
        <div className="xl:grid xl:grid-cols-12 xl:items-stretch xl:gap-9">
          <div className="hidden xl:col-span-3 xl:flex xl:flex-col xl:justify-between xl:border-r xl:border-ink/10 xl:pr-8">
            <div>
              <div className="flex items-center gap-2">
                <span className="seal-stamp h-5 w-5 text-[10px]">
                  {SEASONS.find((s) => s.key === activeTerm.seasonTone)?.label ?? '令'}
                </span>
                <span className="text-[12.5px] font-medium tracking-[0.2em] text-ink-muted">
                  {isTodayTerm ? '当下节气' : '节气览胜'}
                </span>
              </div>
              <h2 className="mt-4 font-serif-cn text-[32px] font-semibold tracking-[0.14em] text-ink">
                {activeTerm.name}
              </h2>
              <p className="mt-3 font-serif-cn text-[15.5px] leading-[1.9] text-ink-secondary">
                {activeTerm.poem}
              </p>
              <p className="mt-3 text-[13.5px] leading-[1.8] text-ink-muted">
                {activeTerm.dietNote}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-ink/10">
              <button
                type="button"
                onClick={() => setAtlasOpen((o) => !o)}
                className="link-craft inline-flex items-center gap-1.5 text-xs text-ink-secondary cursor-pointer"
              >
                <span>{atlasOpen ? '收起节气图鉴' : '展开二十四节气图鉴'}</span>
                {atlasOpen ? <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} /> : <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />}
              </button>
            </div>
          </div>

          {/* Mobile horizontal exhibition reel · Desktop 3-col borderless plates */}
          <div className="-mx-4 flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-7 sm:overflow-visible sm:px-0 xl:col-span-9">
            {picks.map((recipe, idx) => (
              <motion.button
                key={`${activeTerm.name}-${recipe.id}`}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onOpenRecipe(recipe)}
                className="recipe-card group w-[72vw] shrink-0 snap-start text-left sm:w-auto cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-xuan-warm">
                  <DishImage
                    src={recipe.image}
                    alt={recipe.name}
                    label={recipe.name}
                    loading="lazy"
                    className="recipe-card-img h-full w-full object-cover"
                  />
                </div>
                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <span className="truncate font-serif-cn text-[16px] font-semibold tracking-[0.04em] text-ink group-hover:text-cinnabar-deep transition-colors sm:text-[17.5px]">
                    {recipe.name}
                  </span>
                  <span className="shrink-0 font-num text-[13px] text-ink-muted tabular-nums">
                    {recipe.prepTime + recipe.cookTime}′
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-secondary sm:text-[13.5px]">
                  {recipe.summary}
                </p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Expandable 24 Solar Terms Atlas (Hairline Matrix) */}
        <AnimatePresence initial={false}>
          {atlasOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 22 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="border-t border-b border-ink/12 py-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-serif-cn text-xs font-semibold tracking-[0.12em] text-ink-secondary">
                    点击任意节气切换当令三味
                  </span>
                  {!isTodayTerm && (
                    <button
                      type="button"
                      onClick={() => setSelectedName(currentTerm.name)}
                      className="text-xs text-cinnabar hover:underline cursor-pointer"
                    >
                      回到当下（{currentTerm.name}）
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {SEASONS.map((season) => {
                    const terms = SOLAR_TERMS.filter((t) => t.seasonTone === season.key);
                    return (
                      <div key={season.key} className="space-y-2">
                        <div className="flex items-center gap-2 border-b border-ink/10 pb-1.5">
                          <span className="seal-stamp-outline h-4 w-4 text-[10px]">{season.label}</span>
                          <span className="text-[11px] font-medium text-ink-secondary">
                            {season.key === 'spring'
                              ? '春生尝鲜'
                              : season.key === 'summer'
                              ? '夏长清暑'
                              : season.key === 'autumn'
                              ? '秋收润燥'
                              : '冬藏温补'}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-x-2 gap-y-1.5">
                          {terms.map((t) => {
                            const selected = t.name === activeTerm.name;
                            const isCurrent = t.name === currentTerm.name;
                            return (
                              <button
                                key={t.name}
                                type="button"
                                onClick={() => {
                                  setSelectedName(t.name);
                                  setAtlasOpen(false);
                                }}
                                className={`h-8 rounded-[2px] text-[12.5px] transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-cinnabar text-[#F6F1E7] font-semibold'
                                    : isCurrent
                                    ? 'border border-cinnabar/45 text-cinnabar font-medium'
                                    : 'text-ink-secondary hover:bg-xuan-warm hover:text-ink'
                                }`}
                              >
                                {t.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
