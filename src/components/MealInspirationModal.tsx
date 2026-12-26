import { ModalFocus } from './ModalFocus';
import { SheetHandle } from './SheetHandle';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ChevronDown, ChevronUp, Lock, Unlock, Volume2, VolumeX, X } from 'lucide-react';
import { CUISINE_MAP, CUISINES } from '../data/cuisines';
import { buildParallelTimeline } from '../utils/kitchenMeta';
import { FortuneShakerIcon, WovenBasketIcon } from './ChineseIcons';
import { CraftButton } from './CraftButton';
import { DishImage } from './DishImage';
import { playBambooShake } from '../utils/sound';
import type { CuisineId, InspirationMode, MealSet, Recipe, TasteFilter } from '../types/recipe';

interface MealInspirationModalProps {
  open: boolean;
  onClose: () => void;
  mode: InspirationMode;
  onChangeMode: (m: InspirationMode) => void;
  mealSet: MealSet | null;
  taste: TasteFilter;
  cuisineFilter: 'all' | CuisineId;
  lockedSlots: { dish1: boolean; dish2: boolean; soup: boolean };
  onChangeTaste: (t: TasteFilter) => void;
  onChangeCuisine: (c: 'all' | CuisineId) => void;
  onToggleLock: (slot: 'dish1' | 'dish2' | 'soup') => void;
  onReroll: () => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onAddMealToShopping: (recipes: Recipe[]) => void;
  rollCount: number;
}

const MEAL_SLOT_META = {
  dish1: { label: '主荤一菜', textClass: 'text-cinnabar' },
  dish2: { label: '爽口一配', textClass: 'text-ink-secondary' },
  soup: { label: '温润一汤', textClass: 'text-celadon-deep' },
} as const;

const STAPLE_SLOT_META = {
  dish1: { label: '饱腹主食', textClass: 'text-cinnabar' },
  dish2: { label: '佐餐凉菜', textClass: 'text-celadon-deep' },
  soup: { label: '温润一汤', textClass: 'text-celadon-deep' },
} as const;

export function MealInspirationModal({
  open,
  onClose,
  mode,
  onChangeMode,
  mealSet,
  taste,
  cuisineFilter,
  lockedSlots,
  onChangeTaste,
  onChangeCuisine,
  onToggleLock,
  onReroll,
  onOpenRecipe,
  onAddMealToShopping,
  rollCount,
}: MealInspirationModalProps) {
  const [addedToast, setAddedToast] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const rollTimerRef = useRef<number | null>(null);
  const onRerollRef = useRef(onReroll);
  onRerollRef.current = onReroll;

  const cancelRollTimer = () => {
    if (rollTimerRef.current !== null) {
      window.clearTimeout(rollTimerRef.current);
      rollTimerRef.current = null;
    }
    setShaking(false);
  };

  useEffect(() => {
    if (!open) cancelRollTimer();
  }, [open, taste, cuisineFilter]);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current !== null) window.clearTimeout(rollTimerRef.current);
    };
  }, []);

  const timelineStages = useMemo(
    () => (timelineOpen && mealSet ? buildParallelTimeline(mealSet) : []),
    [timelineOpen, mealSet],
  );

  useEffect(() => {
    setAddedToast(false);
  }, [rollCount, open]);

  const handleBambooRoll = () => {
    if (shaking) return;
    setShaking(true);
    if (!muted) playBambooShake();
    rollTimerRef.current = window.setTimeout(() => {
      rollTimerRef.current = null;
      onRerollRef.current();
      setShaking(false);
    }, 360);
  };

  const isStapleMode = mode === 'staple' || mealSet?.mode === 'staple' || !mealSet?.soup;
  const activeSlots: ('dish1' | 'dish2' | 'soup')[] = isStapleMode
    ? ['dish1', 'dish2']
    : ['dish1', 'dish2', 'soup'];
  const mealRecipes = mealSet
    ? mealSet.soup && !isStapleMode
      ? [mealSet.dish1, mealSet.dish2, mealSet.soup]
      : [mealSet.dish1, mealSet.dish2]
    : [];

  const handleAddAll = () => {
    if (!mealSet || mealRecipes.length === 0) return;
    onAddMealToShopping(mealRecipes);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2400);
  };

  return (
    <AnimatePresence>
      {open && mealSet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspiration-title"
        >
          <ModalFocus />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141210]/62"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 12,
              scale: 0.985,
              transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] },
            }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 flex h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[20px] border-t border-ink/15 bg-xuan will-change-transform sm:h-auto sm:max-h-[90dvh] sm:rounded-[6px] sm:border"
          >
            <SheetHandle close={onClose} />
            {/* Compact 48px Sticky Header (No Oversized Icon Box) */}
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-ink/10 bg-silk px-4 sm:px-6">
              <div className="flex items-center gap-2 min-w-0">
                <motion.span
                  animate={
                    shaking ? { rotate: [0, -18, 16, -12, 8, 0], y: [0, -3, 1, -2, 0] } : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.36, ease: 'easeInOut' }}
                  className="inline-flex shrink-0 text-cinnabar"
                >
                  <FortuneShakerIcon className="h-[18px] w-[18px]" strokeWidth={1.45} />
                </motion.span>
                <h2
                  id="inspiration-title"
                  className="truncate font-serif-cn text-[17px] font-bold tracking-[0.06em] text-ink sm:text-[19px]"
                >
                  {isStapleMode ? '竹签寻味 · 主食简餐' : '竹签寻味 · 两菜一汤'}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? '开启摇签竹声' : '静音摇签竹声'}
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="h-[18px] w-[18px]" strokeWidth={1.4} />
                  ) : (
                    <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.4} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="关闭找灵感窗口"
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Scrollable Area — Filter Bar Lives INSIDE so Mobile Has Maximum Scroll Room */}
            <div
              data-lenis-prevent
              className="sheet-scroll ink-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5"
            >
              {/* Mode Switcher: 两菜一汤 | 主食简餐 · 配凉菜 */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-ink/10 pb-3">
                <div
                  className="inline-flex items-center gap-1 rounded-[4px] border border-ink/12 bg-silk p-0.5 text-[13px]"
                  role="tablist"
                  aria-label="抽签模式"
                >
                  {(
                    [
                      { id: 'meal', label: '两菜一汤' },
                      { id: 'staple', label: '主食简餐 · 配凉菜' },
                    ] as const
                  ).map((item) => {
                    const active = mode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          if (!active) onChangeMode(item.id);
                        }}
                        className={`relative rounded-[3px] px-3 py-1 transition-colors cursor-pointer ${
                          active ? 'font-semibold text-[#F6F1E7]' : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="insp-mode-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-[3px] bg-cinnabar"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="text-[12px] text-ink-muted">
                  {isStapleMode
                    ? '一碗饱腹主食 + 一碟爽口凉菜，不另起汤锅'
                    : '一荤一素一温汤，主食已单列至右侧模式'}
                </span>
              </div>

              {/* Inline Hairline Filters */}
              <div className="flex flex-col gap-2 border-b border-ink/10 pb-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5 sm:pb-3.5">
                <div className="mobile-fade-r flex items-center gap-3.5 overflow-x-auto no-scrollbar pr-6 text-[13.5px] lg:pr-0">
                  {(
                    [
                      { id: 'all', label: '随缘不限' },
                      { id: 'light', label: '清淡爽口' },
                      { id: 'spicy', label: '下饭微辣' },
                      { id: 'quick', label: '快手省心' },
                    ] as const
                  ).map((opt) => {
                    const active = taste === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeTaste(opt.id)}
                        className={`relative shrink-0 pb-1 transition-colors cursor-pointer ${
                          active ? 'font-semibold text-cinnabar' : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {opt.label}
                        {active && (
                          <motion.span
                            layoutId="insp-taste-underline"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-cinnabar"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <label htmlFor="insp-cuisine" className="shrink-0 text-ink-muted">
                    风味
                  </label>
                  <select
                    id="insp-cuisine"
                    value={cuisineFilter}
                    onChange={(e) => onChangeCuisine(e.target.value as 'all' | CuisineId)}
                    className="h-8 rounded-[2px] border border-ink/15 bg-silk px-2.5 text-[13px] text-ink focus:border-cinnabar focus:outline-none cursor-pointer"
                  >
                    <option value="all">全国十二味混搭</option>
                    {CUISINES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} · {c.region}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 3 Clean Unboxed Meal Tallies with 「竹签落案」 Choreographed Entrance */}
              <div className="relative mt-4">
                <AnimatePresence>
                  {shaking && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center rounded-[2px] bg-xuan/90"
                    >
                      <motion.div
                        animate={{ rotate: [-14, 14, -10, 10, -6, 0], y: [0, -6, 0, -4, 0] }}
                        transition={{ duration: 0.36, ease: 'easeInOut' }}
                        className="flex h-12 w-12 items-center justify-center rounded-full border border-cinnabar/35 bg-silk text-cinnabar shadow-sm"
                      >
                        <FortuneShakerIcon className="h-6 w-6" strokeWidth={1.5} />
                      </motion.div>
                      <span className="mt-2 font-serif-cn text-xs font-semibold tracking-[0.22em] text-cinnabar">
                        竹签落案中…
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div
                  className={
                    isStapleMode
                      ? 'mx-auto grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2 md:gap-7'
                      : 'grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-5'
                  }
                >
                  {activeSlots.map((slot, idx) => {
                    const recipe = slot === 'soup' ? mealSet.soup : mealSet[slot];
                    if (!recipe) return null;
                    const locked = lockedSlots[slot];
                    const meta = isStapleMode ? STAPLE_SLOT_META[slot] : MEAL_SLOT_META[slot];
                    const cuisine = CUISINE_MAP.get(recipe.cuisineId);

                    return (
                      <motion.div
                        key={`${slot}-${recipe.id}-${locked ? 'locked' : rollCount}`}
                        initial={
                          locked
                            ? false
                            : {
                                opacity: 0,
                                y: 26,
                                rotate: idx === 0 ? -1.4 : idx === 2 ? 1.4 : 0.6,
                                scale: 0.96,
                              }
                        }
                        animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                        transition={{
                          duration: 0.44,
                          delay: locked ? 0 : idx * 0.09,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="group relative flex flex-col"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenRecipe(recipe)}
                          className={`relative block aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-xuan-warm text-left cursor-pointer ${
                            locked ? 'ring-2 ring-cinnabar/55 ring-offset-2 ring-offset-xuan' : ''
                          }`}
                        >
                          <DishImage
                            src={recipe.image}
                            alt={recipe.name}
                            label={recipe.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleLock(slot)}
                          aria-pressed={locked}
                          aria-label={locked ? `解锁 ${recipe.name}` : `锁定 ${recipe.name}`}
                          className={`absolute right-2 top-2 inline-flex h-7 items-center gap-1 rounded-[2px] px-2.5 text-[12px] font-medium transition-colors cursor-pointer ${
                            locked
                              ? 'bg-cinnabar text-[#F6F1E7]'
                              : 'bg-[#181715]/74 text-[#F6F1E7] hover:bg-[#181715]/88'
                          }`}
                        >
                          {locked ? (
                            <Lock className="h-3 w-3" strokeWidth={1.7} />
                          ) : (
                            <Unlock className="h-3 w-3" strokeWidth={1.5} />
                          )}
                          {locked ? '已定签' : '定签'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenRecipe(recipe)}
                          className="mt-2.5 flex flex-1 flex-col text-left cursor-pointer"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className={`text-[12.5px] font-medium ${meta.textClass}`}>
                              {meta.label} · {cuisine?.region}
                            </span>
                            <span className="font-num text-[12.5px] text-ink-muted tabular-nums">
                              {recipe.prepTime + recipe.cookTime}′
                            </span>
                          </div>
                          <h3 className="mt-0.5 font-serif-cn text-[17px] font-bold text-ink group-hover:text-cinnabar-deep transition-colors sm:text-[18px]">
                            {recipe.name}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[13.5px] leading-relaxed text-ink-secondary">
                            {recipe.summary}
                          </p>
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Quiet Pairing Summary + Expandable 4-Step Parallel Firing Timeline */}
              <div className="mt-5 border-t border-ink/10 pt-3.5 pb-2">
                <div className="text-center">
                  <p className="font-serif-cn text-[15px] text-ink">{mealSet.pairingNote}</p>
                  <p className="mt-1 text-[13px] text-ink-muted tabular-nums">
                    并行下厨约需 <strong className="font-medium text-ink">{mealSet.totalMinutes} 分钟</strong>
                    {mealSet.sharedIngredients.length > 0 && (
                      <> · 可共用：{mealSet.sharedIngredients.slice(0, 4).join('、')}</>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTimelineOpen((o) => !o)}
                    className="mt-2.5 inline-flex items-center gap-1 border-b border-ink/25 pb-0.5 text-[13px] text-ink-secondary transition-colors hover:border-cinnabar hover:text-cinnabar cursor-pointer"
                  >
                    <span>
                      {timelineOpen
                        ? '收起出锅时间线'
                        : isStapleMode
                          ? '查看三步主食出锅节奏（免起汤锅）'
                          : '查看四步并行出锅时间线（热菜齐上）'}
                    </span>
                    {timelineOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {timelineOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <ol
                        className={
                          isStapleMode
                            ? 'grid grid-cols-1 gap-3 border-t border-ink/10 pt-3.5 sm:grid-cols-3'
                            : 'grid grid-cols-1 gap-3 border-t border-ink/10 pt-3.5 sm:grid-cols-2 lg:grid-cols-4'
                        }
                      >
                        {timelineStages.map((stage) => (
                          <li key={stage.phase} className="border-l border-ink/14 pl-3">
                            <div className="flex items-baseline justify-between gap-2">
                              <span
                                className={`font-serif-cn text-xs font-semibold ${
                                  stage.tone === 'celadon'
                                    ? 'text-celadon-deep'
                                    : stage.tone === 'cinnabar'
                                      ? 'text-cinnabar-deep'
                                      : 'text-ink'
                                }`}
                              >
                                {stage.phase}
                              </span>
                              <span className="font-num text-[12px] text-ink-muted tabular-nums">
                                {stage.window}
                              </span>
                            </div>
                            <div className="mt-1 truncate text-[13px] font-medium text-ink">{stage.dish}</div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-secondary">
                              {stage.action}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Compact Single-Row Sticky Footer */}
            <div className="relative flex shrink-0 items-center justify-between gap-2 border-t border-ink/10 bg-silk px-4 pt-2.5 pb-safe sm:px-6 sm:py-3">
              <div className="flex items-center gap-2">
                <CraftButton
                  variant={addedToast ? 'celadon' : 'ink'}
                  size="sm"
                  onClick={handleAddAll}
                  className="h-9 px-3 sm:h-10 sm:px-4"
                >
                  {addedToast ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  ) : (
                    <WovenBasketIcon className="h-3.5 w-3.5" strokeWidth={1.45} />
                  )}
                  <span className="hidden sm:inline">
                    {addedToast
                      ? isStapleMode
                        ? '已加两道'
                        : '已加三道菜'
                      : isStapleMode
                        ? '两道加入采买'
                        : '整桌加入采买'}
                  </span>
                  <span className="sm:hidden">{addedToast ? '已加' : '采买'}</span>
                </CraftButton>
              </div>

              <CraftButton
                variant="seal"
                size="md"
                magnetic
                onClick={handleBambooRoll}
                className="h-9 shrink-0 px-4 sm:h-10 sm:px-6"
              >
                <FortuneShakerIcon
                  className="btn-arrow-glide btn-shaker-tilt h-3.5 w-3.5"
                  strokeWidth={1.55}
                />
                <span>{shaking ? '晃签中…' : '再摇一签'}</span>
              </CraftButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
