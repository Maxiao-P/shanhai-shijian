import { WELLNESS_RECIPES } from './wellness.ts';
import type { Recipe } from '../../types/recipe.ts';
import { GUANGDONG_RECIPES } from './guangdong.ts';
import { BEIJING_RECIPES } from './beijing.ts';
import { DONGBEI_RECIPES } from './dongbei.ts';
import { HUNAN_RECIPES } from './hunan.ts';
import { HUBEI_RECIPES } from './hubei.ts';
import { SICHUAN_RECIPES } from './sichuan.ts';
import { SHANDONG_RECIPES } from './shandong.ts';
import { JIANGSU_RECIPES } from './jiangsu.ts';
import { ZHEJIANG_RECIPES } from './zhejiang.ts';
import { FUJIAN_RECIPES } from './fujian.ts';
import { ANHUI_RECIPES } from './anhui.ts';
import { NORTHWEST_RECIPES } from './northwest.ts';
import { HOME_EXTRA_RECIPES } from './homeExtra.ts';
import { PASTRY_RECIPES as BASE_PASTRY } from './pastry.ts';
import { FITNESS_RECIPES as BASE_FITNESS } from './fitness.ts';
import { HERBAL_RECIPES as BASE_HERBAL } from './herbal.ts';

import { additions, remeasure } from './v7.ts';
const PASTRY_RECIPES = [...BASE_PASTRY, ...additions.filter((r) => r.volume === 'pastry')];
const HERBAL_RECIPES = [...BASE_HERBAL, ...additions.filter((r) => r.volume === 'herbs')];
const FITNESS_RECIPES = [...BASE_FITNESS.map(remeasure), ...additions.filter((r) => r.volume === 'fitness')];
export const HOME_RECIPES: Recipe[] = [
  ...GUANGDONG_RECIPES,
  ...BEIJING_RECIPES,
  ...DONGBEI_RECIPES,
  ...HUNAN_RECIPES,
  ...HUBEI_RECIPES,
  ...SICHUAN_RECIPES,
  ...HOME_EXTRA_RECIPES,
  ...SHANDONG_RECIPES,
  ...JIANGSU_RECIPES,
  ...ZHEJIANG_RECIPES,
  ...FUJIAN_RECIPES,
  ...ANHUI_RECIPES,
  ...NORTHWEST_RECIPES,
  ...additions.filter((r) => r.volume === 'home'),
].map((r) => ({ ...r, volume: r.volume ?? 'home' }));

export { PASTRY_RECIPES, FITNESS_RECIPES, HERBAL_RECIPES };

// Backward-compatible export: primary home volume catalog
export const RECIPES: Recipe[] = HOME_RECIPES;

// Complete five-volume master catalog
export const ALL_RECIPES: Recipe[] = [
  ...HOME_RECIPES,
  ...PASTRY_RECIPES,
  ...FITNESS_RECIPES,
  ...HERBAL_RECIPES,
  ...WELLNESS_RECIPES,
];

export const RECIPE_MAP = new Map(ALL_RECIPES.map((r) => [r.id, r]));
export const SOUP_RECIPES = HOME_RECIPES.filter((r) => r.category === 'soup');
export const DISH_RECIPES = HOME_RECIPES.filter((r) => r.category === 'dish');
