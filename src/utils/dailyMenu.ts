import type { Recipe } from '../types/recipe';
import { makeMenu } from './wellness.ts';
import { getCurrentSolarTerm } from './solarTerm.ts';

// Treat local civil dates as consecutive integers, including across DST changes.
export function calendar(date = new Date()) {
  const day = (date.getDay() + 6) % 7;
  const serial = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const monday = serial - day;
  return { serial, day, monday, week: Math.floor(monday / 7) };
}
export type Plate = Recipe | undefined;
export function fitnessDay(pool: Recipe[], serial: number, turn: number): Plate[][] {
  const allowed = pool.filter(
    (r) => r.volume === 'fitness' && !r.isCustom && r.nutrition?.source?.length && r.nutrition.calories > 0,
  );
  const pick = (slot: string, offset: number) => {
    const list = allowed.filter((r) => r.nutrition?.slot === slot);
    // Step through main meals in pairs. Separate the two choices to vary their ingredients.
    const cursor = slot === 'meal' ? serial * 2 + turn : serial + turn;
    return list[(cursor + offset) % list.length];
  };
  const lunch = pick('meal', 0),
    dinner = pick(
      'meal',
      Math.max(1, Math.floor(allowed.filter((r) => r.nutrition?.slot === 'meal').length / 2)),
    );
  return [[pick('breakfast', 0)], [lunch], [dinner === lunch ? undefined : dinner], [pick('snack', 2)]];
}
export function elderDay(pool: Recipe[], week: number, day: number, turn: number): Plate[][] {
  const menu = makeMenu(pool, (week + turn) % 4)[day];
  return [[menu.breakfast], ...menu.meals];
}
function hash(value: string) {
  let x = 2166136261;
  for (const ch of value) x = Math.imul(x ^ ch.charCodeAt(0), 16777619);
  x = Math.imul(x ^ (x >>> 16), 2246822507);
  return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
}
const seasonal = {
  spring: /笋|韭|豌豆|菠菜|芦笋/,
  summer: /瓜|番茄|茄子|豆角/,
  autumn: /藕|芋|南瓜|栗|山药/,
  winter: /萝卜|白菜|羊肉|土豆/,
};
export function homeTable(
  recipes: Recipe[],
  date: Date,
  recent: Set<string>,
  turn: number,
  previous: string[] = [],
  restore = false,
): Plate[] {
  const pool = recipes.filter((r) => (r.volume ?? 'home') === 'home');
  const term = getCurrentSolarTerm(date);
  const serial = calendar(date).serial;
  const result: Plate[] = [];
  const used = new Set<string>();
  const slow = (r: Recipe) => r.cookTime + r.prepTime > 40;
  // Fixed slots let a change of party size keep all existing plates.
  for (const [index, role] of ['meat', 'soup', 'veg', 'extra', 'solo'].entries()) {
    const list = pool.filter(
      (r) =>
        !result.includes(r) &&
        (role === 'solo'
          ? r.mealRole === 'staple' && /饭|面$/.test(r.name)
          : role === 'extra'
            ? ['meat', 'veg'].includes(r.mealRole)
            : r.mealRole === role),
    );
    const saved = restore && list.find((r) => r.id === previous[index]);
    const score = (r: Recipe) =>
      hash(serial + ':' + turn + ':' + r.id) +
      Number(term.recommendedIds.includes(r.id) || seasonal[term.seasonTone].test(r.name)) * 0.28 -
      Number(recent.has(r.id)) * 1.3 -
      Number(index !== 4 && r.keyIngredients.some((k) => used.has(k))) * 1.1 -
      Number(index !== 4 && slow(r) && result.some((p) => p && slow(p))) * 2 -
      Number(!restore && previous.includes(r.id)) * 5;
    const choice = saved || list.map((r) => ({ r, score: score(r) })).sort((a, b) => b.score - a.score)[0]?.r;
    result.push(choice);
    choice?.keyIngredients.forEach((k) => used.add(k));
  }
  return result;
}
export function tableFor(plates: Plate[], people: number) {
  const [main, soup, veg, extra, solo] = plates;
  return people === 1
    ? [solo]
    : people === 2
      ? [main, soup]
      : people === 3
        ? [main, veg, soup]
        : [main, extra, veg, soup];
}
