import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowDown, ChevronDown, ChevronUp, RotateCcw, Search, ShieldBan, X } from 'lucide-react';
import { INGREDIENT_CATEGORIES, INGREDIENT_MAP, INGREDIENTS } from '../data/ingredients';
import { AVOID_OPTIONS } from '../utils/avoidance';
import type { AvoidTag } from '../types/family';
import type { IngredientCategory } from '../types/recipe';

interface IngredientCabinetProps {
  active?: boolean;
  selectedIngredients: string[];
  onToggleIngredient: (id: string) => void;
  onClearIngredients: () => void;
  avoidTags: AvoidTag[];
  onToggleAvoid: (tag: AvoidTag) => void;
  ingredientCounts: Map<string, number>;
  matchSummary: {
    total: number;
    fullCount: number;
    almostCount: number;
  };
  onJumpToGallery?: () => void;
}

export function IngredientCabinet({
  active = true,
  selectedIngredients,
  onToggleIngredient,
  onClearIngredients,
  avoidTags,
  onToggleAvoid,
  ingredientCounts,
  matchSummary,
  onJumpToGallery,
}: IngredientCabinetProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | IngredientCategory>('meat');
  const [filterText, setFilterText] = useState('');
  const [avoidOpen, setAvoidOpen] = useState(false);
  const [galleryInView, setGalleryInView] = useState(false);

  useEffect(() => {
    const el = document.getElementById('recipe-gallery');
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setGalleryInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [selectedIngredients.length]);

  const jumpToGallery = () => {
    if (onJumpToGallery) {
      onJumpToGallery();
      return;
    }
    document.getElementById('recipe-gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const displayedIngredients = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return INGREDIENTS.filter((item) => {
      if (q) return item.name.toLowerCase().includes(q);
      if (activeCategory === 'all') return true;
      return item.category === activeCategory;
    });
  }, [activeCategory, filterText]);

  const selectedSet = useMemo(() => new Set(selectedIngredients), [selectedIngredients]);

  return (
    <section
      id="ingredient-cabinet"
      className="relative scroll-mt-16 py-5 sm:py-12"
      aria-labelledby="cabinet-heading"
    >
      <div className="page-canvas px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
        {/* Heading + Inline Collapsible Avoidance Toggle */}
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-ink/10 pt-4 sm:pt-9">
          <div>
            <h2
              id="cabinet-heading"
              className="font-serif-cn text-[22px] font-semibold tracking-[0.14em] text-ink sm:text-[24px]"
            >
              百味食材柜
            </h2>
            <p className="mt-1 text-[13.5px] text-ink-muted">
              点选家里现成食材即刻筛选菜谱，多选自动进入冰箱清仓模式。
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAvoidOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 border-b pb-0.5 text-xs transition-colors cursor-pointer ${
              avoidTags.length > 0
                ? 'border-cinnabar text-cinnabar font-medium'
                : 'border-ink/25 text-ink-secondary hover:text-ink'
            }`}
          >
            <ShieldBan className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>长期忌口{avoidTags.length > 0 ? ` (${avoidTags.length})` : ''}</span>
            {avoidOpen ? <ChevronUp className="h-3 w-3" strokeWidth={1.6} /> : <ChevronDown className="h-3 w-3" strokeWidth={1.6} />}
          </button>
        </div>

        {/* Collapsible Avoidance Row */}
        <AnimatePresence initial={false}>
          {avoidOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-2 border-b border-ink/10 pb-3.5">
                {AVOID_OPTIONS.map((opt) => {
                  const active = avoidTags.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      title={opt.hint}
                      aria-pressed={active}
                      onClick={() => onToggleAvoid(opt.id)}
                      className={`h-8 rounded-[2px] border px-3 text-[12.5px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-cinnabar bg-cinnabar text-[#F6F1E7]'
                          : 'border-ink/14 bg-silk text-ink-secondary hover:border-cinnabar/45 hover:text-ink'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
                {avoidTags.length > 0 && (
                  <span className="ml-auto text-[11px] text-cinnabar-deep">
                    全站与摇签已同步屏蔽
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Underline Category Tabs + Hairline Search */}
        <div className="mt-5 flex flex-col gap-3 border-b border-ink/10 pb-2 md:flex-row md:items-center md:justify-between">
          <div
            className="mobile-fade-r flex items-center gap-4 overflow-x-auto no-scrollbar pr-6 sm:gap-5 lg:pr-0"
            role="tablist"
            aria-label="食材分类"
          >
            {INGREDIENT_CATEGORIES.map((cat) => {
              const active = !filterText && activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilterText('');
                    setActiveCategory(cat.id);
                  }}
                  className={`relative shrink-0 pb-2.5 text-[14.5px] transition-colors cursor-pointer ${
                    active ? 'font-serif-cn font-bold text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {cat.name}
                  {active && (
                    <motion.span
                      layoutId="cabinet-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-0 bottom-[-9px] h-[1.5px] bg-cinnabar"
                    />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={!filterText && activeCategory === 'all'}
              onClick={() => {
                setFilterText('');
                setActiveCategory('all');
              }}
              className={`relative shrink-0 pb-2.5 text-[13px] transition-colors cursor-pointer ${
                !filterText && activeCategory === 'all' ? 'font-serif-cn font-bold text-ink' : 'text-ink-muted hover:text-ink'
              }`}
            >
              全部 ({INGREDIENTS.length})
              {!filterText && activeCategory === 'all' && (
                <motion.span
                  layoutId="cabinet-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-x-0 bottom-[-9px] h-[1.5px] bg-cinnabar"
                />
              )}
            </button>
          </div>

          <div className="relative flex w-full items-center pb-1 md:w-52 shrink-0">
            <Search className="pointer-events-none h-3.5 w-3.5 text-ink-muted shrink-0" strokeWidth={1.5} />
            <input
              type="search"
              autoComplete="off"
              spellCheck={false}
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="找食材，如：排骨、藕…"
              aria-label="在食材柜中筛选"
              className="w-full bg-transparent px-2 py-1 text-xs text-ink placeholder:text-ink-muted focus:outline-none"
            />
            {filterText && (
              <button
                type="button"
                onClick={() => setFilterText('')}
                className="text-ink-muted hover:text-ink cursor-pointer"
                aria-label="清空食材筛选词"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        {/* Clean Unboxed Studio-Thumbnail Ingredient Grid */}
        <div className="mt-5 grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-6 sm:gap-x-3 md:grid-cols-8 lg:grid-cols-10 2xl:grid-cols-12">
          {displayedIngredients.length === 0 ? (
            <p className="col-span-full py-4 text-xs text-ink-muted">未找到匹配「{filterText}」的食材，换个简称试试。</p>
          ) : (
            displayedIngredients.map((item) => {
              const isSelected = selectedSet.has(item.id);
              const count = ingredientCounts.get(item.id) ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleIngredient(item.id)}
                  aria-pressed={isSelected}
                  className="group flex flex-col items-center gap-1.5 text-center transition-transform active:scale-[0.95] cursor-pointer"
                >
                  <div
                    className={`relative h-12 w-12 overflow-hidden rounded-full bg-xuan-warm/75 transition-[box-shadow,border-color] duration-150 sm:h-13 sm:w-13 ${
                      isSelected
                        ? 'ring-2 ring-cinnabar ring-offset-2 ring-offset-xuan'
                        : 'group-hover:ring-1 group-hover:ring-ink/25 group-hover:ring-offset-2 group-hover:ring-offset-xuan'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.opacity = '0';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="w-full min-w-0 leading-tight">
                    <div
                      className={`truncate text-[12.5px] sm:text-[13.5px] ${
                        isSelected ? 'font-semibold text-cinnabar' : 'text-ink'
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="mt-0.5 font-num text-[11.5px] text-ink-muted tabular-nums">
                      {count} 道
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Tray */}
        <AnimatePresence initial={false}>
          {selectedIngredients.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 20 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-2.5 border-t border-b border-cinnabar/25 bg-cinnabar-soft/45 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif-cn text-xs font-semibold text-cinnabar-deep">
                    {selectedIngredients.length === 1 ? '已点食材' : '冰箱清仓'}
                  </span>
                  {selectedIngredients.map((id) => {
                    const item = INGREDIENT_MAP.get(id);
                    if (!item) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onToggleIngredient(id)}
                        className="inline-flex h-7 items-center gap-1 rounded-[2px] bg-cinnabar px-2.5 text-[12.5px] font-medium text-[#F6F1E7] cursor-pointer"
                        aria-label={`移除食材 ${item.name}`}
                      >
                        {item.name}
                        <X className="h-3 w-3" strokeWidth={2} />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-xs text-ink-secondary tabular-nums">
                    命中 <strong className="font-semibold text-cinnabar-deep">{matchSummary.total}</strong> 道
                    {selectedIngredients.length > 1 && matchSummary.fullCount > 0 && `（齐备 ${matchSummary.fullCount}）`}
                  </span>
                  <button
                    type="button"
                    onClick={onClearIngredients}
                    className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                    清空
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Match Jump Pill when ingredients are selected and gallery is below fold */}
      <AnimatePresence>
        {active && selectedIngredients.length > 0 && !galleryInView && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-[68px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-[4px] border border-[#F6F1E7]/15 bg-[#1F1D1A] px-4 py-2.5 text-[13px] text-[#F6F1E7] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.5)] lg:bottom-6"
          >
            <span className="tabular-nums">
              已选 <strong className="font-semibold text-[#F2B7AC]">{selectedIngredients.length}</strong> 味 · 命中{' '}
              <strong className="font-semibold">{matchSummary.total}</strong> 道
              {selectedIngredients.length > 1 && matchSummary.fullCount > 0 && `（齐备 ${matchSummary.fullCount}）`}
            </span>
            <button
              type="button"
              onClick={jumpToGallery}
              className="inline-flex items-center gap-1 rounded-[2px] bg-cinnabar px-3 py-1 text-[12.5px] font-medium text-[#F6F1E7] hover:bg-cinnabar-deep transition-colors cursor-pointer"
            >
              查看菜谱
              <ArrowDown className="h-3 w-3" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={onClearIngredients}
              aria-label="清空已选食材"
              className="text-[#F6F1E7]/65 hover:text-[#F6F1E7] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
