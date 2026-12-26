import { useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { DishImage } from './DishImage';
import { ThreadBookmarkIcon } from './ChineseIcons';
import { CUISINE_MAP } from '../data/cuisines';
import { getAdvancePrepNotice } from '../utils/kitchenMeta';
import type { Recipe } from '../types/recipe';

interface HomeCuratedSectionsProps {
  recipes: Recipe[];
  savedIds: Set<string>;
  onOpenRecipe: (recipe: Recipe) => void;
  onToggleSave: (id: string) => void;
  onSelectSoups: () => void;
  onSelectInstantFilter: () => void;
}

const SIGNATURE_PREFERRED_IDS = [
  'gd-baiqie-ji',
  'sc-mapo-doufu',
  'hn-duojiao-yutou',
  'bj-zhajiangmian',
  'db-guobao-rou',
  'hb-lianou-paigu-tang',
  'gd-chizhi-paigu',
  'sc-huiguo-rou',
  'db-disanxian',
];

function pickDiverse<T extends Recipe>(pool: T[], count: number): T[] {
  const result: T[] = [];
  const usedIds = new Set<string>();
  const usedCuisines = new Set<string>();

  for (const r of pool) {
    if (result.length >= count) break;
    if (!usedCuisines.has(r.cuisineId)) {
      result.push(r);
      usedIds.add(r.id);
      usedCuisines.add(r.cuisineId);
    }
  }
  for (const r of pool) {
    if (result.length >= count) break;
    if (!usedIds.has(r.id)) {
      result.push(r);
      usedIds.add(r.id);
    }
  }
  return result;
}

function CuratedBookmark({
  isSaved,
  name,
  onToggle,
}: {
  isSaved: boolean;
  name: string;
  onToggle: () => void;
}) {
  const [pop, setPop] = useState(false);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (!isSaved) {
          setPop(true);
          window.setTimeout(() => setPop(false), 320);
        }
        onToggle();
      }}
      aria-label={isSaved ? `取消收藏 ${name}` : `收藏 ${name}`}
      aria-pressed={isSaved}
      className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
        isSaved
          ? 'bg-cinnabar text-[#F6F1E7]'
          : 'bg-[#181715]/55 text-[#F6F1E7] hover:bg-[#181715]/75'
      } ${pop ? 'seal-press-pop seal-ripple-active' : ''}`}
    >
      <ThreadBookmarkIcon className="h-3.5 w-3.5" strokeWidth={1.6} filled={isSaved} />
    </button>
  );
}

/**
 * Editorial curated chapters breaking the flat 132-card wall into readable,
 * rhythmic magazine spreads across laptop and 4K widescreen viewports.
 */
export function HomeCuratedSections({
  recipes,
  savedIds,
  onOpenRecipe,
  onToggleSave,
  onSelectSoups,
  onSelectInstantFilter,
}: HomeCuratedSectionsProps) {
  const reelRef = useRef<HTMLDivElement | null>(null);

  const quickPicks = useMemo(() => {
    const candidates = recipes.filter(
      (r) => r.category === 'dish' && r.prepTime + r.cookTime <= 24 && getAdvancePrepNotice(r) === null
    );
    return pickDiverse(candidates, 8);
  }, [recipes]);

  const signaturePicks = useMemo(() => {
    const byId = new Map(recipes.map((r) => [r.id, r]));
    const picked: Recipe[] = [];
    const seen = new Set<string>();
    for (const id of SIGNATURE_PREFERRED_IDS) {
      const r = byId.get(id);
      if (r && !seen.has(r.id)) {
        picked.push(r);
        seen.add(r.id);
      }
      if (picked.length >= 5) break;
    }
    if (picked.length < 5) {
      const fallback = pickDiverse(
        recipes.filter((r) => r.category === 'dish' && !seen.has(r.id)),
        5 - picked.length
      );
      picked.push(...fallback);
    }
    return picked;
  }, [recipes]);

  const soupPicks = useMemo(() => {
    const soups = recipes.filter((r) => r.category === 'soup');
    return pickDiverse(soups, 4);
  }, [recipes]);

  const scrollReel = (dir: -1 | 1) => {
    const el = reelRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.72), behavior: 'smooth' });
  };

  if (recipes.length === 0) return null;

  const leadSignature = signaturePicks[0];
  const restSignatures = signaturePicks.slice(1, 5);

  return (
    <>
      {/* Chapter 1 · 15-min Weeknight Quick Reel */}
      {quickPicks.length >= 4 && (
        <section
          id="chapter-quick"
          className="scroll-mt-16 py-6 sm:py-14"
          aria-labelledby="quick-chapter-heading"
        >
          <div className="page-canvas px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
            <div className="flex flex-wrap items-end justify-between gap-2.5 border-t border-ink/10 pt-4 pb-4 sm:pt-8 sm:pb-6">
              <div>
                <div className="text-[12.5px] font-medium tracking-[0.2em] text-cinnabar">章壹 · 归家快火</div>
                <h2
                  id="quick-chapter-heading"
                  className="mt-1 font-serif-cn text-[22px] font-semibold tracking-[0.12em] text-ink sm:text-[26px]"
                >
                  下班快手 · 免泡即炒
                </h2>
                <p className="mt-1 text-[13.5px] text-ink-muted">
                  无需提前泡发或腌制，洗切下锅二十分钟左右热乎端上桌。
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onSelectInstantFilter}
                  className="link-craft inline-flex items-center gap-1 text-xs text-ink-secondary cursor-pointer"
                >
                  筛选全部快手
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
                <div className="hidden items-center gap-1.5 sm:flex">
                  <button
                    type="button"
                    onClick={() => scrollReel(-1)}
                    aria-label="向左浏览快手菜"
                    className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-ink/14 bg-silk text-ink-secondary transition-colors hover:border-ink/40 hover:text-ink cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollReel(1)}
                    aria-label="向右浏览快手菜"
                    className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-ink/14 bg-silk text-ink-secondary transition-colors hover:border-ink/40 hover:text-ink cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>

            <div
              ref={reelRef}
              className="-mx-4 flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 pb-2 sm:mx-0 sm:gap-6 sm:px-0 xl:gap-7"
            >
              {quickPicks.map((recipe) => {
                const cuisine = CUISINE_MAP.get(recipe.cuisineId);
                const isSaved = savedIds.has(recipe.id);
                return (
                  <article
                    key={recipe.id}
                    className="recipe-card group relative flex w-[72vw] shrink-0 snap-start flex-col sm:w-[42vw] lg:w-[29vw] xl:w-[calc((100%-84px)/4)]"
                  >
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
                    <CuratedBookmark
                      isSaved={isSaved}
                      name={recipe.name}
                      onToggle={() => onToggleSave(recipe.id)}
                    />
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="mt-2.5 flex flex-col text-left cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="truncate font-serif-cn text-[16px] font-semibold tracking-[0.04em] text-ink transition-colors group-hover:text-cinnabar-deep sm:text-[17.5px]">
                          {recipe.name}
                        </h3>
                        <span className="shrink-0 font-num text-[12.5px] text-ink-muted tabular-nums">
                          {cuisine?.sealChar} · {recipe.prepTime + recipe.cookTime}′
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-secondary sm:text-[13.5px]">{recipe.summary}</p>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Chapter 2 · Full-Bleed Asymmetric 1-Large + 4-Small Signature Spread */}
      {leadSignature && restSignatures.length >= 2 && (
        <section
          id="chapter-signature"
          className="band-xuan-warm scroll-mt-16 py-7 sm:py-16"
          aria-labelledby="signature-chapter-heading"
        >
          <div className="page-canvas px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2.5 sm:mb-8 sm:gap-3">
              <div>
                <div className="text-[12.5px] font-medium tracking-[0.2em] text-cinnabar">章贰 · 镇桌压轴</div>
                <h2
                  id="signature-chapter-heading"
                  className="mt-1 font-serif-cn text-[22px] font-semibold tracking-[0.12em] text-ink sm:text-[28px]"
                >
                  招牌硬菜 · 主厨私荐
                </h2>
              </div>
              <p className="max-w-[38ch] text-[13.5px] leading-relaxed text-ink-secondary">
                横跨粤、川、湘、京、东北的代表性看家菜，周末慢做一桌，招待家人足够体面。
              </p>
            </div>

            <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-9 xl:gap-11">
              {/* Lead monumental plate */}
              <article className="recipe-card group relative flex flex-col lg:col-span-6">
                <button
                  type="button"
                  onClick={() => onOpenRecipe(leadSignature)}
                  className="relative block aspect-[16/11] w-full overflow-hidden rounded-[2px] bg-xuan-warm text-left cursor-pointer"
                >
                  <DishImage
                    src={leadSignature.image}
                    alt={leadSignature.name}
                    label={leadSignature.name}
                    loading="lazy"
                    className="recipe-card-img h-full w-full object-cover"
                  />
                </button>
                <CuratedBookmark
                  isSaved={savedIds.has(leadSignature.id)}
                  name={leadSignature.name}
                  onToggle={() => onToggleSave(leadSignature.id)}
                />
                <div className="mt-4 flex flex-col items-start">
                  <div className="flex items-center gap-2.5 text-xs text-ink-muted">
                    <span className="seal-stamp h-5 w-5 text-[10px]">
                      {CUISINE_MAP.get(leadSignature.cuisineId)?.sealChar ?? '味'}
                    </span>
                    <span>{CUISINE_MAP.get(leadSignature.cuisineId)?.name}</span>
                    <span>·</span>
                    <span className="font-num tabular-nums">
                      {leadSignature.prepTime + leadSignature.cookTime} 分钟
                    </span>
                    <span>·</span>
                    <span>{leadSignature.difficulty}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(leadSignature)}
                    className="mt-2 text-left cursor-pointer"
                  >
                    <h3 className="font-serif-cn text-[24px] font-semibold tracking-[0.06em] text-ink transition-colors group-hover:text-cinnabar-deep sm:text-[28px]">
                      {leadSignature.name}
                    </h3>
                    <p className="mt-2 max-w-[46ch] text-[15px] leading-[1.85] text-ink-secondary">
                      {leadSignature.summary}
                    </p>
                    <span className="link-craft mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink">
                      细读火候与配方
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </span>
                  </button>
                </div>
              </article>

              {/* Supporting 2x2 plates */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-7 lg:col-span-6">
                {restSignatures.map((recipe) => {
                  const cuisine = CUISINE_MAP.get(recipe.cuisineId);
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
                      <CuratedBookmark
                        isSaved={savedIds.has(recipe.id)}
                        name={recipe.name}
                        onToggle={() => onToggleSave(recipe.id)}
                      />
                      <button
                        type="button"
                        onClick={() => onOpenRecipe(recipe)}
                        className="mt-2.5 flex flex-col text-left cursor-pointer"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="truncate font-serif-cn text-[15.5px] font-semibold tracking-[0.04em] text-ink transition-colors group-hover:text-cinnabar-deep sm:text-[17px]">
                            {recipe.name}
                          </h3>
                          <span className="shrink-0 font-num text-[12px] text-ink-muted tabular-nums sm:text-[12.5px]">
                            {cuisine?.sealChar} · {recipe.prepTime + recipe.cookTime}′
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
          </div>
        </section>
      )}

      {/* Chapter 3 · Four-Season Clay Pot Soups */}
      {soupPicks.length >= 3 && (
        <section
          id="chapter-soups"
          className="scroll-mt-16 py-6 sm:py-14"
          aria-labelledby="soup-chapter-heading"
        >
          <div className="page-canvas px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2.5 sm:mb-7 sm:gap-3">
              <div>
                <div className="text-[12.5px] font-medium tracking-[0.2em] text-celadon-deep">章叁 · 温润滋养</div>
                <h2
                  id="soup-chapter-heading"
                  className="mt-1 font-serif-cn text-[22px] font-semibold tracking-[0.12em] text-ink sm:text-[26px]"
                >
                  四季靓汤 · 慢火煨鲜
                </h2>
              </div>
              <button
                type="button"
                onClick={onSelectSoups}
                className="link-craft inline-flex items-center gap-1 text-xs text-celadon-deep cursor-pointer"
              >
                浏览全部靓汤
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-6 lg:grid-cols-4 xl:gap-x-7">
              {soupPicks.map((recipe) => {
                const cuisine = CUISINE_MAP.get(recipe.cuisineId);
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
                    <CuratedBookmark
                      isSaved={savedIds.has(recipe.id)}
                      name={recipe.name}
                      onToggle={() => onToggleSave(recipe.id)}
                    />
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="mt-2.5 flex flex-col text-left cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="truncate font-serif-cn text-[15.5px] font-semibold tracking-[0.04em] text-ink transition-colors group-hover:text-celadon-deep sm:text-[17px]">
                          {recipe.name}
                        </h3>
                        <span className="shrink-0 font-num text-[12px] text-celadon-deep tabular-nums sm:text-[12.5px]">
                          {cuisine?.sealChar} · {recipe.prepTime + recipe.cookTime}′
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
      )}
    </>
  );
}
