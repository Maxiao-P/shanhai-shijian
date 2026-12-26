import type { Recipe } from '../types/recipe';

/**
 * Recommends 1 pairing soup (when viewing a dish) or dish (when viewing a soup)
 * plus 2 related recipes sharing ingredients or regional style.
 */
export function getRelatedRecipes(target: Recipe, allRecipes: Recipe[]): {
  pairing: Recipe | null;
  similar: Recipe[];
} {
  const others = allRecipes.filter((r) => r.id !== target.id);
  const targetIngs = new Set(target.keyIngredients);

  // Pairing: opposite category, prefers same region or non-overlapping main protein
  const oppositePool = others.filter((r) => r.category !== target.category && (r.volume ?? 'home') === 'home');
  const pairing =
    oppositePool.find(
      (r) =>
        r.cuisineId === target.cuisineId &&
        r.keyIngredients.filter((k) => targetIngs.has(k)).length <= 1
    ) ??
    oppositePool.find((r) => r.keyIngredients.filter((k) => targetIngs.has(k)).length <= 1) ??
    oppositePool[0] ??
    null;

  const used = new Set([target.id, pairing?.id ?? '']);

  const scored = others
    .filter((r) => !used.has(r.id))
    .map((r) => {
      let score = 0;
      const overlap = r.keyIngredients.filter((k) => targetIngs.has(k)).length;
      score += overlap * 3;
      if (r.cuisineId === target.cuisineId) score += 2;
      if ((r.volume ?? 'home') === (target.volume ?? 'home')) score += 1.5;
      return { recipe: r, score };
    })
    .sort((a, b) => b.score - a.score);

  return {
    pairing,
    similar: scored.slice(0, 3).map((s) => s.recipe),
  };
}
