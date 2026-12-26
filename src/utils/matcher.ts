import type { CuisineId, DifficultyLevel, MatchResult, Recipe, RecipeCategory } from '../types/recipe';

export interface FilterOptions {
  selectedIngredients: string[];
  cuisineId: 'all' | CuisineId;
  category: 'all' | RecipeCategory;
  difficulty: 'all' | DifficultyLevel;
  query: string;
}

export function matchRecipes(recipes: Recipe[], options: FilterOptions): MatchResult[] {
  const { selectedIngredients, cuisineId, category, difficulty, query } = options;
  const trimmedQuery = query.trim().toLowerCase();
  const hasSelected = selectedIngredients.length > 0;

  const results: MatchResult[] = [];

  for (const recipe of recipes) {
    if (cuisineId !== 'all' && recipe.cuisineId !== cuisineId) continue;
    if (category !== 'all' && recipe.category !== category) continue;
    if (difficulty !== 'all' && recipe.difficulty !== difficulty) continue;

    if (trimmedQuery) {
      const ingredientNames = recipe.ingredients
        .flatMap((g) => g.items.map((item) => item.name))
        .join(' ')
        .toLowerCase();
      const haystack = `${recipe.name} ${recipe.pinyin} ${recipe.subTag} ${recipe.summary} ${ingredientNames}`.toLowerCase();
      if (!haystack.includes(trimmedQuery)) continue;
    }

    if (!hasSelected) {
      results.push({
        recipe,
        matchedIds: [],
        missingKeyIds: [],
        coverageRatio: 1,
        matchTier: 'none',
      });
      continue;
    }

    const selectedSet = new Set(selectedIngredients);
    const matchedIds = recipe.keyIngredients.filter((id) => selectedSet.has(id));
    if (matchedIds.length === 0) continue;

    const missingKeyIds = recipe.keyIngredients.filter((id) => !selectedSet.has(id));
    const coverageRatio = matchedIds.length / Math.max(recipe.keyIngredients.length, 1);

    let matchTier: MatchResult['matchTier'] = 'partial';
    if (selectedIngredients.length === 1) {
      // Single ingredient mode: every matching dish is a direct hit
      matchTier = 'full';
    } else if (matchedIds.length === selectedIngredients.length) {
      // Contains ALL ingredients the user picked
      matchTier = missingKeyIds.length === 0 ? 'full' : 'almost';
    } else if (missingKeyIds.length <= 1 || matchedIds.length >= 2) {
      matchTier = 'almost';
    }

    results.push({
      recipe,
      matchedIds,
      missingKeyIds,
      coverageRatio,
      matchTier,
    });
  }

  if (hasSelected) {
    results.sort((a, b) => {
      if (b.matchedIds.length !== a.matchedIds.length) {
        return b.matchedIds.length - a.matchedIds.length;
      }
      if (b.coverageRatio !== a.coverageRatio) {
        return b.coverageRatio - a.coverageRatio;
      }
      const totalA = a.recipe.prepTime + a.recipe.cookTime;
      const totalB = b.recipe.prepTime + b.recipe.cookTime;
      return totalA - totalB;
    });
  }

  return results;
}

export function countRecipesByIngredient(recipes: Recipe[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const r of recipes) {
    for (const id of new Set(r.keyIngredients)) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}
