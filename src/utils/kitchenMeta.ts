import type { MealSet, Recipe } from '../types/recipe';

export interface AdvancePrepInfo {
  label: string;
  detail: string;
  minutes: number;
}

export type CookwareScene = 'all' | 'instant' | 'steam' | 'stew';

export interface TimelineStage {
  phase: string;
  window: string;
  dish: string;
  action: string;
  tone: 'celadon' | 'ink' | 'cinnabar';
}

function parseMinutesFromContext(text: string): number | null {
  const hourMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:个)?小时/);
  if (hourMatch) {
    const mins = Math.round(parseFloat(hourMatch[1]) * 60);
    if (mins > 0) return mins;
  }
  const minMatch = text.match(/(\d+)\s*分钟/);
  if (minMatch) {
    const mins = parseInt(minMatch[1], 10);
    if (mins > 0) return mins;
  }
  return null;
}

const prepNoticeCache = new WeakMap<Recipe, AdvancePrepInfo | null>();

/**
 * Extracts real ahead-of-time prep notices (overnight soaking, rehydrating dried goods,
 * proofing dough, long marinating) so cooks are never surprised mid-meal.
 * Memoized per recipe object to keep volume switching and list renders instant.
 */
export function getAdvancePrepNotice(recipe: Recipe): AdvancePrepInfo | null {
  if (prepNoticeCache.has(recipe)) {
    return prepNoticeCache.get(recipe) ?? null;
  }
  const result = computeAdvancePrepNotice(recipe);
  prepNoticeCache.set(recipe, result);
  return result;
}

function computeAdvancePrepNotice(recipe: Recipe): AdvancePrepInfo | null {
  if (recipe.pastryMeta?.proofMinutes && recipe.pastryMeta.proofMinutes >= 25) {
    const m = recipe.pastryMeta.proofMinutes;
    return {
      label: `需醒发 ${m}′`,
      detail: `面团发酵/醒发约需 ${m} 分钟，建议提前和面`,
      minutes: m,
    };
  }

  const stepTexts = recipe.steps.map((s) => `${s.title} ${s.instruction}`);
  const ingNotes = recipe.ingredients.flatMap((g) => g.items.map((i) => `${i.name} ${i.note ?? ''}`));
  const allText = [recipe.summary, ...stepTexts, ...ingNotes].join(' | ');

  if (/隔夜|提前一晚|冷藏过夜|浸泡一晚/.test(allText)) {
    return {
      label: '需隔夜准备',
      detail: '含隔夜浸泡或冷藏入味步骤，建议提前一晚备料',
      minutes: 480,
    };
  }

  for (const s of stepTexts) {
    if (/泡发|提前泡|清水浸泡|冷水泡|温水泡软|热水泡开/.test(s)) {
      const explicit = parseMinutesFromContext(s);
      if (explicit && explicit < 20) continue;
      if (!explicit && /粉丝|粉条|米线/.test(s)) continue; // Quick 10–15 min vermicelli soak doesn't need an advance warning
      const m = explicit ?? 30;
      return {
        label: m >= 60 ? `需泡发 ${Math.round(m / 60)} 小时` : `需泡发 ${m}′`,
        detail: '干货或豆类需提前浸泡回软，开火前请先处理',
        minutes: m,
      };
    }
  }

  for (const s of stepTexts) {
    if (/发酵|醒发|发面|醒面/.test(s)) {
      const m = parseMinutesFromContext(s);
      if (m && m >= 25) {
        return {
          label: `需醒发 ${m}′`,
          detail: `步骤含约 ${m} 分钟醒发时间，不宜临开饭才动手`,
          minutes: m,
        };
      }
    }
  }

  for (const s of stepTexts) {
    if (/腌制|腌渍|抓匀腌/.test(s)) {
      const m = parseMinutesFromContext(s);
      if (m && m >= 20) {
        return {
          label: `需腌制 ${m}′`,
          detail: `食材建议提前腌制约 ${m} 分钟，入味更透`,
          minutes: m,
        };
      }
    }
  }

  return null;
}

export function matchesCookwareScene(recipe: Recipe, scene: CookwareScene): boolean {
  if (scene === 'all') return true;
  if (scene === 'instant') {
    return getAdvancePrepNotice(recipe) === null && recipe.prepTime + recipe.cookTime <= 35;
  }
  const haystack = `${recipe.name} ${recipe.subTag} ${recipe.steps.map((s) => s.title).join(' ')}`;
  if (scene === 'steam') {
    return /蒸|白灼|凉拌|手撕|捞汁|沙拉|煮蛋|擂椒/.test(haystack);
  }
  if (scene === 'stew') {
    return recipe.category === 'soup' || /炖|煲|煨|焖|卤|砂锅/.test(haystack);
  }
  return true;
}

/**
 * Generates a realistic parallel cooking timeline:
 * - 4-stage timeline for 2-dish + 1-soup sets
 * - 3-stage streamlined timeline for staple + cold side sets (no soup pot)
 */
export function buildParallelTimeline(mealSet: MealSet): TimelineStage[] {
  if (mealSet.mode === 'staple' || !mealSet.soup) {
    const coldSpan = Math.max(5, Math.min(12, mealSet.dish2.prepTime + Math.round(mealSet.dish2.cookTime * 0.5)));
    const prepEnd = Math.max(coldSpan + 6, mealSet.dish1.prepTime + 4);
    const totalEnd = Math.max(prepEnd + 6, mealSet.totalMinutes);

    return [
      {
        phase: '一 · 先拌爽口小菜',
        window: `0′ — ${coldSpan}′`,
        dish: mealSet.dish2.name,
        action: '先处理凉菜食材并浇汁拌匀（或焯水过凉），静置几分钟刚好更入味。',
        tone: 'celadon',
      },
      {
        phase: '二 · 备主食料 / 坐水热锅',
        window: `${Math.max(3, coldSpan - 2)}′ — ${prepEnd}′`,
        dish: mealSet.dish1.name,
        action: '切好主食配菜与浇头，同时把煮面水或煎锅烧上，无缝衔接不干等。',
        tone: 'ink',
      },
      {
        phase: '三 · 主食出锅 · 凉菜齐上',
        window: `${prepEnd}′ — ${totalEnd}′`,
        dish: `${mealSet.dish1.name} · ${mealSet.dish2.name}`,
        action: '主食现做现盛保持筋道热乎，端上刚才拌好的凉菜即刻开动，不用另起汤锅。',
        tone: 'cinnabar',
      },
    ];
  }

  const soup = mealSet.soup;
  const soupPrepEnd = Math.max(8, Math.min(12, soup.prepTime + 4));
  const prepEnd = Math.max(16, Math.min(24, soupPrepEnd + 10));
  const mainCookSpan = Math.max(8, Math.min(22, mealSet.dish1.cookTime));
  const mainEnd = prepEnd + mainCookSpan;
  const quickSpan = Math.max(5, Math.min(12, mealSet.dish2.cookTime));

  return [
    {
      phase: '一 · 先起汤锅',
      window: `0′ — ${soupPrepEnd}′`,
      dish: soup.name,
      action: `先将汤料冷水下锅焯水撇沫，重新添足温水大火滚开后转小火慢煨（约 ${soup.cookTime}′），全程不用守着。`,
      tone: 'celadon',
    },
    {
      phase: '二 · 集中备菜调碗汁',
      window: `${Math.max(5, soupPrepEnd - 4)}′ — ${prepEnd}′`,
      dish: `${mealSet.dish1.name} · ${mealSet.dish2.name}`,
      action: '利用煨汤空档一次切好两道菜的葱姜蒜与主配料，并把生抽/蚝油/淀粉等碗汁提前兑好摆在灶边。',
      tone: 'ink',
    },
    {
      phase: '三 · 先成主荤',
      window: `${prepEnd}′ — ${mainEnd}′`,
      dish: mealSet.dish1.name,
      action: `下锅烹制主菜（约 ${mealSet.dish1.cookTime}′），出锅装盘加盖或放温处保温；顺手冲刷铁锅准备下一道。`,
      tone: 'cinnabar',
    },
    {
      phase: '四 · 快炒收尾齐上桌',
      window: `最后 ${quickSpan}′`,
      dish: `${mealSet.dish2.name} · 汤品调味`,
      action: `大火快炒/拌好爽口配菜，汤锅关火前放盐与葱花提香。两菜一汤同步热气上桌。`,
      tone: 'celadon',
    },
  ];
}
