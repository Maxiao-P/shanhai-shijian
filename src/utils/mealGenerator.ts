import type { CuisineId, MealSet, Recipe, TasteFilter } from '../types/recipe';
import { INGREDIENT_MAP } from '../data/ingredients';

interface GenerateOptions {
  taste: TasteFilter;
  cuisineId: 'all' | CuisineId;
  locked?: {
    dish1?: Recipe;
    dish2?: Recipe;
    soup?: Recipe;
  };
  previousIds?: string[];
}

function matchesTaste(recipe: Recipe, taste: TasteFilter): boolean {
  if (taste === 'all') return true;
  if (taste === 'light') return recipe.flavorProfile.spicy <= 1;
  if (taste === 'spicy') return recipe.flavorProfile.spicy >= 2 || recipe.flavorProfile.numbing >= 2;
  if (taste === 'quick') return recipe.prepTime + recipe.cookTime <= 35;
  return true;
}

const PRIMARY_COLD_SIDE_IDS = new Set([
  'bj-qianlong-baicai',
  'db-dalapi',
  'hn-leijiao-pidan',
  'sc-koushui-ji',
  'sc-suanni-bairou',
  'nw-jiaoma-shousiji',
  'ft-shousi-jixiong',
  'ft-xingbaogu-jisi',
  'gd-baizhuo-caixin',
  'hb-suanla-ouding',
]);

const SECONDARY_LIGHT_SIDE_IDS = new Set([
  'bj-culiu-baicai',
  'sd-culiu-tudousi',
  'js-helandou-muer',
  'ft-doufu-roumo-bao',
  'ah-roumo-zhengdan',
]);

export function isStapleRecipe(recipe: Recipe): boolean {
  return recipe.mealRole === 'staple' || recipe.volume === 'pastry';
}

export function isHeartyStapleMain(recipe: Recipe): boolean {
  if (!isStapleRecipe(recipe)) return false;
  if (recipe.volume === 'herbs') return false;
  if (recipe.pastryMeta?.subCategory === 'mantou') return false;
  return true;
}

function isPrimaryColdSide(recipe: Recipe): boolean {
  if (isStapleRecipe(recipe) || recipe.category !== 'dish') return false;
  if (PRIMARY_COLD_SIDE_IDS.has(recipe.id)) return true;
  return /凉拌|凉菜|拍黄瓜|免开火|手撕|捞汁/.test(`${recipe.name} ${recipe.subTag}`);
}

function isSecondaryLightSide(recipe: Recipe): boolean {
  if (isStapleRecipe(recipe) || recipe.category !== 'dish') return false;
  return SECONDARY_LIGHT_SIDE_IDS.has(recipe.id);
}

function pickRandomWeighted(
  candidates: Recipe[],
  avoidIngredientIds: Set<string>,
  previousIds: Set<string>,
  extraScore?: (recipe: Recipe) => number
): Recipe {
  const scored = candidates.map((r) => {
    let weight = 10;
    const overlap = r.keyIngredients.filter((id) => avoidIngredientIds.has(id)).length;
    weight -= overlap * 4.5;
    if (previousIds.has(r.id)) weight -= 5;
    if (extraScore) weight += extraScore(r);
    return { recipe: r, weight: Math.max(0.5, weight) };
  });

  const totalWeight = scored.reduce((sum, item) => sum + item.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const item of scored) {
    rand -= item.weight;
    if (rand <= 0) return item.recipe;
  }
  return scored[scored.length - 1].recipe;
}

function buildPairingNote(dish1: Recipe, dish2: Recipe, soup: Recipe, totalMin: number): string {
  const hasSpicy = dish1.flavorProfile.spicy >= 3 || dish2.flavorProfile.spicy >= 3;
  const isFast = totalMin <= 45;
  const sameRegion = dish1.cuisineId === dish2.cuisineId && dish2.cuisineId === soup.cuisineId;

  if (sameRegion) return `同源风味一桌成宴，一荤一素配温汤，约 ${totalMin} 分钟轻松上桌。`;
  if (hasSpicy && soup.flavorProfile.spicy <= 1) return `鲜辣下饭配清润温汤，咸淡错落有致，一桌吃得熨帖舒坦。`;
  if (isFast) return `轻快省心的快手搭配，荤素均衡不重样，下班回家轻松开饭。`;
  return `一荤一素一温汤，主料错开不撞味，四时三餐最安心的家常组合。`;
}

function buildStaplePairingNote(staple: Recipe, side: Recipe, totalMin: number): string {
  const isSpicyMain = staple.flavorProfile.spicy >= 2 || staple.flavorProfile.numbing >= 2;
  const isCoolSide = side.flavorProfile.spicy <= 1;
  if (isSpicyMain && isCoolSide) {
    return `香辣扎实的一碗主食，配一碟清脆爽口凉菜解腻压辣，不用另起汤锅。`;
  }
  if (totalMin <= 30) {
    return `一碗现做主食配一碟快手小凉菜，免起汤锅，约 ${totalMin} 分钟利索开吃。`;
  }
  return `一碗扎实现做主食配一碟爽口小凉菜，不用另起汤锅，省心又解腻。`;
}

function collectSharedIngredients(list: Recipe[]): string[] {
  const freq = new Map<string, number>();
  for (const r of list) {
    for (const id of new Set(r.keyIngredients)) {
      freq.set(id, (freq.get(id) ?? 0) + 1);
    }
  }
  return [...freq.entries()]
    .filter(([, count]) => count >= 2)
    .map(([id]) => INGREDIENT_MAP.get(id)?.name ?? id);
}

export function generateTwoDishOneSoup(recipes: Recipe[], options: GenerateOptions): MealSet {
  const { taste, cuisineId, locked = {}, previousIds = [] } = options;
  const prevSet = new Set(previousIds);

  // Strict non-staple pool so noodles/rice/dumplings never sneak into 「两菜一汤」
  const nonStapleAll = recipes.filter((r) => !isStapleRecipe(r));
  const basePool = nonStapleAll.filter((r) => (cuisineId === 'all' ? true : r.cuisineId === cuisineId));
  const tastePool = basePool.filter((r) => matchesTaste(r, taste));

  const getPool = (predicate: (r: Recipe) => boolean, fallback: Recipe[]) => {
    const strict = tastePool.filter(predicate);
    if (strict.length > 0) return strict;
    const regionOnly = basePool.filter(predicate);
    if (regionOnly.length > 0) return regionOnly;
    const tasteGlobal = nonStapleAll.filter((r) => matchesTaste(r, taste) && predicate(r));
    if (tasteGlobal.length > 0) return tasteGlobal;
    return fallback.length > 0 ? fallback : nonStapleAll.filter(predicate);
  };

  const meatPool = getPool(
    (r) => r.category === 'dish' && r.mealRole === 'meat',
    nonStapleAll.filter((r) => r.category === 'dish')
  );
  const vegPool = getPool(
    (r) => r.category === 'dish' && r.mealRole === 'veg',
    nonStapleAll.filter((r) => r.category === 'dish')
  );
  const soupPool = getPool(
    (r) => r.category === 'soup',
    nonStapleAll.filter((r) => r.category === 'soup')
  );

  // Filter out locked IDs from remaining choices
  const usedIds = new Set<string>();
  const usedIngredients = new Set<string>();

  if (locked.dish1 && !isStapleRecipe(locked.dish1)) {
    usedIds.add(locked.dish1.id);
    locked.dish1.keyIngredients.forEach((id) => usedIngredients.add(id));
  }
  if (locked.dish2 && !isStapleRecipe(locked.dish2)) {
    usedIds.add(locked.dish2.id);
    locked.dish2.keyIngredients.forEach((id) => usedIngredients.add(id));
  }
  if (locked.soup) {
    usedIds.add(locked.soup.id);
    locked.soup.keyIngredients.forEach((id) => usedIngredients.add(id));
  }

  const pickAvailable = (pool: Recipe[]) => {
    const filtered = pool.filter((r) => !usedIds.has(r.id));
    const safePool = filtered.length > 0 ? filtered : nonStapleAll.filter((r) => !usedIds.has(r.id));
    return pickRandomWeighted(safePool, usedIngredients, prevSet);
  };

  const dish1 = locked.dish1 && !isStapleRecipe(locked.dish1) ? locked.dish1 : pickAvailable(meatPool);
  usedIds.add(dish1.id);
  dish1.keyIngredients.forEach((id) => usedIngredients.add(id));

  const dish2 = locked.dish2 && !isStapleRecipe(locked.dish2) ? locked.dish2 : pickAvailable(vegPool);
  usedIds.add(dish2.id);
  dish2.keyIngredients.forEach((id) => usedIngredients.add(id));

  const soup = locked.soup ?? pickAvailable(soupPool);

  // Realistic parallel home-cooking time estimate (soup simmers while stir-frying)
  const soupTotal = soup.prepTime + soup.cookTime;
  const stirTotal = dish1.prepTime + dish1.cookTime + (dish2.prepTime + dish2.cookTime) * 0.7;
  const totalMinutes = Math.round(Math.max(soupTotal * 0.75, stirTotal));

  return {
    mode: 'meal',
    dish1,
    dish2,
    soup,
    totalMinutes,
    pairingNote: buildPairingNote(dish1, dish2, soup, totalMinutes),
    sharedIngredients: collectSharedIngredients([dish1, dish2, soup]),
  };
}

export function generateStapleSimpleMeal(recipes: Recipe[], options: GenerateOptions): MealSet {
  const { taste, cuisineId, locked = {}, previousIds = [] } = options;
  const prevSet = new Set(previousIds);

  const allStaples = recipes.filter(isHeartyStapleMain);
  const allPrimaryCold = recipes.filter(isPrimaryColdSide);
  const allSecondaryLight = recipes.filter(isSecondaryLightSide);

  const basePool = recipes.filter((r) => (cuisineId === 'all' ? true : r.cuisineId === cuisineId));
  const tastePool = basePool.filter((r) => matchesTaste(r, taste));

  const pickTiered = (
    primaryPred: (r: Recipe) => boolean,
    fallback: Recipe[],
    secondaryPred?: (r: Recipe) => boolean
  ) => {
    const t1 = tastePool.filter(primaryPred);
    if (t1.length > 0) return t1;
    const t2 = basePool.filter(primaryPred);
    if (t2.length > 0) return t2;
    if (secondaryPred) {
      const s1 = tastePool.filter(secondaryPred);
      if (s1.length > 0) return s1;
      const s2 = basePool.filter(secondaryPred);
      if (s2.length > 0) return s2;
    }
    const tGlobal = recipes.filter((r) => matchesTaste(r, taste) && primaryPred(r));
    if (tGlobal.length > 0) return tGlobal;
    if (fallback.length > 0) return fallback;
    return allSecondaryLight.length > 0 ? allSecondaryLight : recipes.filter((r) => r.category === 'dish');
  };

  const staplePool = pickTiered(isHeartyStapleMain, allStaples);
  const coldPool = pickTiered(isPrimaryColdSide, allPrimaryCold, isSecondaryLightSide);

  const usedIds = new Set<string>();
  const usedIngredients = new Set<string>();

  if (locked.dish1 && isHeartyStapleMain(locked.dish1)) {
    usedIds.add(locked.dish1.id);
    locked.dish1.keyIngredients.forEach((id) => usedIngredients.add(id));
  }
  if (locked.dish2 && !isStapleRecipe(locked.dish2) && locked.dish2.category === 'dish') {
    usedIds.add(locked.dish2.id);
    locked.dish2.keyIngredients.forEach((id) => usedIngredients.add(id));
  }

  const staple =
    locked.dish1 && isHeartyStapleMain(locked.dish1)
      ? locked.dish1
      : pickRandomWeighted(
          staplePool.filter((r) => !usedIds.has(r.id)).length > 0
            ? staplePool.filter((r) => !usedIds.has(r.id))
            : allStaples.filter((r) => !usedIds.has(r.id)),
          usedIngredients,
          prevSet
        );
  usedIds.add(staple.id);
  staple.keyIngredients.forEach((id) => usedIngredients.add(id));

  const coldCandidates = coldPool.filter((r) => !usedIds.has(r.id));
  const safeColdPool =
    coldCandidates.length > 0
      ? coldCandidates
      : [...allPrimaryCold, ...allSecondaryLight].filter((r) => !usedIds.has(r.id));

  const coldSide =
    locked.dish2 && !isStapleRecipe(locked.dish2) && locked.dish2.category === 'dish'
      ? locked.dish2
      : pickRandomWeighted(safeColdPool, usedIngredients, prevSet, (cand) => {
          let adj = 0;
          // Prevent double sesame-paste overload
          if (staple.id === 'bj-majiang-liangmian' && cand.id === 'bj-qianlong-baicai') adj -= 9.5;
          // Cooling mild side balances spicy noodles/rice
          if (staple.flavorProfile.spicy >= 2 && cand.flavorProfile.spicy <= 1) adj += 3;
          // Prefer genuine cold sides over warm light stir-fries
          if (PRIMARY_COLD_SIDE_IDS.has(cand.id)) adj += 2;
          return adj;
        });

  const stapleTotal = staple.prepTime + staple.cookTime;
  const coldTotal = coldSide.prepTime + coldSide.cookTime;
  const totalMinutes = Math.round(Math.max(stapleTotal, coldTotal + 5));

  return {
    mode: 'staple',
    dish1: staple,
    dish2: coldSide,
    soup: undefined,
    totalMinutes,
    pairingNote: buildStaplePairingNote(staple, coldSide, totalMinutes),
    sharedIngredients: collectSharedIngredients([staple, coldSide]),
  };
}
