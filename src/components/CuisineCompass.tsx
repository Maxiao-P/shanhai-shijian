import { motion } from 'motion/react';
import { CUISINES } from '../data/cuisines';
import { FlavorBars } from './FlavorBars';
import type { CuisineId, RecipeCategory } from '../types/recipe';

interface CuisineCompassProps {
  selectedCuisine: 'all' | CuisineId;
  selectedCategory: 'all' | RecipeCategory;
  onSelectCuisine: (c: 'all' | CuisineId) => void;
  onSelectCategory: (cat: 'all' | RecipeCategory) => void;
  cuisineCounts: Map<string, number>;
  totalRecipes: number;
  totalSoups: number;
}

export function CuisineCompass({
  selectedCuisine,
  selectedCategory,
  onSelectCuisine,
  onSelectCategory,
  cuisineCounts,
  totalRecipes,
  totalSoups,
}: CuisineCompassProps) {
  const activeCuisineObj =
    selectedCuisine !== 'all' ? CUISINES.find((c) => c.id === selectedCuisine) ?? null : null;

  return (
    <section
      id="cuisine-compass"
      className="scroll-mt-16 pt-4 pb-2 sm:pt-10 sm:pb-6"
      aria-labelledby="compass-heading"
    >
      <div className="page-canvas px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
        <div className="flex items-baseline justify-between gap-2 border-t border-ink/10 pt-4 sm:items-end sm:pt-9">
          <div>
            <h2
              id="compass-heading"
              className="font-serif-cn text-[22px] font-semibold tracking-[0.14em] text-ink sm:text-[24px]"
            >
              十二方味
            </h2>
            <p className="mt-1 hidden text-[13.5px] text-ink-muted sm:block">
              粤京东北湘鄂川领衔，横跨南北风味与四季靓汤。
            </p>
          </div>

          {/* Typographic hairline category switcher */}
          <div className="flex shrink-0 items-center gap-3.5 text-[13.5px] sm:gap-4 sm:text-[14px]">
            {(
              [
                { id: 'all', label: '菜与汤' },
                { id: 'dish', label: '家常菜' },
                { id: 'soup', label: `靓汤 ${totalSoups}` },
              ] as const
            ).map((opt) => {
              const active = selectedCategory === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectCategory(opt.id)}
                  className={`relative pb-1 transition-colors cursor-pointer ${
                    active
                      ? opt.id === 'soup'
                        ? 'font-semibold text-celadon-deep'
                        : 'font-semibold text-ink'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                  {active && (
                    <motion.span
                      layoutId="category-ink-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`absolute inset-x-0 bottom-0 h-[1.5px] ${
                        opt.id === 'soup' ? 'bg-celadon' : 'bg-ink'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Cuisine Bar */}
        <div className="mobile-fade-r mt-3 flex items-center gap-4 overflow-x-auto no-scrollbar border-b border-ink/10 pr-6 sm:mt-4 sm:gap-5 lg:pr-0">
          <button
            type="button"
            onClick={() => {
              onSelectCuisine('all');
              onSelectCategory('all');
            }}
            className={`relative shrink-0 pb-2.5 text-[14.5px] transition-colors cursor-pointer ${
              selectedCuisine === 'all' && selectedCategory !== 'soup'
                ? 'font-serif-cn font-bold text-ink'
                : 'font-serif-cn text-ink-muted hover:text-ink'
            }`}
          >
            全部 <span className="font-num text-[12.5px]">{totalRecipes}</span>
            {selectedCuisine === 'all' && selectedCategory !== 'soup' && (
              <motion.span
                layoutId="cuisine-ink-underline"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-x-0 bottom-0 h-[1.5px] bg-cinnabar"
              />
            )}
          </button>

          {CUISINES.map((c) => {
            const active = selectedCuisine === c.id;
            const count = cuisineCounts.get(c.id) ?? 0;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCuisine(c.id)}
                className={`relative flex shrink-0 items-baseline gap-1 pb-2.5 text-[14.5px] transition-colors cursor-pointer ${
                  active ? 'font-serif-cn font-bold text-ink' : 'font-serif-cn text-ink-muted hover:text-ink'
                }`}
              >
                <span>{c.region}</span>
                <span className="font-num text-[12.5px]">{count}</span>
                {active && (
                  <motion.span
                    layoutId="cuisine-ink-underline"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-cinnabar"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Regional Flavor Note (Hairline Divider, Zero Boxed Card) */}
        {activeCuisineObj && (
          <motion.div
            key={activeCuisineObj.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 grid grid-cols-1 items-center gap-4 border-b border-ink/10 pb-5 lg:grid-cols-12"
          >
            <div className="flex items-start gap-3 lg:col-span-6">
              <span className="seal-stamp mt-0.5 h-6 w-6 shrink-0 text-[11px]">{activeCuisineObj.sealChar}</span>
              <div>
                <h3 className="font-serif-cn text-[17px] font-bold text-ink">
                  {activeCuisineObj.name} · <span className="font-normal text-ink-secondary">{activeCuisineObj.tagline}</span>
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {activeCuisineObj.description}
                </p>
              </div>
            </div>
            <div className="lg:col-span-6">
              <FlavorBars profile={activeCuisineObj.defaultFlavor} compact />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
