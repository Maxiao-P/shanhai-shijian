import { ModalFocus } from './ModalFocus';
import { stepText, portionText } from '../utils/portions';
import { SheetHandle } from './SheetHandle';
import { settings } from './Reading';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Minus, Pencil, Play, Plus, Trash2, Users, X } from 'lucide-react';
import { CUISINE_MAP } from '../data/cuisines';
import { HERB_MAP } from '../data/herbs';
import { type RecipeNoteEntry } from '../types/family';
import { FlavorBars } from './FlavorBars';
import { CraftButton } from './CraftButton';
import { FireLevelIcon, ThreadBookmarkIcon, WovenBasketIcon } from './ChineseIcons';
import { InkCheckmark } from './InkCheckmark';
import { DishImage } from './DishImage';
import { resolveIngredientThumb } from '../utils/ingredientVisual';
import { getRelatedRecipes } from '../utils/relatedRecipes';
import { getAdvancePrepNotice } from '../utils/kitchenMeta';
import { formatAmount, formatDuration } from '../utils/format';
import type { Recipe } from '../types/recipe';

const desktop = import.meta.env.MODE === 'desktop';

// A loopback URL will not work on a friend's computer. Include only public
// ingredients and steps, with the same portion conversions shown in the UI.
function recipeText(recipe: Recipe, servings: number) {
  const scale = servings / recipe.servings;
  return [
    `山海食笺 · ${recipe.name}（${servings} 人份）`, '',
    ...recipe.ingredients.map(g => g.group + '　' + g.items.map(i => {
      const note = i.note ? '（' + portionText(recipe, i.note, servings) + '）' : '';
      return i.name + ' ' + formatAmount(i.amount, scale) + i.unit + note;
    }).join('、')),
    '',
    ...recipe.steps.map((step, i) => `${i+1}. ${step.title}\n${stepText(recipe, i, servings)}`),
  ].join('\n');
}

interface RecipeDetailModalProps {
  initialServings?: number;
  recipe: Recipe | null;
  allRecipes: Recipe[];
  isSaved: boolean;
  noteEntry?: RecipeNoteEntry;
  onSaveNote: (recipeId: string, note: string) => void;
  onMarkCooked: (recipeId: string) => void;
  onEditCustom?: (recipe: Recipe) => void;
  onDeleteCustom?: (recipeId: string) => void;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onStartCooking: (recipe: Recipe, servings: number) => void;
  onAddIngredientsToShopping: (recipe: Recipe, scale: number) => void;
  onSelectIngredientFromDetail: (ingredientId: string) => void;
  onJumpToHerb?: (herbId: string) => void;
  onOpenRelatedRecipe: (recipe: Recipe) => void;
}

export function RecipeDetailModal({
  initialServings,
  recipe,
  allRecipes,
  isSaved,
  noteEntry,
  onSaveNote,
  onMarkCooked,
  onEditCustom,
  onDeleteCustom,
  onClose,
  onToggleSave,
  onStartCooking,
  onAddIngredientsToShopping,
  onSelectIngredientFromDetail,
  onJumpToHerb,
  onOpenRelatedRecipe,
}: RecipeDetailModalProps) {
  const [servings, setServings] = useState(2);
  const [added, setAdded] = useState(false);
  const [preppedKeys, setPreppedKeys] = useState<Set<string>>(new Set());
  const [noteDraft, setNoteDraft] = useState('');
  const [cookedJustNow, setCookedJustNow] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copyLabel, setCopyLabel] = useState('复制做法');
  useEffect(() => {
    if (copyLabel === '复制做法') return;
    const timer = window.setTimeout(() => setCopyLabel('复制做法'), 2000);
    return () => window.clearTimeout(timer);
  }, [copyLabel]);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const noteFocusedRef = useRef(false);

  useEffect(() => {
    if (recipe) {
      setServings(initialServings ?? recipe.servings);
      setAdded(false);
      setCopyLabel('复制做法');
      setPreppedKeys(new Set());
      setNoteDraft(noteEntry?.note ?? '');
      setCookedJustNow(false);
      setConfirmDelete(false);
      scrollBodyRef.current?.scrollTo({ top: 0 });
    }
  }, [recipe?.id]);

  // Sync servings when custom recipe is edited with same id
  useEffect(() => {
    if (recipe) setServings(initialServings ?? recipe.servings);
  }, [recipe?.servings, initialServings]);

  // Sync noteDraft when external NAS sync updates note while textarea isn't focused
  useEffect(() => {
    if (recipe && !noteFocusedRef.current) {
      setNoteDraft(noteEntry?.note ?? '');
    }
  }, [recipe?.id, noteEntry?.note]);

  const related = useMemo(
    () => (recipe ? getRelatedRecipes(recipe, allRecipes) : { pairing: null, similar: [] }),
    [recipe, allRecipes],
  );

  const ingredientThumbMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof resolveIngredientThumb>>();
    if (!recipe) return map;
    for (const group of recipe.ingredients) {
      group.items.forEach((item, idx) => {
        map.set(`${group.group}-${idx}`, resolveIngredientThumb(item));
      });
    }
    return map;
  }, [recipe]);

  const resumeStep = recipe ? Number(localStorage.getItem('wy-step-' + recipe.id)) : 0;
  const canResume = recipe && resumeStep > 0 && resumeStep < recipe.steps.length;
  const scale = recipe ? servings / recipe.servings : 1;
  const cuisine = recipe ? CUISINE_MAP.get(recipe.cuisineId) : null;
  const prepNotice = recipe ? getAdvancePrepNotice(recipe) : null;

  const togglePrepped = (key: string) => {
    setPreppedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleAddShopping = () => {
    if (!recipe) return;
    onAddIngredientsToShopping(recipe, scale);
    setAdded(true);
    setTimeout(() => setAdded(false), 2400);
  };

  return (
    <AnimatePresence>
      {recipe && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={recipe.name}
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
            {/* Compact 48px Sticky Header */}
            <div className="detail-toolbar flex h-12 shrink-0 items-center justify-between border-b border-ink/10 bg-silk px-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                {!recipe.wellnessMeta && cuisine && (
                  <span className="seal-stamp h-[18px] w-[18px] shrink-0 text-[10px]">
                    {cuisine.sealChar}
                  </span>
                )}
                <span className="truncate text-[14px] text-ink-secondary">
                  {recipe.wellnessMeta ? '颐养食笺' : (cuisine?.name ?? '日常')} · {recipe.subTag}
                  {recipe.pastryMeta && ` · ${recipe.pastryMeta.doughType}`}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button className="min-h-10 px-2" onClick={settings} aria-label="阅读与显示">
                  Aa
                </button>
                <button
                  type="button"
                  hidden={recipe.isCustom}
                  className="min-h-10 px-2 text-sm"
                  onClick={async () => {
                    if (desktop) {
                      if (recipe.isCustom) return;
                      try {
                        await navigator.clipboard.writeText(recipeText(recipe, servings));
                        setCopyLabel('已复制');
                      } catch {
                        setCopyLabel('复制失败');
                      }
                      return;
                    }
                    const url = new URL(location.pathname, location.origin);
                    url.searchParams.set('recipe', recipe.id);
                    url.hash = recipe.volume ?? 'home';
                    try {
                      if (navigator.share) await navigator.share({ title: recipe.name, url: url.href });
                      else window.prompt('复制食谱链接', url.href);
                    } catch {}
                  }}
                >
                  {desktop ? copyLabel : '分享'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(recipe.id)}
                  aria-label={isSaved ? '取消收藏' : '收藏食谱'}
                  className={`inline-flex h-8 items-center gap-1 px-2 text-[13.5px] transition-colors cursor-pointer ${
                    isSaved ? 'text-cinnabar font-medium' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  <ThreadBookmarkIcon className="h-[16px] w-[16px]" strokeWidth={1.5} filled={isSaved} />
                  <span>{isSaved ? '已藏' : '收藏'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="关闭食谱详情"
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Scrollable Body (Native Touch Scroll + Lenis Prevent) */}
            <div
              ref={scrollBodyRef}
              data-lenis-prevent
              className="sheet-scroll ink-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Column */}
                <div className="border-b border-ink/10 p-4 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r lg:bg-silk/45">
                  <div
                    data-detail-photo
                    className="relative overflow-hidden rounded-[2px] bg-xuan-warm aspect-[16/10] sm:aspect-[4/3]"
                  >
                    <DishImage
                      src={recipe.image}
                      alt={recipe.name}
                      label={recipe.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Mobile Title Above Stats */}
                  <div className="mt-4 lg:hidden">
                    <h2 className="font-serif-cn text-[24px] font-bold leading-snug tracking-[0.04em] text-ink">
                      {recipe.name}
                    </h2>
                    <p className="mt-1.5 text-[14.5px] leading-[1.8] text-ink-secondary">{recipe.summary}</p>
                    {recipe.volume === 'herbs' && (
                      <p className="v7 v-note">
                        传统食养仅作烹饪参考。请使用来源明确的食品原料，孕哺期、儿童、服药或有慢性疾病者先咨询医生或药师。
                        {recipe.herbIds?.includes('danggui') && '当归只作调味，可省略。'}
                      </p>
                    )}
                  </div>

                  {/* Hairline Tabular Quick Stats (No Box-in-Box) */}
                  <div className="mt-4 grid grid-cols-3 divide-x divide-ink/10 border-t border-b border-ink/10 py-2.5 text-center">
                    <div>
                      <div className="text-[12px] tracking-[0.08em] text-ink-muted">备菜</div>
                      <div className="mt-0.5 font-num text-[19px] font-semibold text-ink tabular-nums">
                        {recipe.prepTime}
                        <span className="ml-0.5 font-sans text-[12px] font-normal text-ink-secondary">
                          分
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[12px] tracking-[0.08em] text-ink-muted">烹饪</div>
                      <div className="mt-0.5 font-num text-[19px] font-semibold text-ink tabular-nums">
                        {recipe.cookTime}
                        <span className="ml-0.5 font-sans text-[12px] font-normal text-ink-secondary">
                          分
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[12px] tracking-[0.08em] text-ink-muted">火候</div>
                      <div className="mt-1 text-[13.5px] font-medium text-ink">{recipe.difficulty}</div>
                    </div>
                  </div>

                  {/* Pastry Golden Ratio (Hairline Editorial Note) */}
                  {recipe.pastryMeta && (
                    <div className="mt-4 border-b border-[var(--pastry-accent)]/25 pb-3 text-xs">
                      <div className="font-serif-cn font-semibold text-[var(--pastry-accent)]">
                        黄金配比 · {recipe.pastryMeta.doughType}
                      </div>
                      <div className="mt-1 text-ink-secondary">{recipe.pastryMeta.ratioNote}</div>
                      {recipe.pastryMeta.baseFlourGrams && (
                        <div className="mt-1 text-[11px] text-[var(--pastry-accent)] tabular-nums">
                          当前 {servings} 人份对应面粉约{' '}
                          {Math.round(recipe.pastryMeta.baseFlourGrams * scale)} 克
                        </div>
                      )}
                    </div>
                  )}

                  {/* Fitness Nutrition (Hairline Tabular Row) */}
                  {recipe.nutrition && (
                    <div className="mt-4 border-b border-celadon/25 pb-3">
                      <div className="flex items-baseline justify-between">
                        <span className="font-serif-cn text-xs font-semibold text-celadon-deep">
                          单份营养估算
                        </span>
                        <span className="font-num text-lg font-bold text-celadon-deep tabular-nums">
                          {recipe.nutrition.calories}{' '}
                          <span className="font-sans text-[11px] font-normal">kcal</span>
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-3 divide-x divide-ink/10 text-center text-[11px] tabular-nums">
                        <div>
                          <span className="text-ink-muted">蛋白 </span>
                          <strong className="text-ink">{recipe.nutrition.protein}g</strong>
                        </div>
                        <div>
                          <span className="text-ink-muted">碳水 </span>
                          <strong className="text-ink">{recipe.nutrition.carbs}g</strong>
                        </div>
                        <div>
                          <span className="text-ink-muted">脂肪 </span>
                          <strong className="text-ink">{recipe.nutrition.fat}g</strong>
                        </div>
                      </div>
                    </div>
                  )}

                  {recipe.nutrition?.source && (
                    <details className="mt-3 text-sm leading-relaxed">
                      <summary>营养估算依据 · 查看食材明细</summary>
                      <p>
                        USDA FoodData Central · SR Legacy 2018 年 4 月，魔芋取日本食品标准成分表 2023
                        年增补版。下列为全方核算克数，食材净重，米饭用熟重。品种、调料和烹饪损耗会影响结果。链接为相近品种或原料参考。
                      </p>
                      {recipe.nutrition.fiber != null && <p>每份纤维约 {recipe.nutrition.fiber} 克</p>}
                      {recipe.nutrition.sodium != null && (
                        <p>每份钠约 {Math.round(recipe.nutrition.sodium)} 毫克</p>
                      )}
                      {recipe.nutrition.source.map(([name, grams, id], i) => (
                        <a
                          className="mr-3 underline"
                          key={i}
                          href={
                            id < 0
                              ? 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=02_02005_6'
                              : 'https://fdc.nal.usda.gov/food-details/' + id + '/nutrients'
                          }
                          target="_blank"
                          rel="noreferrer"
                        >
                          {name} {grams}g
                        </a>
                      ))}
                    </details>
                  )}
                  {/* Linked Medicinal Herbs */}
                  {recipe.herbIds && recipe.herbIds.length > 0 && (
                    <div className="mt-4">
                      <div className="mb-1.5 font-serif-cn text-xs font-semibold text-[var(--herb-accent-text)]">
                        涉及本草（点看功效）
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {recipe.herbIds.map((hid) => {
                          const h = HERB_MAP.get(hid);
                          if (!h) return null;
                          return (
                            <button
                              key={hid}
                              type="button"
                              onClick={() => onJumpToHerb?.(hid)}
                              className="inline-flex h-7 items-center gap-1.5 border border-[var(--herb-accent)]/25 bg-amber-soft/50 pl-1 pr-2.5 text-[11px] font-medium text-[var(--herb-accent-text)] rounded-[2px] hover:border-[var(--herb-accent)] cursor-pointer"
                            >
                              <img
                                src={h.image}
                                alt={h.name}
                                decoding="async"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                                className="h-5 w-5 rounded-full object-cover bg-xuan-warm"
                              />
                              {h.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Advance Prep Warning Notice (only shown when soaking/proofing/overnight needed) */}
                  {prepNotice && (
                    <div className="mt-4 border-l-2 border-amber-broth bg-amber-soft/55 px-3 py-2 text-xs">
                      <span className="font-serif-cn font-semibold text-ink">
                        提前准备 · {prepNotice.label}
                      </span>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-secondary">
                        {prepNotice.detail}
                      </p>
                    </div>
                  )}

                  {/* Flavor Bars */}
                  <div className="mt-5">
                    <h3 className="mb-2.5 font-serif-cn text-xs font-semibold tracking-[0.1em] text-ink-secondary">
                      风味图谱
                    </h3>
                    <FlavorBars profile={recipe.flavorProfile} />
                  </div>

                  {/* Ingredients List (Hairline Rows, Zero Nested Box) */}
                  <div className="mt-6 border-t border-ink/10 pt-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif-cn text-base font-bold text-ink">所需食材</h3>
                      <div className="inline-flex items-center gap-1 text-xs">
                        <Users className="h-3.5 w-3.5 text-ink-muted mr-0.5" strokeWidth={1.5} />
                        <button
                          type="button"
                          onClick={() => setServings((s) => Math.max(1, s - 1))}
                          className="portion-adjust flex h-11 w-11 select-none items-center justify-center rounded-full text-ink transition-transform active:scale-90 cursor-pointer"
                          aria-label="减少一人份"
                        >
                          <Minus className="h-3 w-3" strokeWidth={1.8} />
                        </button>
                        <span className="inline-flex min-w-[46px] items-center justify-center overflow-hidden font-medium text-ink tabular-nums">
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={servings}
                              initial={{ y: 8, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={{ y: -8, opacity: 0 }}
                              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                              className="inline-block"
                            >
                              {servings}
                            </motion.span>
                          </AnimatePresence>
                          <span className="ml-0.5">人份</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setServings((s) => Math.min(Math.max(8, recipe.servings), s + 1))}
                          className="portion-adjust flex h-11 w-11 select-none items-center justify-center rounded-full text-ink transition-transform active:scale-90 cursor-pointer"
                          aria-label="增加一人份"
                        >
                          <Plus className="h-3 w-3" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 space-y-4">
                      {recipe.ingredients.map((group) => (
                        <div key={group.group}>
                          <div className="mb-1 text-[12.5px] font-medium tracking-[0.12em] text-ink-muted">
                            {group.group}
                          </div>
                          <ul className="divide-y divide-ink/8 border-t border-ink/8">
                            {group.items.map((item, idx) => {
                              const rowKey = `${group.group}-${idx}`;
                              const checked = preppedKeys.has(rowKey);
                              const thumb = ingredientThumbMap.get(rowKey) ?? {
                                image: null,
                                alt: item.name,
                                ingredientId: undefined,
                                herbId: undefined,
                              };
                              return (
                                <li key={rowKey} className="flex items-center gap-2.5 py-2">
                                  <button
                                    type="button"
                                    onClick={() => togglePrepped(rowKey)}
                                    aria-label={`标记「${item.name}」${checked ? '未备好' : '已备好'}`}
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-[background-color,border-color,transform] duration-150 active:scale-90 cursor-pointer ${
                                      checked
                                        ? 'border-celadon bg-celadon text-[#F6F1E7]'
                                        : 'border-ink/25 bg-transparent hover:border-cinnabar/60'
                                    }`}
                                  >
                                    {checked && <InkCheckmark className="h-3 w-3" strokeWidth={2.4} />}
                                  </button>

                                  {thumb.image && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (thumb.herbId && onJumpToHerb) onJumpToHerb(thumb.herbId);
                                        else if (thumb.ingredientId)
                                          onSelectIngredientFromDetail(thumb.ingredientId);
                                      }}
                                      title={`查看「${thumb.alt}」更多搭配`}
                                      className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-xuan-warm/60 cursor-pointer"
                                    >
                                      <img
                                        src={thumb.image}
                                        alt={thumb.alt}
                                        loading="lazy"
                                        decoding="async"
                                        onError={(e) => {
                                          (e.currentTarget.parentElement as HTMLElement).style.display =
                                            'none';
                                        }}
                                        className="h-full w-full object-cover"
                                      />
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => togglePrepped(rowKey)}
                                    className="flex min-w-0 flex-1 items-baseline justify-between gap-2 text-left text-[14.5px] sm:text-[15px] cursor-pointer"
                                  >
                                    <span className="min-w-0 truncate">
                                      <span
                                        className={`ink-strike ${checked ? 'ink-strike-done' : 'text-ink'}`}
                                      >
                                        {item.name}
                                        {item.note && (
                                          <span className="ml-1 text-[12.5px] text-ink-muted">
                                            （{portionText(recipe, item.note, servings)}）
                                          </span>
                                        )}
                                      </span>
                                    </span>
                                    <span className="shrink-0 font-medium text-[14px] text-ink-secondary tabular-nums sm:text-[14.5px]">
                                      {formatAmount(item.amount, scale)} {item.unit}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <p className="mt-3 border-t border-ink/8 pt-2.5 text-[12.5px] leading-relaxed text-ink-muted">
                      量勺换算：1 勺 ≈ 15ml · 1 小勺 ≈ 5g · 1 碗 ≈
                      250ml（调料碗汁建议开火前先调匀，避免手忙脚乱）
                    </p>

                    {/* Desktop Add to Shopping Button */}
                    <div className="mt-4 hidden lg:block">
                      <CraftButton
                        variant={added ? 'celadon' : 'ink'}
                        size="md"
                        onClick={handleAddShopping}
                        className="w-full"
                      >
                        {added ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                        ) : (
                          <WovenBasketIcon className="h-3.5 w-3.5" strokeWidth={1.4} />
                        )}
                        <span>{added ? `已加入采买篮（${servings} 人份）` : '加入采买清单'}</span>
                      </CraftButton>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="p-4 pb-8 sm:p-7 lg:col-span-7">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.26, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <h2
                      id="recipe-detail-title"
                      className="hidden font-serif-cn text-3xl font-bold tracking-[0.06em] text-ink lg:block"
                    >
                      {recipe.name}
                    </h2>
                    <p className="mt-2.5 hidden text-sm leading-[1.8] text-ink-secondary lg:block">
                      {recipe.summary}
                    </p>
                  </motion.div>

                  {/* Desktop Primary Action Row */}
                  <div className="mt-5 hidden flex-wrap items-center gap-3 lg:flex">
                    <CraftButton
                      variant="seal"
                      size="md"
                      magnetic
                      onClick={() => onStartCooking(recipe, servings)}
                    >
                      <Play
                        className="btn-arrow-glide btn-arrow-glide-x h-3.5 w-3.5"
                        strokeWidth={1.7}
                        fill="currentColor"
                      />
                      <span>{canResume ? '继续第 ' + (resumeStep + 1) + ' 步' : '进入专注下厨'}</span>
                    </CraftButton>

                    {recipe.isCustom && (
                      <div className="flex items-center gap-2 ml-auto">
                        <button
                          type="button"
                          onClick={() => onEditCustom?.(recipe)}
                          className="inline-flex h-8 items-center gap-1 text-xs text-ink-secondary hover:text-ink cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          编辑
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!confirmDelete) {
                              setConfirmDelete(true);
                              return;
                            }
                            onDeleteCustom?.(recipe.id);
                            onClose();
                          }}
                          className={`inline-flex h-8 items-center gap-1 text-xs cursor-pointer ${
                            confirmDelete
                              ? 'font-semibold text-cinnabar underline'
                              : 'text-cinnabar hover:underline'
                          }`}
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          {confirmDelete ? '确认删除？' : '删除'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Mobile custom edit/delete links */}
                  {recipe.isCustom && (
                    <div className="mb-3 flex items-center gap-4 lg:hidden">
                      <button
                        type="button"
                        onClick={() => onEditCustom?.(recipe)}
                        className="inline-flex items-center gap-1 text-xs text-ink-secondary cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} /> 编辑私房菜
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!confirmDelete) {
                            setConfirmDelete(true);
                            return;
                          }
                          onDeleteCustom?.(recipe.id);
                          onClose();
                        }}
                        className={`inline-flex items-center gap-1 text-xs cursor-pointer ${
                          confirmDelete ? 'font-semibold text-cinnabar underline' : 'text-cinnabar'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />{' '}
                        {confirmDelete ? '确认删除？' : '删除'}
                      </button>
                    </div>
                  )}

                  <div className="ink-divider my-5 hidden lg:block" />

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: 0.09, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <h3 className="font-serif-cn text-base font-bold tracking-[0.08em] text-ink sm:text-lg">
                      制作步骤{' '}
                      <span className="ml-1 font-num text-xs font-normal text-ink-muted">
                        共 {recipe.steps.length} 步
                      </span>
                    </h3>
                    <ol className="mt-4 divide-y divide-ink/8">
                      {recipe.steps.map((step, idx) => (
                        <li key={idx} className="flex gap-3.5 py-4 first:pt-1">
                          <span className="font-num text-[20px] font-semibold leading-none text-cinnabar/85 w-5 shrink-0 pt-0.5 tabular-nums">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-serif-cn text-[16px] font-bold text-ink sm:text-[17px]">
                                {step.title}
                              </h4>
                              {step.durationSeconds && (
                                <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-amber-broth tabular-nums">
                                  <FireLevelIcon
                                    level={step.durationSeconds >= 600 ? 1 : 2}
                                    className="h-3.5 w-3.5"
                                  />
                                  {formatDuration(step.durationSeconds)}
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-[15px] leading-[1.85] text-ink-secondary sm:text-[15.5px]">
                              {stepText(recipe, idx, servings)}
                            </p>
                            {step.tip && (
                              <p className="mt-2 text-[13.5px] leading-relaxed text-celadon-deep sm:text-[14px]">
                                诀窍：{portionText(recipe, step.tip, servings)}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </motion.div>

                  {recipe.wellnessMeta && (
                    <section className="mt-6 border-t border-ink/15 pt-5 text-base leading-loose">
                      <h3 className="font-serif-cn font-bold text-celadon-deep">
                        {recipe.wellnessMeta.slot} · {recipe.wellnessMeta.texture}
                      </h3>
                      <p>软烂做法　{recipe.wellnessMeta.soft}</p>
                      <p>纤维来源　{recipe.wellnessMeta.fiber.join('、') || '建议另配一份蔬菜'}</p>
                      <p>
                        同类换菜　
                        {allRecipes
                          .filter((r) => r.wellnessMeta && r.subTag === recipe.subTag && r.id !== recipe.id)
                          .sort(
                            (a, b) =>
                              Number(b.name === recipe.wellnessMeta?.swap) -
                              Number(a.name === recipe.wellnessMeta?.swap),
                          )[0]?.name ?? '暂无符合忌口的同类菜'}
                      </p>
                    </section>
                  )}
                  {recipe.chefTips.length > 0 && (
                    <div className="mt-5 border-t border-ink/10 pt-5">
                      <h3 className="font-serif-cn text-sm font-bold text-ink">家常小贴士</h3>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                        {recipe.chefTips.map((tip, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cinnabar/70" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Household Private Notes & Check-in */}
                  <div className="mt-6 border-t border-ink/10 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-serif-cn text-sm font-bold text-ink">私房笔记</h3>
                        <p className="text-[11px] text-ink-muted">{desktop ? '笔记自动保存在本机' : '自动保存并同步至极空间 NAS'}</p>
                      </div>
                      <CraftButton
                        variant={cookedJustNow ? 'celadon' : 'slip'}
                        size="sm"
                        onClick={() => {
                          onMarkCooked(recipe.id);
                          setCookedJustNow(true);
                          setTimeout(() => setCookedJustNow(false), 2000);
                        }}
                        className="h-7 px-2.5 text-[11px]"
                      >
                        <Check className="h-3 w-3" strokeWidth={1.8} />
                        <span>
                          {cookedJustNow
                            ? '已打卡'
                            : `做过 +1${(noteEntry?.cookedCount ?? 0) > 0 ? `（${noteEntry?.cookedCount}）` : ''}`}
                        </span>
                      </CraftButton>
                    </div>
                    <button
                      className="min-h-11 text-sm text-celadon-deep"
                      onClick={() => {
                        const v = noteDraft.includes('家人喜欢')
                          ? noteDraft.replace('家人喜欢', '').trim()
                          : ('家人喜欢 ' + noteDraft).trim();
                        setNoteDraft(v);
                        onSaveNote(recipe.id, v);
                      }}
                    >
                      {noteDraft.includes('家人喜欢') ? '✓ 家人喜欢' : '＋ 标记家人喜欢'}
                    </button>
                    <textarea
                      rows={2}
                      value={noteDraft}
                      onFocus={() => {
                        noteFocusedRef.current = true;
                      }}
                      onBlur={() => {
                        noteFocusedRef.current = false;
                      }}
                      onChange={(e) => {
                        setNoteDraft(e.target.value);
                        onSaveNote(recipe.id, e.target.value);
                      }}
                      placeholder="记下自家口味微调，例如少放半勺生抽…"
                      className="mt-2.5 w-full rounded-[2px] border border-ink/12 bg-silk p-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-celadon focus:outline-none"
                    />
                  </div>

                  {/* Smart Pairing & Related Recipes */}
                  {(related.pairing || related.similar.length > 0) && (
                    <div className="mt-7 border-t border-ink/10 pt-5">
                      <h3 className="font-serif-cn text-sm font-bold text-ink">搭档荐食</h3>
                      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[related.pairing, ...related.similar]
                          .filter((r): r is Recipe => Boolean(r))
                          .slice(0, 4)
                          .map((r, i) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => onOpenRelatedRecipe(r)}
                              className="group text-left cursor-pointer"
                            >
                              <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-xuan-warm">
                                <DishImage
                                  src={r.image}
                                  alt={r.name}
                                  label={r.name}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  loading="lazy"
                                />
                              </div>
                              <div className="mt-1.5 text-[12px] text-cinnabar-deep">
                                {i === 0 && related.pairing
                                  ? r.category === 'soup'
                                    ? '解腻配汤'
                                    : '佐汤好菜'
                                  : '同源好味'}
                              </div>
                              <div className="truncate font-serif-cn text-[14px] font-semibold text-ink">
                                {r.name}
                              </div>
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Fixed Compact Bottom Action Bar */}
            <div className="relative flex shrink-0 items-center gap-2 border-t border-ink/10 bg-silk px-4 pt-2.5 pb-safe lg:hidden">
              <CraftButton
                variant={added ? 'celadon' : 'ink'}
                size="sm"
                onClick={handleAddShopping}
                className="h-10 shrink-0 px-3"
              >
                {added ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <WovenBasketIcon className="h-3.5 w-3.5" strokeWidth={1.45} />
                )}
                <span>{added ? '已加' : '采买'}</span>
              </CraftButton>

              <CraftButton
                variant="seal"
                size="sm"
                onClick={() => onStartCooking(recipe, servings)}
                className="h-10 flex-1 text-[13px]"
              >
                <Play
                  className="btn-arrow-glide btn-arrow-glide-x h-3.5 w-3.5"
                  strokeWidth={1.7}
                  fill="currentColor"
                />
                <span>{canResume ? '继续下厨' : '开始下厨'}</span>
              </CraftButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
