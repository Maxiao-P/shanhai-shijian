import { useState } from 'react';
import { ThreadBookmarkIcon } from './ChineseIcons';
import { DishImage } from './DishImage';
import { CUISINE_MAP } from '../data/cuisines';
import { INGREDIENT_MAP } from '../data/ingredients';
import { getAdvancePrepNotice } from '../utils/kitchenMeta';
import type { MatchResult, Recipe } from '../types/recipe';

interface RecipeCardProps {
  result: MatchResult;
  isSaved: boolean;
  hasIngredientFilter: boolean;
  onOpenRecipe: (recipe: Recipe) => void;
  onToggleSave: (recipeId: string) => void;
}

export function RecipeCard({
  result,
  isSaved,
  hasIngredientFilter,
  onOpenRecipe,
  onToggleSave,
}: RecipeCardProps) {
  const { recipe, missingKeyIds, matchedIds, matchTier } = result;
  const cuisine =
    recipe.cuisineId === 'everyday'
      ? { name: '日常', sealChar: '食' }
      : recipe.wellnessMeta
        ? { name: '颐养', sealChar: '颐' }
        : CUISINE_MAP.get(recipe.cuisineId);
  const totalMin = recipe.prepTime + recipe.cookTime;
  const prepNotice = getAdvancePrepNotice(recipe);
  const [rippling, setRippling] = useState(false);

  const missingNames = missingKeyIds.slice(0, 2).map((id) => INGREDIENT_MAP.get(id)?.name ?? id);

  return (
    <article className="recipe-card cv-card group relative flex flex-col">
      {/* Unboxed Museum-Plate Image Frame */}
      <button
        type="button"
        onClick={() => onOpenRecipe(recipe)}
        className="relative block aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-xuan-warm text-left transition-transform duration-150 ease-out active:scale-[0.985] cursor-pointer"
        aria-label={`查看「${recipe.name}」完整做法`}
      >
        <DishImage
          src={recipe.image}
          alt={`${recipe.name} - ${cuisine?.name ?? ''}${recipe.category === 'soup' ? '靓汤' : '家常菜'}`}
          label={recipe.name}
          loading="lazy"
          className="recipe-card-img h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className="card-editorial-cue pointer-events-none absolute bottom-2 left-2 hidden items-center gap-1 rounded-[2px] bg-[#181715]/72 px-2 py-0.5 text-[11.5px] font-medium tracking-[0.06em] text-[#F6F1E7] sm:inline-flex"
        >
          查看做法 →
        </span>
      </button>

      {/* Quiet Borderless Top-Right Bookmark */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (!isSaved) {
            setRippling(true);
            setTimeout(() => setRippling(false), 550);
          }
          onToggleSave(recipe.id);
        }}
        aria-label={isSaved ? `取消收藏 ${recipe.name}` : `收藏 ${recipe.name}`}
        aria-pressed={isSaved}
        className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full transition-colors active:scale-90 cursor-pointer ${
          isSaved ? 'bg-cinnabar text-[#F6F1E7]' : 'bg-[#181715]/55 text-[#F6F1E7] hover:bg-[#181715]/75'
        } ${rippling ? 'seal-ripple-active seal-press-pop' : ''}`}
      >
        <ThreadBookmarkIcon className="h-3.5 w-3.5" strokeWidth={1.6} filled={isSaved} />
      </button>

      {/* Editorial Caption Below Image (Zero Pills, Zero Borders) */}
      <button
        type="button"
        onClick={() => onOpenRecipe(recipe)}
        className="mt-2.5 flex flex-1 flex-col text-left transition-transform duration-150 ease-out active:scale-[0.985] sm:mt-3 cursor-pointer"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate font-serif-cn text-[15.5px] font-semibold tracking-[0.04em] text-ink transition-colors group-hover:text-cinnabar-deep sm:text-[17.5px]">
            {recipe.name}
          </h3>
          <span
            className={`shrink-0 text-[12px] tabular-nums sm:text-[12.5px] ${
              recipe.category === 'soup' ? 'text-celadon-deep' : 'text-ink-muted'
            }`}
          >
            {recipe.category === 'soup' ? '汤' : (cuisine?.sealChar ?? '')} ·{' '}
            <span className="font-num">{totalMin}′</span>
          </span>
        </div>
        <span className="card-ink-rule" aria-hidden="true" />

        <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-ink-secondary sm:text-[13.5px]">
          {recipe.summary}
        </p>

        {prepNotice && (
          <p className="mt-1 text-[12px] font-medium text-amber-broth">提前提示 · {prepNotice.label}</p>
        )}

        {hasIngredientFilter && (
          <p className="mt-1 text-[12px] font-medium text-cinnabar-deep">
            {matchTier === 'full'
              ? matchedIds.length === 1
                ? '可用此食材'
                : '主料齐备'
              : `命中 ${matchedIds.length} 味${missingNames.length > 0 ? ` · 差${missingNames.join('、')}` : ''}`}
          </p>
        )}
      </button>
    </article>
  );
}
