import { ModalFocus } from './ModalFocus';
import { Archive, Prep } from './Scenes';
import type { FamilyState } from '../types/family';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp, Cloud, CloudOff, Plus, Trash2, X } from 'lucide-react';
import { InkCheckmark } from './InkCheckmark';
import { ThreadBookmarkIcon, WovenBasketIcon } from './ChineseIcons';
import { CUISINE_MAP } from '../data/cuisines';
import { formatAmount } from '../utils/format';
import { withMediaVersion } from '../utils/assetUrl';
import { mergeShoppingItems, type MergedShoppingItem } from '../utils/shoppingMerger';
import type { SyncStatus } from '../types/family';
import type { Recipe, ShoppingItem } from '../types/recipe';

interface PantryDrawerProps {
  onPrepShopping: (recipes: Recipe[], people: number) => void;
  open: boolean;
  family: FamilyState;
  recipes: Recipe[];
  tab: 'saved' | 'shopping' | 'records';
  onTabChange: (t: 'saved' | 'shopping') => void;
  onClose: () => void;
  savedRecipes: Recipe[];
  shoppingItems: ShoppingItem[];
  syncStatus: SyncStatus;
  onOpenRecipe: (r: Recipe) => void;
  onOpenCustomModal: () => void;
  onToggleSave: (id: string) => void;
  onToggleShoppingCheck: (ids: string[]) => void;
  onClearCheckedShopping: () => void;
  onClearAllShopping: () => void;
}

const NEEDED_STAPLES_KEY = 'shanhai_needed_staples_v1';

function readNeededStaples(): Set<string> {
  try {
    const raw = localStorage.getItem(NEEDED_STAPLES_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return new Set(arr.filter((x): x is string => typeof x === 'string'));
  } catch {
    // ignore
  }
  return new Set();
}

export function PantryDrawer({
  onPrepShopping,
  open,
  tab,
  onTabChange,
  onClose,
  family,
  recipes,
  savedRecipes,
  shoppingItems,
  syncStatus,
  onOpenRecipe,
  onOpenCustomModal,
  onToggleSave,
  onToggleShoppingCheck,
  onClearCheckedShopping,
  onClearAllShopping,
}: PantryDrawerProps) {
  const [viewMode, setViewMode] = useState<'zone' | 'recipe'>('zone');
  const [staplesOpen, setStaplesOpen] = useState(false);
  const [neededStaples, setNeededStaples] = useState<Set<string>>(() => readNeededStaples());

  useEffect(() => {
    try {
      localStorage.setItem(NEEDED_STAPLES_KEY, JSON.stringify([...neededStaples]));
    } catch {
      // ignore
    }
  }, [neededStaples]);

  // Escape handling is centralized in App.tsx by overlay priority

  const toggleNeededStaple = (name: string) => {
    setNeededStaples((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const groupedByRecipe = useMemo(() => {
    const map = new Map<string, { recipeName: string; items: ShoppingItem[] }>();
    for (const item of shoppingItems) {
      const existing = map.get(item.recipeId);
      if (existing) existing.items.push(item);
      else map.set(item.recipeId, { recipeName: item.recipeName, items: [item] });
    }
    return map;
  }, [shoppingItems]);

  const mergedByZone = useMemo(() => mergeShoppingItems(shoppingItems), [shoppingItems]);

  const { freshZones, stapleEntries } = useMemo(() => {
    const fresh = new Map<string, MergedShoppingItem[]>();
    const staples: MergedShoppingItem[] = [];
    for (const [zone, entries] of mergedByZone.entries()) {
      const activeList: MergedShoppingItem[] = [];
      for (const entry of entries) {
        if (entry.isStaple && !neededStaples.has(entry.name)) {
          staples.push(entry);
        } else {
          activeList.push(entry);
        }
      }
      if (activeList.length > 0) fresh.set(zone, activeList);
    }
    return { freshZones: fresh, stapleEntries: staples };
  }, [mergedByZone, neededStaples]);

  const hasChecked = shoppingItems.some((i) => i.checked);
  const uncheckedCount = useMemo(() => {
    let total = 0;
    for (const entries of freshZones.values()) {
      for (const entry of entries) {
        if (!entry.checked) total += 1;
      }
    }
    return total;
  }, [freshZones]);

  const desktop = import.meta.env.MODE === 'desktop';
  const syncLabel = desktop
    ? syncStatus === 'error' ? '本机写入异常，请检查可用空间'
      : syncStatus === 'syncing' ? '正在保存' : '本机保存'
    : syncStatus === 'nas-synced'
      ? '已同步至 NAS'
      : syncStatus === 'syncing'
        ? '极空间同步中'
        : syncStatus === 'error'
          ? '同步异常(本机已存)'
          : '本机缓存';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="收藏与采买清单"
        >
          <ModalFocus />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141210]/58"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%', transition: { duration: 0.2, ease: [0.32, 0.72, 0, 1] } }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="relative z-10 flex h-[100dvh] w-full max-w-md flex-col border-l border-ink/12 bg-xuan will-change-transform"
          >
            {/* Direction-C Hairline Tabs Header */}
            <div className="border-b border-ink/10 bg-silk px-5 pt-3.5 pb-3 space-y-2.5">
              <div className="flex items-center justify-between border-b border-ink/10 pb-2.5">
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => onTabChange('saved')}
                    className={`relative inline-flex items-center gap-1.5 pb-1 text-[14.5px] transition-colors cursor-pointer ${
                      tab !== 'shopping'
                        ? 'font-serif-cn font-bold text-ink'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <ThreadBookmarkIcon className="h-3.5 w-3.5" filled={tab !== 'shopping'} />
                    已藏 ({savedRecipes.length})
                    {tab !== 'shopping' && (
                      <motion.span
                        layoutId="pantry-tab-underline"
                        className="absolute inset-x-0 bottom-[-11px] h-[1.5px] bg-cinnabar"
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onTabChange('shopping')}
                    className={`relative inline-flex items-center gap-1.5 pb-1 text-[14.5px] transition-colors cursor-pointer ${
                      tab === 'shopping'
                        ? 'font-serif-cn font-bold text-celadon-deep'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <WovenBasketIcon className="h-3.5 w-3.5" />
                    采买 ({uncheckedCount})
                    {tab === 'shopping' && (
                      <motion.span
                        layoutId="pantry-tab-underline"
                        className="absolute inset-x-0 bottom-[-11px] h-[1.5px] bg-celadon"
                      />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="关闭抽屉"
                  className="flex h-8 w-8 items-center justify-center rounded-[2px] text-ink-secondary hover:text-ink transition-colors cursor-pointer"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 text-[12.5px]">
                <span className="inline-flex items-center gap-1 text-ink-muted">
                  {desktop ? null : syncStatus === 'nas-synced' || syncStatus === 'syncing' ? (
                    <Cloud className="h-3.5 w-3.5 text-celadon" strokeWidth={1.7} />
                  ) : (
                    <CloudOff className="h-3.5 w-3.5 opacity-70" strokeWidth={1.6} />
                  )}
                  {syncLabel}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCustomModal();
                  }}
                  className="inline-flex items-center gap-1 border-b border-cinnabar/45 pb-0.5 text-[12.5px] font-medium text-cinnabar-deep hover:border-cinnabar cursor-pointer"
                >
                  <Plus className="h-3 w-3" strokeWidth={2} />
                  录入私房菜
                </button>
              </div>

              {tab === 'shopping' && shoppingItems.length > 0 && (
                <div className="flex items-center gap-4 pt-0.5 text-[13px]">
                  <button
                    type="button"
                    onClick={() => setViewMode('zone')}
                    className={`pb-0.5 transition-colors cursor-pointer ${
                      viewMode === 'zone'
                        ? 'border-b border-celadon font-semibold text-celadon-deep'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    按逛菜区合并
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('recipe')}
                    className={`pb-0.5 transition-colors cursor-pointer ${
                      viewMode === 'recipe'
                        ? 'border-b border-ink font-semibold text-ink'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    按菜品分组
                  </button>
                </div>
              )}
            </div>

            {/* Body */}
            <div
              data-lenis-prevent
              className="sheet-scroll ink-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5"
            >
              {tab === 'shopping' && (
                <Prep
                  recipes={recipes}
                  shop={onPrepShopping}
                  open={(r) => {
                    onClose();
                    onOpenRecipe(r);
                  }}
                />
              )}
              {tab !== 'shopping' && (
                <Archive
                  expanded={tab === 'records'}
                  recipes={recipes}
                  family={family}
                  open={(r) => {
                    onClose();
                    onOpenRecipe(r);
                  }}
                />
              )}
              {tab !== 'shopping' ? (
                savedRecipes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <span className="seal-stamp-outline h-10 w-10 text-sm">藏</span>
                    <p className="mt-4 font-serif-cn text-base font-bold text-ink">还没有收藏食谱</p>
                    <p className="mt-1 text-xs text-ink-muted">点菜品右上角书签即可存进家庭菜谱本。</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-ink/10 border-t border-b border-ink/10">
                    {savedRecipes.map((r) => {
                      const c = CUISINE_MAP.get(r.cuisineId);
                      return (
                        <li key={r.id} className="flex items-center gap-3 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenRecipe(r);
                            }}
                            className="h-14 w-18 shrink-0 overflow-hidden rounded-[2px] bg-xuan-warm cursor-pointer"
                          >
                            <img
                              src={withMediaVersion(r.image)}
                              alt={r.name}
                              className="h-full w-full object-cover"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenRecipe(r);
                            }}
                            className="flex-1 text-left cursor-pointer min-w-0"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="truncate font-serif-cn text-[15.5px] font-bold text-ink">
                                {r.name}
                              </span>
                              {r.isCustom && (
                                <span className="shrink-0 text-[11.5px] font-medium text-cinnabar-deep">
                                  私房
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-[12.5px] text-ink-muted">
                              {c?.name} · {r.prepTime + r.cookTime} 分钟 · {r.difficulty}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSave(r.id)}
                            aria-label={`移除收藏 ${r.name}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center text-ink-muted hover:text-cinnabar transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )
              ) : shoppingItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <span className="seal-stamp-outline h-10 w-10 text-sm">单</span>
                  <p className="mt-4 font-serif-cn text-base font-bold text-ink">采买清单还是空的</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    从菜谱详情、摇签或周末备餐加入食材，清单会按采购区域自动归类。
                  </p>
                </div>
              ) : viewMode === 'zone' ? (
                <div className="space-y-6">
                  {[...freshZones.entries()].map(([zone, entries]) => (
                    <div key={zone}>
                      <div className="mb-1.5 flex items-center justify-between">
                        <h3 className="font-serif-cn text-sm font-bold text-ink">{zone}</h3>
                        <span className="font-num text-[11px] text-ink-muted">{entries.length} 项</span>
                      </div>
                      <ul className="divide-y divide-ink/8 border-t border-b border-ink/10">
                        {entries.map((entry) => (
                          <li key={entry.key} className="flex items-start justify-between gap-2 py-2.5">
                            <button
                              type="button"
                              onClick={() => onToggleShoppingCheck(entry.itemIds)}
                              className="flex min-w-0 flex-1 items-start gap-2.5 text-left text-[14px] cursor-pointer"
                            >
                              <span
                                className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-[background-color,border-color,transform] duration-150 group-active:scale-90 ${
                                  entry.checked
                                    ? 'border-celadon bg-celadon text-[#F6F1E7]'
                                    : 'border-ink/25 bg-transparent'
                                }`}
                              >
                                {entry.checked && <InkCheckmark className="h-3 w-3" strokeWidth={2.4} />}
                              </span>
                              <span className="min-w-0">
                                <span
                                  className={`ink-strike ${entry.checked ? 'ink-strike-done' : 'text-ink font-medium'}`}
                                >
                                  {entry.name}
                                </span>
                                <span className="block truncate text-[12px] text-ink-muted mt-0.5">
                                  {entry.sources.slice(0, 3).join('、')}
                                  {entry.sources.length > 3 && ` 等${entry.sources.length}道`}
                                </span>
                              </span>
                            </button>
                            <div className="flex shrink-0 items-center gap-2">
                              {entry.isStaple && neededStaples.has(entry.name) && (
                                <button
                                  type="button"
                                  onClick={() => toggleNeededStaple(entry.name)}
                                  className="text-[10px] text-ink-muted hover:text-celadon-deep cursor-pointer"
                                >
                                  改回常备
                                </button>
                              )}
                              <span className="font-medium text-[13.5px] text-ink-secondary tabular-nums">
                                {formatAmount(entry.totalAmount, 1)} {entry.unit}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  {/* Collapsible Pantry Staples Rack */}
                  {stapleEntries.length > 0 && (
                    <div className="border-t border-dashed border-ink/15 pt-4">
                      <button
                        type="button"
                        onClick={() => setStaplesOpen((o) => !o)}
                        className="flex w-full items-center justify-between text-left cursor-pointer"
                      >
                        <div>
                          <span className="font-serif-cn text-xs font-semibold text-ink-secondary">
                            家中常备调味架（默认折叠）
                          </span>
                          <span className="ml-2 font-num text-[11px] text-ink-muted">
                            {stapleEntries.length} 项
                          </span>
                        </div>
                        {staplesOpen ? (
                          <ChevronUp className="h-3.5 w-3.5 text-ink-muted" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
                        )}
                      </button>

                      <AnimatePresence initial={false}>
                        {staplesOpen && (
                          <motion.ul
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 divide-y divide-ink/8 overflow-hidden border-t border-ink/8 text-xs"
                          >
                            {stapleEntries.map((entry) => (
                              <li key={entry.key} className="flex items-center justify-between gap-2 py-2">
                                <div className="min-w-0 truncate text-[13.5px] text-ink-muted">
                                  <span>{entry.name}</span>
                                  <span className="ml-2 text-[12px] tabular-nums">
                                    {formatAmount(entry.totalAmount, 1)} {entry.unit}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => toggleNeededStaple(entry.name)}
                                  className="shrink-0 text-[12.5px] text-cinnabar hover:underline cursor-pointer"
                                >
                                  + 家里缺了
                                </button>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {[...groupedByRecipe.entries()].map(([recipeId, group]) => (
                    <div key={recipeId}>
                      <h3 className="mb-1.5 font-serif-cn text-sm font-bold text-ink">{group.recipeName}</h3>
                      <ul className="divide-y divide-ink/8 border-t border-b border-ink/10">
                        {group.items.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => onToggleShoppingCheck([item.id])}
                              className="flex w-full items-center justify-between gap-3 py-2.5 text-left text-xs cursor-pointer"
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-[background-color,border-color,transform] duration-150 ${
                                    item.checked
                                      ? 'border-celadon bg-celadon text-[#F6F1E7]'
                                      : 'border-ink/25 bg-transparent'
                                  }`}
                                >
                                  {item.checked && <InkCheckmark className="h-3 w-3" strokeWidth={2.4} />}
                                </span>
                                <span className="min-w-0 truncate">
                                  <span
                                    className={`ink-strike ${item.checked ? 'ink-strike-done' : 'text-ink'}`}
                                  >
                                    {item.name}
                                  </span>
                                </span>
                              </span>
                              <span className="shrink-0 text-[11px] text-ink-muted tabular-nums">
                                {formatAmount(item.amount, 1)} {item.unit}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer for shopping actions */}
            {tab === 'shopping' && shoppingItems.length > 0 && (
              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-ink/10 bg-silk px-5 pt-3 pb-safe">
                <button
                  type="button"
                  onClick={onClearCheckedShopping}
                  disabled={!hasChecked}
                  className="text-xs text-celadon-deep hover:underline disabled:opacity-40 cursor-pointer"
                >
                  清除已购项
                </button>
                <button
                  type="button"
                  onClick={onClearAllShopping}
                  className="text-xs text-ink-muted hover:text-cinnabar cursor-pointer"
                >
                  清空全部
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
