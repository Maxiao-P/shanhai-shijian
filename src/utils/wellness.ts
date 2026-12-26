import type { Recipe } from '../types/recipe';
import { DAY_META } from '../types/family.ts';

export const slots = ['lunch', 'dinner'] as const;
export const themes = ['清蒸鲜味', '时蔬家常', '谷物暖食', '慢炖小灶'];
const menus = [
  [25, 21, 27, 20, 28, 24, 30, 22, 31, 23, 26, 19, 32, 29],
  [31, 22, 26, 24, 25, 19, 29, 20, 32, 21, 27, 23, 28, 30],
  [28, 23, 30, 19, 27, 21, 29, 24, 25, 22, 32, 20, 31, 26],
  [27, 19, 32, 21, 29, 20, 28, 23, 30, 24, 26, 22, 25, 31],
];
export const key = (d: number, s: number, j: number) => d + '-' + s + '-' + j;
export type Overrides = Record<string, string>;
export function makeMenu(
  pool: Recipe[],
  theme: number,
  changes: Overrides = {},
  recent: string[] = [],
  pref = '',
) {
  const map = new Map(pool.map((r) => [r.id, r]));
  const pick = (n: number, start: number, end: number, k: string) => {
    const pinned = map.get(changes[k]);
    if (pinned) return pinned;
    const options = Array.from({ length: end - start + 1 }, (_, i) =>
      map.get('wy-' + (start + ((n - start + i) % (end - start + 1)))),
    ).filter((r): r is Recipe => !!r);
    const rank = (r: Recipe) =>
      Number(recent.includes(r.id)) * 4 +
      Number(pref === '快手' && r.cookTime + r.prepTime > 25) +
      Number(pref === '软烂' && !/[泥碎末]/.test(r.wellnessMeta!.soft)) +
      Number(pref === '清淡' && r.flavorProfile.savory > 0);
    return options.sort((a, b) => rank(a) - rank(b))[0];
  };
  return DAY_META.map((_, d) => ({
    breakfast: pick(1 + ((d + theme * 2) % 8), 1, 8, key(d, 2, 0)),
    meals: slots.map((_, s) => {
      const t = d * 2 + s;
      const ids = [menus[theme][t], 9 + ((t + theme * 3) % 10), 39 + ((t + theme) % 6)];
      if (t % 3 === 2) ids.push(33 + ((t + theme + d) % 6));
      const ranges = [
        [19, 32],
        [9, 18],
        [39, 44],
        [33, 38],
      ];
      return ids.map((n, j) => pick(n, ...(ranges[j] as [number, number]), key(d, s, j)));
    }),
  }));
}
