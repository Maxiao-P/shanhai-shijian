import type { AvoidTag } from '../types/family';
import type { Recipe } from '../types/recipe';

export const AVOID_OPTIONS: { id: AvoidTag; label: string; hint: string }[] = [
  { id: 'spicy', label: '不吃辣', hint: '屏蔽辣度≥2及辣椒/麻辣菜' },
  { id: 'seafood', label: '不吃海鲜', hint: '屏蔽虾、鱼、蚝、蛤、小龙虾' },
  { id: 'offal', label: '不吃内脏', hint: '屏蔽猪肚等内脏食材' },
  { id: 'lamb', label: '不吃牛羊肉', hint: '屏蔽牛肉、牛腩与羊肉' },
  { id: 'coriander', label: '不吃香菜', hint: '屏蔽配料含香菜的菜谱' },
  { id: 'mushroom', label: '不吃菌菇', hint: '屏蔽香菇、木耳、茶树菇、金针菇等' },
];

const SEAFOOD_IDS = new Set([
  'shrimp', 'shrimp_paste', 'crayfish', 'fish_fillet', 'basa_fish',
  'sea_bass', 'wuchang_fish', 'crucian_carp', 'oyster', 'clam', 'dried_shrimp', 'kelp',
]);

const MUSHROOM_IDS = new Set([
  'shiitake', 'wood_ear', 'tea_tree_mushroom', 'enoki', 'button_mushroom',
]);

export function recipeMatchesAvoid(recipe: Recipe, tag: AvoidTag): boolean {
  const ingItems = recipe.ingredients.flatMap((g) => g.items);
  const ingText = ingItems.map((i) => i.name).join(' ');
  const mainIngText = recipe.ingredients
    .filter((g) => !/蘸/.test(g.group))
    .flatMap((g) => g.items.map((i) => i.name))
    .join(' ');
  const fullText = `${recipe.name} ${recipe.summary} ${ingText}`;
  const fishCleaned = `${recipe.name} ${ingText}`.replace(/蒸鱼豉油|鱼香/g, '');

  switch (tag) {
    case 'spicy':
      return recipe.flavorProfile.spicy >= 2 || /辣椒|剁椒|麻辣|水煮|泡椒|小米辣|干椒/.test(mainIngText) || /麻辣|水煮|剁椒|酸辣/.test(recipe.name);
    case 'seafood':
      return recipe.keyIngredients.some((k) => SEAFOOD_IDS.has(k)) || /虾|鱼|花蛤|海蛎|生蚝|小龙虾|海带|紫菜/.test(fishCleaned);
    case 'offal':
      return recipe.keyIngredients.includes('pork_tripe') || /猪肚|肥肠|毛肚|猪肝|鸭血|腰花|鸡胗/.test(fullText);
    case 'lamb':
      return (
        recipe.keyIngredients.includes('beef') ||
        recipe.keyIngredients.includes('lamb') ||
        /牛腩|牛肉|肥牛|羊肉|羊排/.test(fullText)
      );
    case 'coriander':
      return /香菜/.test(ingText);
    case 'mushroom':
      return recipe.keyIngredients.some((k) => MUSHROOM_IDS.has(k)) || /香菇|木耳|茶树菇|金针菇|口蘑|杏鲍菇|菌菇/.test(recipe.name + ingText);
    default:
      return false;
  }
}

export function filterByAvoidance(recipes: Recipe[], avoidTags: AvoidTag[]): Recipe[] {
  if (avoidTags.length === 0) return recipes;
  return recipes.filter((r) => !avoidTags.some((tag) => recipeMatchesAvoid(r, tag)));
}
