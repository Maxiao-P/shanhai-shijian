import assert from 'node:assert/strict';
import { WELLNESS_RECIPES as pool } from '../src/data/recipes/wellness.ts';
import { makeMenu } from '../src/utils/wellness.ts';
import { AVOID_OPTIONS, filterByAvoidance } from '../src/utils/avoidance.ts';
assert.equal(pool.length, 48);
assert.equal(new Set(pool.map((r) => r.name)).size, 48);
for (const recipe of pool) {
  assert.ok(recipe.steps.every((step) => step.instruction.length > 2));
  assert.ok(recipe.ingredients.every((g) => g.items.length && g.items.every((i) => i.amount > 0)));
  assert.ok(recipe.wellnessMeta.soft);
  assert.ok(recipe.summary?.length > 8);
}
for (let mask = 0; mask < 64; mask++) {
  const tags = AVOID_OPTIONS.filter((_, i) => mask & (1 << i)).map((x) => x.id);
  const allowed = filterByAvoidance(pool, tags);
  for (let i = 0; i < 4; i++) {
    const m = makeMenu(allowed, i, { '0-0-0': 'wy-25' });
    assert.equal(m.length, 7);
    for (const day of m) {
      assert.ok(allowed.includes(day.breakfast));
      for (const meal of day.meals) {
        assert.ok(meal.length >= 3 && meal.every((r) => allowed.includes(r)));
        assert.equal(meal[2].mealRole, 'staple');
      }
    }
  }
}
assert.equal(makeMenu([], 0)[0].breakfast, undefined);
assert.equal(makeMenu(pool, 1, { '0-0-0': 'wy-25' })[0].meals[0][0].id, 'wy-25');
console.log('PASS: 48 recipes, 4 weeks × 64 avoidance combinations, locks, empty pool.');
