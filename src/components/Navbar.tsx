import { ModalFocus } from './ModalFocus';
import { SheetHandle } from './SheetHandle';
import { findTopics } from '../data/dietTopics';
import { settings } from './Reading';
import { useMemo, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { BookOpen, Home, User, Sprout, Settings, Search, X } from 'lucide-react';
import { SealMark } from './SealMark';
import {
  BambooLeafIcon,
  BambooSteamerIcon,
  ClayPotIcon,
  FortuneShakerIcon,
  HerbMortarIcon,
  ThreadBookmarkIcon,
  WovenBasketIcon,
} from './ChineseIcons';
import { INGREDIENTS } from '../data/ingredients';
import { HERBS } from '../data/herbs';
import { withMediaVersion } from '../utils/assetUrl';
import type { HerbItem, Recipe, VolumeId } from '../types/recipe';

interface NavbarProps {
  onTopic: (name: string) => void;
  activeVolume: VolumeId;
  onSelectVolume: (v: VolumeId) => void;
  onOpenInspiration: () => void;
  onOpenPantry: (tab: 'saved' | 'shopping' | 'records') => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onJumpToIngredient: (ingredientId: string) => void;
  onJumpToHerb: (herb: HerbItem) => void;
  allRecipes: Recipe[];
  savedCount: number;
  shoppingCount: number;
  searchOpen: boolean;
  onSearchOpenChange: (open: boolean) => void;
}

const VOLUMES: {
  id: VolumeId;
  short: string;
  label: string;
  Icon: typeof ClayPotIcon | typeof Sprout;
  dotColor: string;
  activeText: string;
}[] = [
  {
    id: 'home',
    short: '家常',
    label: '山海家常',
    Icon: ClayPotIcon,
    dotColor: '#B33A2B',
    activeText: 'text-cinnabar',
  },
  {
    id: 'pastry',
    short: '面点',
    label: '麦香面点',
    Icon: BambooSteamerIcon,
    dotColor: '#94642C',
    activeText: 'text-[var(--pastry-accent)]',
  },
  {
    id: 'fitness',
    short: '轻膳',
    label: '轻膳体态',
    Icon: BambooLeafIcon,
    dotColor: '#587874',
    activeText: 'text-celadon-deep',
  },
  {
    id: 'herbs',
    short: '本草',
    label: '本草食养',
    Icon: HerbMortarIcon,
    dotColor: '#7A512B',
    activeText: 'text-[var(--herb-accent-text)]',
  },
  {
    id: 'wellness',
    short: '颐养',
    label: '颐养食笺',
    Icon: Sprout,
    dotColor: '#48634F',
    activeText: 'text-celadon-deep',
  },
];

export function Navbar({
  onTopic,
  activeVolume,
  onSelectVolume,
  onOpenInspiration,
  onOpenPantry,
  onOpenRecipe,
  onJumpToIngredient,
  onJumpToHerb,
  allRecipes,
  savedCount,
  shoppingCount,
  searchOpen,
  onSearchOpenChange,
}: NavbarProps) {
  const [sheet, setSheet] = useState('');

  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheet('');
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  const [searchText, setSearchText] = useState('');
  const setSearchOpen = onSearchOpenChange;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const totalBadge = shoppingCount > 0 ? shoppingCount : savedCount;
  const { scrollYProgress } = useScroll();
  const readingProgress = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });
  const scrollInkColor: Record<VolumeId, string> = {
    home: '#B33A2B',
    pastry: '#94642C',
    fitness: '#587874',
    wellness: '#48634F',
    herbs: '#7A512B',
  };

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 60);
  }, [searchOpen]);

  const searchResults = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return null;
    return {
      recipes: allRecipes
        .filter((r) =>
          /^(\d+)分钟$/.test(q)
            ? r.prepTime + r.cookTime <= parseInt(q)
            : `${r.name} ${r.pinyin} ${r.subTag} ${r.summary} ${r.ingredients.flatMap((g) => g.items.map((i) => i.name)).join(' ')} ${r.wellnessMeta ? '老人 长辈 爸妈 牙口不好 软烂 ' + (r.wellnessMeta.fiber.length ? '便秘 通便 排便' : '') : ''}`
                .toLowerCase()
                .includes(q),
        )
        .slice(0, 8),
      ingredients: INGREDIENTS.filter((i) => i.name.toLowerCase().includes(q)).slice(0, 6),
      herbs: HERBS.filter((h) => `${h.name} ${h.pinyin} `.toLowerCase().includes(q)).slice(0, 6),
    };
  }, [searchText, allRecipes]);

  const volLabel: Record<VolumeId, string> = {
    home: '家常',
    pastry: '面点',
    fitness: '轻膳',
    wellness: '颐养',
    herbs: '本草',
  };

  return (
    <>
      {/* Desktop Direction-C Fixed Left Vertical Spine Rail (68px) */}
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden w-[68px] overflow-y-auto flex-col items-center justify-between border-r border-ink/10 bg-silk/94 py-6 backdrop-blur-md lg:flex"
        aria-label="书脊主导航"
      >
        {/* Top Vertical Brand */}
        <button
          type="button"
          onClick={() => {
            onSelectVolume('home');
          }}
          className="group flex flex-col items-center gap-2.5 cursor-pointer"
          aria-label="回到山海食笺首页"
          title="山海食笺 · 回到首页"
        >
          <SealMark text="食" size="sm" className="transition-transform duration-300 group-hover:-rotate-3" />
          <span className="writing-vertical font-serif-cn text-[13.5px] font-bold tracking-[0.26em] text-ink">
            山海食笺
          </span>
        </button>

        {/* Middle Vertical 4-Volume Index */}
        <nav className="flex flex-col items-center gap-3" aria-label="五卷导航">
          {VOLUMES.map((vol) => {
            const active = activeVolume === vol.id;
            return (
              <button
                key={vol.id}
                type="button"
                onClick={() => onSelectVolume(vol.id)}
                title={vol.label}
                aria-current={active ? 'page' : undefined}
                className={`relative writing-vertical font-serif-cn text-[13.5px] tracking-[0.22em] transition-colors cursor-pointer py-0.5 ${
                  active ? 'font-bold text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="spine-active-dot"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    style={{ backgroundColor: vol.dotColor }}
                    className="absolute -left-3.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full"
                    aria-hidden="true"
                  />
                )}
                {vol.short}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="全局检索"
            title="检索 (⌘K)"
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary hover:bg-xuan-warm hover:text-ink transition-colors cursor-pointer"
          >
            <Search className="h-[16px] w-[16px]" strokeWidth={1.35} />
          </button>

          <button
            type="button"
            onClick={onOpenInspiration}
            aria-label="摇一桌两菜一汤"
            title="竹签寻味 · 两菜一汤"
            className="flex h-8 w-8 items-center justify-center rounded-full text-cinnabar hover:bg-cinnabar-soft transition-colors cursor-pointer"
          >
            <FortuneShakerIcon className="h-[16px] w-[16px]" strokeWidth={1.35} />
          </button>

          <button
            type="button"
            onClick={() => onOpenPantry(shoppingCount > 0 ? 'shopping' : 'saved')}
            aria-label={`打开收藏与采买（收藏 ${savedCount}，待买 ${shoppingCount}）`}
            title="收藏与采买清单"
            className="relative flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary hover:bg-xuan-warm hover:text-ink transition-colors cursor-pointer"
          >
            {shoppingCount > 0 ? (
              <WovenBasketIcon className="h-[16px] w-[16px]" strokeWidth={1.35} />
            ) : (
              <ThreadBookmarkIcon className="h-[16px] w-[16px]" strokeWidth={1.35} />
            )}
            {totalBadge > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-celadon px-1 font-num text-[9px] font-bold leading-none text-[#F6F1E7]">
                {totalBadge}
              </span>
            )}
          </button>
          <button
            onClick={settings}
            className="grid place-items-center w-10 h-10 cursor-pointer"
            aria-label="阅读与显示"
            title="阅读与显示"
          >
            <Settings size={18} />
          </button>
        </div>

        {/* Vertical Scroll-Linked Reading Progress Ink Thread */}
        <motion.div
          style={{
            scaleY: readingProgress,
            transformOrigin: '50% 0%',
            backgroundColor: scrollInkColor[activeVolume],
          }}
          className="pointer-events-none absolute inset-y-0 right-0 w-[2px] opacity-75"
          aria-hidden="true"
        />
      </aside>

      {/* Mobile / Tablet Minimal 48px Top Header (Borderless Hairline Glyphs) */}
      <header className="sticky top-0 z-30 border-b border-ink/8 bg-xuan/94 backdrop-blur-md lg:hidden">
        <div className="flex h-12 items-center justify-between px-4">
          <button
            type="button"
            onClick={() => {
              onSelectVolume('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 cursor-pointer"
            aria-label="回到山海食笺首页"
          >
            <SealMark text="食" size="sm" />
            <span className="font-serif-cn text-[17px] font-bold tracking-[0.16em] text-ink">山海食笺</span>
          </button>

          <div className="flex items-center -mr-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="全局检索"
              className="flex h-10 w-10 items-center justify-center text-ink-secondary active:text-ink cursor-pointer"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.4} />
            </button>

            <button
              type="button"
              onClick={() => onOpenPantry(shoppingCount > 0 ? 'shopping' : 'saved')}
              aria-label={`打开收藏与采买清单（收藏 ${savedCount}，待买 ${shoppingCount}）`}
              className="relative flex h-10 w-10 items-center justify-center text-ink-secondary active:text-ink cursor-pointer"
            >
              {shoppingCount > 0 ? (
                <WovenBasketIcon className="h-[18px] w-[18px]" strokeWidth={1.4} />
              ) : (
                <ThreadBookmarkIcon className="h-[18px] w-[18px]" strokeWidth={1.4} />
              )}
              {totalBadge > 0 && (
                <span className="absolute right-1.5 top-2 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-celadon px-1 font-num text-[9px] font-bold leading-none text-[#F6F1E7]">
                  {totalBadge}
                </span>
              )}
            </button>
          </div>
        </div>
        <motion.div
          style={{
            scaleX: readingProgress,
            transformOrigin: '0% 50%',
            backgroundColor: scrollInkColor[activeVolume],
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] opacity-75"
          aria-hidden="true"
        />
      </header>

      {/* Mobile / Tablet Fixed Bottom 5-Item Thumb Tab Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-ink/10 bg-silk/96 backdrop-blur-md lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="底部导航"
      >
        {(
          [
            ['首页', Home, () => onSelectVolume('home')],
            ['食笺', BookOpen, () => setSheet('食笺')],
            ['摇签', FortuneShakerIcon, onOpenInspiration],
            ['我的', User, () => setSheet('我的')],
          ] as const
        ).map(([label, Icon, click]) => (
          <button
            key={label}
            onClick={click}
            className={
              'h-[60px] flex flex-col items-center justify-center gap-1 text-[13px] ' +
              (label === (activeVolume === 'home' ? '首页' : '食笺')
                ? 'text-cinnabar font-bold'
                : 'text-ink-secondary')
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </button>
        ))}
      </nav>
      {sheet && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end" onClick={() => setSheet('')}>
          <div
            role="dialog"
            aria-label={sheet}
            className="mobile-menu w-full bg-silk p-5 max-h-[85dvh] overflow-auto"
          >
            <button aria-label="关闭菜单" className="float-right">
              <X />
            </button>
            <h2 className="font-serif-cn text-xl font-bold mb-4">{sheet}</h2>
            {sheet === '食笺' ? (
              VOLUMES.map((v) => (
                <button key={v.id} onClick={() => onSelectVolume(v.id)}>
                  <v.Icon className="w-5 h-5" />
                  {v.label}
                </button>
              ))
            ) : (
              <>
                <button onClick={() => onOpenPantry('saved')}>我的收藏 · 家庭忌口与私房菜</button>
                <button onClick={() => onOpenPantry('records')}>下厨记录</button>
                <button onClick={() => onOpenPantry('shopping')}>采买清单</button>
                <button onClick={settings}>阅读与显示</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Cross-Volume Global Search Sheet */}
      <AnimatePresence>
        {searchOpen && (
          <div
            className="fixed inset-0 z-[55] flex items-end justify-center p-0 sm:items-start sm:p-6 sm:pt-20"
            role="dialog"
            aria-modal="true"
            aria-label="全卷检索"
          >
            <ModalFocus />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              onClick={() => setSearchOpen(false)}
              className="absolute inset-0 bg-[#141210]/56"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.985, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.99,
                y: 4,
                transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] },
              }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              className="relative z-10 flex h-[86dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[20px] border-t border-ink/15 bg-xuan will-change-transform sm:h-auto sm:max-h-[76dvh] sm:rounded-[6px] sm:border"
            >
              <SheetHandle close={() => setSearchOpen(false)} />
              <div className="flex shrink-0 items-center gap-2.5 border-b border-ink/10 bg-silk px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.4} />
                <input
                  ref={inputRef}
                  type="search"
                  autoComplete="off"
                  spellCheck={false}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜菜名、食材或不适，如耳鸣…"
                  aria-label="全卷检索关键词"
                  className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="关闭搜索"
                  className="flex h-10 w-10 sm:h-8 sm:w-8 shrink-0 items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-[17px] w-[17px]" strokeWidth={1.5} />
                </button>
              </div>

              <div
                data-lenis-prevent
                className="sheet-scroll ink-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-safe"
              >
                {!searchResults ? (
                  <div className="py-2">
                    <div className="text-[11px] font-medium tracking-[0.08em] text-ink-muted">热门检索</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {['牛奶馒头', '白切鸡', '鸡胸肉', '黄芪', '陈皮', '排骨', '锅包肉', '馄饨'].map(
                        (term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setSearchText(term)}
                            className="h-7 rounded-[2px] border border-ink/14 bg-silk px-3 text-xs text-ink-secondary hover:border-cinnabar/50 hover:text-cinnabar-deep cursor-pointer"
                          >
                            {term}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                ) : !findTopics(searchText).length &&
                  searchResults.recipes.length === 0 &&
                  searchResults.ingredients.length === 0 &&
                  searchResults.herbs.length === 0 ? (
                  <p className="py-8 text-center text-xs text-ink-muted">
                    未找到与「{searchText}」相关的内容。
                  </p>
                ) : (
                  <div className="space-y-5">
                    {findTopics(searchText).map((t) => (
                      <button
                        className="block text-celadon-deep min-h-12 font-bold"
                        key={t.name}
                        onClick={() => {
                          setSearchOpen(false);
                          onTopic(t.name);
                        }}
                      >
                        饮食专题 · {t.name} →
                      </button>
                    ))}
                    {/通便|排便|便秘|爸妈|老人|长辈|牙口/.test(searchText) && (
                      <button
                        className="text-celadon-deep min-h-12 font-bold"
                        onClick={() => {
                          setSearchOpen(false);
                          onSelectVolume('wellness');
                        }}
                      >
                        颐养食笺 · 七日搭配与长辈饮食小记 →
                      </button>
                    )}
                    {searchResults.recipes.length > 0 && (
                      <div>
                        <div className="mb-2 text-[11px] font-medium tracking-[0.08em] text-ink-muted">
                          食谱
                        </div>
                        <ul className="divide-y divide-ink/8 border-t border-ink/8">
                          {searchResults.recipes.map((r) => (
                            <li key={r.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSearchOpen(false);
                                  onOpenRecipe(r);
                                }}
                                className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-silk/70 transition-colors cursor-pointer"
                              >
                                <img
                                  src={withMediaVersion(r.image)}
                                  alt={r.name}
                                  className="h-10 w-13 rounded-[2px] object-cover bg-xuan-warm shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate font-serif-cn text-sm font-bold text-ink">
                                    {r.name}
                                  </div>
                                  <div className="truncate text-[11px] text-ink-muted">
                                    {volLabel[r.volume ?? 'home']} · {r.subTag} · {r.prepTime + r.cookTime} 分
                                  </div>
                                </div>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {searchResults.ingredients.length > 0 && (
                      <div>
                        <div className="mb-2 text-[11px] font-medium tracking-[0.08em] text-ink-muted">
                          食材
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {searchResults.ingredients.map((ing) => (
                            <button
                              key={ing.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                onJumpToIngredient(ing.id);
                              }}
                              className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-ink/12 bg-silk pl-1 pr-3 text-xs text-ink hover:border-cinnabar/60 cursor-pointer"
                            >
                              <img
                                src={ing.image}
                                alt={ing.name}
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                                className="h-5 w-5 rounded-full object-cover bg-xuan-warm"
                              />
                              {ing.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.herbs.length > 0 && (
                      <div>
                        <div className="mb-2 text-[11px] font-medium tracking-[0.08em] text-ink-muted">
                          本草药材
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {searchResults.herbs.map((h) => (
                            <button
                              key={h.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                onJumpToHerb(h);
                              }}
                              className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[var(--herb-accent)]/25 bg-amber-soft/70 pl-1 pr-3 text-xs text-[var(--herb-accent-text)] hover:border-[var(--herb-accent)] cursor-pointer"
                            >
                              <img
                                src={h.image}
                                alt={h.name}
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                                className="h-5 w-5 rounded-full object-cover bg-xuan-warm"
                              />
                              {h.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
