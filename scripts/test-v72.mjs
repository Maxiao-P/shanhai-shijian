import { stepShares } from '../src/data/stepShares.ts';
import assert from 'node:assert/strict';
import { ALL_RECIPES, RECIPE_MAP } from '../src/data/recipes/index.ts';
import { stepText, portionText } from '../src/utils/portions.ts';
import { scaledAmount } from '../src/utils/format.ts';
import { mergeShoppingItems } from '../src/utils/shoppingMerger.ts';

const lamb = RECIPE_MAP.get('bj-congbao-yangrou');
const row = (r,name) => r.ingredients.flatMap(g => g.items).find(i => i.name === name);
const methods = text => text.match(/\d+(?:\.\d+)?\s*(?:分钟|秒|小时|度|℃|°C|厘米|毫米|成热|倍)/g);
for (const [id, shares] of Object.entries(stepShares)) {
  const recipe = RECIPE_MAP.get(id);
  for (const [name, ...parts] of shares) {
    const total = row(recipe,name).amount;
    assert.equal(total,parts.reduce((sum,p)=>sum+p[2],0),id);
    for (const [index,phrase] of parts) assert.ok(recipe.steps[index].instruction.includes(phrase),id+' '+phrase);
    for (const n of [1,2,3,4]) {
      if(n === recipe.servings) continue;
      let prior = 0;
      for (const [index,phrase,amount] of parts) {
        const factor = n/recipe.servings;
        const delta = scaledAmount(scaledAmount(prior+amount,factor)-scaledAmount(prior,factor));
        const expected = phrase.replace(/\d+(?:\.\d+)?|半/, String(delta));
        assert.ok(stepText(recipe,index,n).replaceAll(' ','').includes(expected.replaceAll(' ','')),id+' '+expected);
        prior += amount;
      }
    }
  }
}
let steps = 0, adjusted = 0;
for (const r of ALL_RECIPES) {
  for (const [i, step] of r.steps.entries()) {
    ++steps;
    assert.equal(stepText(r, i, r.servings), step.instruction);
    if (stepText(r, i, r.servings * 2) !== step.instruction) ++adjusted;
    for (const n of [1,2,3,4]) {
      const output = stepText(r,i,n);
      assert.doesNotMatch(output, /NaN|undefined|Infinity/);
      assert.deepEqual(methods(output), methods(step.instruction), r.id);
    }
  }
  for (const item of r.ingredients.flatMap(g => g.items)) {
    if (!item.note) continue;
    const note = portionText(r,item.note,r.servings * 2);
    assert.doesNotMatch(note,/NaN|undefined|Infinity/);
    if (item.note.includes('50克一个')) assert.equal(note,item.note);
  }
}
for (const n of [1,2,3,4,2]) {
  const scale = n / lamb.servings;
  const [first, second] = [0,1].map(i => stepText(lamb,i,n));
  const soy1 = first.includes('半勺生抽') ? .5 : Number(first.match(/([\d.]+)\s*勺生抽/)[1]);
  const soy2 = Number(second.match(/生抽\s*([\d.]+)/)[1]);
  assert.equal(soy1+soy2,row(lamb,'生抽').amount*scale);
  assert.equal(soy1,soy2/3);
  assert.equal(Number(first.match(/([\d.]+)\s*勺淀粉/)[1]),row(lamb,'淀粉').amount*scale);
  assert.match(first,/10 分钟/);
  const sauce = { name:'淀粉', amount:scaledAmount(.5,scale), unit:'勺' };
  const merged = mergeShoppingItems([sauce,sauce]);
  assert.equal([...merged.values()][0][0].totalAmount,scale);
}
for (const fixed of ['450克吐司模','每碗约 250 毫升','每次舀一勺','每张馄饨皮舀一勺馅','水再开点半碗凉水','两根筷子','切成 4 片','去壳约50克一个']) {
  assert.equal(portionText(lamb,fixed,4),fixed);
}
assert.equal(portionText(lamb,'半勺至 1 勺、60–75 毫升、两勺水',4),'1勺至 2 勺、120–150 毫升、4勺水');
assert.match(stepText({...lamb,isCustom:true},0,4),/原方 2 人份.*半勺生抽/);
assert.equal(portionText(lamb,'2 片焯水、2 片煲汤',4),'4 片焯水、4 片煲汤');
console.log('PASS',ALL_RECIPES.length,'recipes,',steps,'steps,',adjusted,'with scalable quantities, split sauce, shopping, custom text and fixed measures');
