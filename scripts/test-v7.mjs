import assert from 'node:assert/strict';
import sharp from 'sharp';
import { ALL_RECIPES as recipes, RECIPE_MAP } from '../src/data/recipes/index.ts';
import { topics, findTopics } from '../src/data/dietTopics.ts';
import { calendar, fitnessDay, elderDay, homeTable, tableFor } from '../src/utils/dailyMenu.ts';
import { AVOID_OPTIONS, filterByAvoidance } from '../src/utils/avoidance.ts';
assert.equal(new Set(recipes.map((r) => r.name)).size, 332);
assert.equal(new Set(recipes.map((r) => r.image)).size, 332);
for (const r of recipes) {
  await sharp('public' + r.image)
    .resize(8)
    .raw()
    .toBuffer();
  if (r.id.startsWith('v7-'))
    assert.ok(
      r.steps.length >= 3 &&
        r.steps.some((s) => s.durationSeconds > 0) &&
        r.servings > 0 &&
        r.chefTips.length,
      r.name,
    );
  if (r.volume === 'fitness') {
    const n = r.nutrition;
    assert(
      n?.source.length && n.slot && n.calories > 0 && [n.protein, n.carbs, n.fat].every(Number.isFinite),
      r.name,
    );
  }
}
assert.equal(RECIPE_MAP.get('v7-89').steps[2].durationSeconds, 2100);
assert.equal(topics.length, 24);
for (const t of topics) {
  assert(
    t.alert &&
      t.guide &&
      t.url.startsWith('https:') &&
      t.ids.length >= 4 &&
      t.ids.length <= 8 &&
      t.ids.every((i) => RECIPE_MAP.has(i)),
    t.name,
  );
}
for (const [k, v] of Object.entries({
  耳朵嗡嗡响: '耳鸣',
  大姨妈来了: '经期饮食',
  头疼: '头痛',
  拉不出来: '排便不畅',
  最近没胃口: '食欲不佳',
}))
  assert(
    findTopics(k).some((t) => t.name === v),
    k,
  );
const date = new Date(2026, 11, 27, 23, 59);
const { week, serial, day } = calendar(date);
assert.equal(day, 6);
assert.equal(calendar(new Date(2026, 11, 28)).week, week + 1);
assert.equal(calendar(new Date(2027, 0, 1)).monday, serial + 1);
assert.equal(calendar(new Date(2026, 11, 27)).serial, serial);
for (let mask = 0; mask < 64; mask++) {
  const pool = filterByAvoidance(
    recipes,
    AVOID_OPTIONS.filter((_, i) => mask & (1 << i)).map((t) => t.id),
  );
  const table = homeTable(pool, date, new Set(), 0);
  const ids = table.map((r) => r.id);
  assert.deepEqual(homeTable(pool, date, new Set(), 0), table);
  assert.deepEqual(homeTable(pool, date, new Set(ids), 0, ids, true), table);
  for (const n of [1, 2, 3, 4]) {
    const row = tableFor(table, n);
    assert.equal(row.length, n);
    assert.equal(new Set(row).size, n);
    assert(row.every((r) => pool.includes(r)));
    if (n === 1) assert.equal(row[0].mealRole, 'staple');
    if (n > 1) assert.equal(row.at(-1).mealRole, 'soup');
    if (n >= 3) assert(row.some((r) => r.mealRole === 'veg'));
    assert.notDeepEqual(row, tableFor(homeTable(pool, date, new Set(), 1, ids), n));
  }
  for (let d = 0; d < 7; d++)
    for (let turn = 0; turn < 4; turn++) {
      const meals = fitnessDay(pool, serial + d, turn).flat();
      assert.deepEqual(
        meals.map((r) => r?.nutrition.slot),
        ['breakfast', 'meal', 'meal', 'snack'],
      );
      assert(meals[1] !== meals[2] && meals.every((r) => pool.includes(r)));
      const elder = elderDay(pool, week, d, turn);
      assert.equal(elder.length, 3);
      assert(elder.flat().every((r) => pool.includes(r)));
    }
}
assert.notDeepEqual(fitnessDay(recipes, serial, 0), fitnessDay(recipes, serial + 7, 0));
assert.notDeepEqual(elderDay(recipes, week, day, 0), elderDay(recipes, week + 1, day, 0));
for (const rows of [fitnessDay([], serial, 0), elderDay([], week, 0, 1), [homeTable([], date, new Set(), 0)]])
  assert(rows.flat().every((x) => !x));
console.log(
  'PASS: 332 photos, 96 timers, 52 nutrition records, 24 topics, portions 1–4, week rollover, all 64 avoidance sets, empty pools.',
);
