import { INGREDIENT_MAP, INGREDIENTS } from '../data/ingredients';
import { HERB_MAP, HERBS } from '../data/herbs';
import type { RecipeIngredientLine } from '../types/recipe';

/**
 * Resolves the crisp studio thumbnail path for any ingredient line inside Recipe Detail.
 * Checks explicit herbId / ingredientId first, then smart Chinese substring fallback.
 */
export function resolveIngredientThumb(line: RecipeIngredientLine): {
  image: string | null;
  alt: string;
  herbId?: string;
  ingredientId?: string;
} {
  if (line.herbId) {
    const herb = HERB_MAP.get(line.herbId);
    if (herb) return { image: herb.image, alt: herb.name, herbId: herb.id };
  }
  if (line.ingredientId) {
    const ing = INGREDIENT_MAP.get(line.ingredientId);
    if (ing) return { image: ing.image, alt: ing.name, ingredientId: ing.id };
  }

  const name = line.name;
  for (const herb of HERBS) {
    if (name.includes(herb.name)) {
      return { image: herb.image, alt: herb.name, herbId: herb.id };
    }
  }
  for (const ing of INGREDIENTS) {
    const parts = ing.name.split('/');
    if (parts.some((p) => p.length >= 2 && name.includes(p))) {
      return { image: ing.image, alt: ing.name, ingredientId: ing.id };
    }
  }
  // Extra common keyword aliases
  if (name.includes('葱')) return { image: '/images/ingredients/scallion.webp', alt: '葱', ingredientId: 'scallion' };
  if (name.includes('姜')) return { image: '/images/ingredients/ginger.webp', alt: '生姜', ingredientId: 'ginger' };
  if (name.includes('蒜') && !name.includes('蒜薹')) return { image: '/images/ingredients/garlic.webp', alt: '大蒜', ingredientId: 'garlic' };
  if ((name.includes('椒') && !name.includes('胡椒') && !name.includes('花椒')) || name.includes('辣')) return { image: '/images/ingredients/green_pepper.webp', alt: '辣椒', ingredientId: 'green_pepper' };
  if (name.includes('蛋')) return { image: '/images/ingredients/egg.webp', alt: '鸡蛋', ingredientId: 'egg' };
  if (name.includes('虾')) return { image: '/images/ingredients/shrimp.webp', alt: '虾仁', ingredientId: 'shrimp' };
  if (name.includes('豆腐')) return { image: '/images/ingredients/tofu.webp', alt: '豆腐', ingredientId: 'tofu' };
  if (name.includes('排骨')) return { image: '/images/ingredients/pork_ribs.webp', alt: '排骨', ingredientId: 'pork_ribs' };
  if (name.includes('五花')) return { image: '/images/ingredients/pork_belly.webp', alt: '五花肉', ingredientId: 'pork_belly' };
  if (name.includes('肉末')) return { image: '/images/ingredients/ground_pork.webp', alt: '肉末', ingredientId: 'ground_pork' };
  if (name.includes('鸡')) return { image: '/images/ingredients/chicken.webp', alt: '鸡肉', ingredientId: 'chicken' };
  if (name.includes('牛') && !name.includes('牛奶') && !name.includes('牛油')) return { image: '/images/ingredients/beef.webp', alt: '牛肉', ingredientId: 'beef' };
  if (name.includes('羊')) return { image: '/images/ingredients/lamb.webp', alt: '羊肉', ingredientId: 'lamb' };
  if (name.includes('面粉')) return { image: '/images/ingredients/flour.webp', alt: '中筋面粉', ingredientId: 'flour' };
  if (name.includes('豆瓣') || name.includes('甜面酱') || name.includes('黄豆酱')) {
    return { image: '/images/ingredients/sesame_paste.webp', alt: '酱料', ingredientId: 'sesame_paste' };
  }

  return { image: null, alt: line.name };
}
