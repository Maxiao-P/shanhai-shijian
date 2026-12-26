import type { Recipe } from '../types/recipe.ts';
import { stepShares } from '../data/stepShares.ts';
import { formatAmount, scaledAmount } from './format.ts';

// Restrict scaling to food quantities in the built-in recipes. Never scale
// times, temperatures, lengths or the user's own instructions.
const values: Record<string, number> = { 半: .5, 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8 };
const num = /(\d+(?:\.\d+)?|[半一两二三四五六七八])/.source;
const amounts = new RegExp(
  num + '(?:\\s*([–至~])\\s*' + num + ')?(\\s*)(毫升|克|ml|g|升|勺|小碗|碗|粒|片焯|片煲|片煸|片姜|根打|根切|个，手|颗即可|个罗汉果|个蛋|颗鸡蛋|颗拍碎|个小葱|个鸡蛋|只冷冻|只纸杯|个干净小碗|份|个大肉丸)', 'gi',
);

export function portionText(recipe: Recipe, text: string, servings: number, allocated?: Map<number, number>) {
  const scale = servings / recipe.servings;
  if (recipe.isCustom || scale === 1) return text;
  text = text.replace("小半碗", "约半碗");
  if (recipe.id === 'hr-luohanguo-chali') text = text.replace('1/3 个罗汉果', '0.35 个罗汉果');
  return text.replace(amounts, (raw, first, separator, last, space, unit, offset) => {
    const prefix = text.slice(0, offset);
    if (/[\d.每/]$|每张馄饨皮舀$|水再开点$/.test(prefix)) return raw;
    const part = allocated?.get(offset);
    if (part !== undefined) return String(part) + (space || ' ') + unit;
    if (text.includes("去壳约50克一个")) return raw;
    if (/每碗约\s*$|每次舀$|擀薄抹$/.test(prefix) || text.slice(offset + raw.length).startsWith('吐司模')) return raw;
    if (recipe.id === 'v7-89' && unit === '份') return raw; // three rolls per tin
    const scaled = (n: string) => {
      const amount = values[n] ?? Number(n);
      if (/^(份|个大肉丸|只纸杯|个干净小碗)$/.test(unit))
        return String(Math.max(1, Math.round(amount * scale)));
      return formatAmount(amount, scale);
    };
    const end = last && scaled(last);
    return scaled(first) + (end && end !== scaled(first) ? separator + end : '') + space + unit;
  });
}

export function stepText(recipe: Recipe, index: number, servings: number) {
  const { instruction } = recipe.steps[index];
  if (recipe.isCustom && servings !== recipe.servings)
    return '原方 ' + recipe.servings + ' 人份，调整后用量见配料表。' + instruction;
  if (servings === recipe.servings) return instruction;
  const shares = stepShares[recipe.id];
  if (!shares) return portionText(recipe, instruction, servings);
  const allocated = new Map<number, number>();
  const items = recipe.ingredients.flatMap(group => group.items);
  for (const [name, ...parts] of shares) {
    const total = items.find(item => item.name === name)?.amount;
    if (!total) continue;
    // Round cumulative quantities so the final addition uses the exact remainder.
    const weight = parts.reduce((sum, part) => sum + part[2], 0);
    const factor = total * servings / recipe.servings / weight;
    let prior = 0;
    for (const [at, phrase, amount] of parts) {
      const start = instruction.indexOf(phrase);
      if (at === index && start >= 0) {
        const delta = scaledAmount(prior + amount, factor) - scaledAmount(prior, factor);
        allocated.set(start + phrase.search(/[0-9半]/), scaledAmount(delta));
      }
      prior += amount;
    }
  }
  return portionText(recipe, instruction, servings, allocated);
}
