import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  ALL_RECIPES,
  HOME_RECIPES,
  PASTRY_RECIPES,
  FITNESS_RECIPES,
  HERBAL_RECIPES,
} from '../src/data/recipes/index.ts';
import { INGREDIENTS } from '../src/data/ingredients.ts';
import { HERBS } from '../src/data/herbs.ts';
import { CUISINES } from '../src/data/cuisines.ts';

const errors = [];
const warnings = [];

console.log(
  `Loaded ${CUISINES.length} cuisines, ${INGREDIENTS.length} ingredients, ${HERBS.length} herbs, ${ALL_RECIPES.length} recipes ` +
    `(home=${HOME_RECIPES.length}, pastry=${PASTRY_RECIPES.length}, fitness=${FITNESS_RECIPES.length}, herbal=${HERBAL_RECIPES.length}, wellness=${ALL_RECIPES.filter((r) => r.volume === 'wellness').length}).`,
);

if (HOME_RECIPES.length !== 168) errors.push(`Expected 168 home recipes, got ${HOME_RECIPES.length}`);
if (PASTRY_RECIPES.length !== 32) errors.push(`Expected 32 pastry recipes, got ${PASTRY_RECIPES.length}`);
if (FITNESS_RECIPES.length !== 52) errors.push(`Expected 52 fitness recipes, got ${FITNESS_RECIPES.length}`);
if (HERBAL_RECIPES.length !== 32) errors.push(`Expected 32 herbal recipes, got ${HERBAL_RECIPES.length}`);
if (ALL_RECIPES.length !== 332) errors.push(`Expected 332 total recipes, got ${ALL_RECIPES.length}`);

const ids = new Set();
const cuisineCounts = new Map();
const soupCounts = new Map();
const ingredientSet = new Set(INGREDIENTS.map((i) => i.id));
const herbSet = new Set(HERBS.map((h) => h.id));
const ingredientUsage = new Map();
const herbUsage = new Map();

const manifestPath = path.join(process.cwd(), 'scripts', '.cache', 'nb3-manifest.json');
let nb3Set = new Set();
if (fs.existsSync(manifestPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    nb3Set = new Set(Array.isArray(parsed.verifiedByNB3) ? parsed.verifiedByNB3 : []);
  } catch {
    nb3Set = new Set();
  }
}

let dishFilePresent = 0;
let dishNb3Count = 0;
const dishMissing = [];
const dishNonNb3 = [];

for (const r of ALL_RECIPES) {
  if (ids.has(r.id)) errors.push(`Duplicate recipe id: ${r.id}`);
  ids.add(r.id);

  if (r.volume === 'home') {
    cuisineCounts.set(r.cuisineId, (cuisineCounts.get(r.cuisineId) ?? 0) + 1);
    if (r.category === 'soup') {
      soupCounts.set(r.cuisineId, (soupCounts.get(r.cuisineId) ?? 0) + 1);
    }
  }

  const isTeaOrDrink =
    r.id.includes('-cha') ||
    r.id.includes('shui') ||
    /茶|饮|露|水/.test(r.subTag ?? '') ||
    /茶|饮/.test(r.name);
  const minSteps = r.volume === 'home' ? 3 : isTeaOrDrink ? 1 : 2;
  if (!r.steps || r.steps.length < minSteps) {
    errors.push(`Recipe ${r.id} has fewer than ${minSteps} steps (${r.steps?.length ?? 0})`);
  }
  const minGroups = r.volume === 'pastry' ? 1 : 2;
  if (!r.ingredients || r.ingredients.length < minGroups) {
    errors.push(`Recipe ${r.id} has fewer than ${minGroups} ingredient groups`);
  }
  if ((!r.keyIngredients || r.keyIngredients.length === 0) && (!r.herbIds || r.herbIds.length === 0)) {
    errors.push(`Recipe ${r.id} has no keyIngredients or herbIds`);
  }

  for (const k of r.keyIngredients) {
    if (!ingredientSet.has(k)) {
      errors.push(`Recipe ${r.id} references unknown ingredient id: ${k}`);
    }
    ingredientUsage.set(k, (ingredientUsage.get(k) ?? 0) + 1);
  }

  for (const hId of r.herbIds ?? []) {
    if (!herbSet.has(hId)) {
      errors.push(`Recipe ${r.id} references unknown herb id: ${hId}`);
    }
    herbUsage.set(hId, (herbUsage.get(hId) ?? 0) + 1);
  }

  const dishPath = path.join(process.cwd(), 'public', r.image.replace(/^\//, ''));
  if (!fs.existsSync(dishPath)) {
    dishMissing.push(r.id);
    warnings.push(`Missing dish image: ${r.image}`);
  } else {
    dishFilePresent++;
    const stat = fs.statSync(dishPath);
    if (stat.size < 8192) {
      errors.push(`Dish image too small (${stat.size}B): ${r.image}`);
    }
    if (nb3Set.has(r.id)) {
      dishNb3Count++;
    } else {
      dishNonNb3.push(r.id);
    }
  }
}

const PRIORITY_REGIONS = new Set(['guangdong', 'beijing', 'dongbei', 'hunan', 'hubei', 'sichuan']);
for (const c of CUISINES) {
  const total = cuisineCounts.get(c.id) ?? 0;
  const soups = soupCounts.get(c.id) ?? 0;
  const expectedTotal = PRIORITY_REGIONS.has(c.id) ? 15 : 9;
  if (total !== expectedTotal) {
    errors.push(`Cuisine ${c.id}: expected ${expectedTotal} home recipes, got ${total}`);
  }
  if (soups < 2) {
    errors.push(`Cuisine ${c.id}: expected at least 2 soups, got ${soups}`);
  }
}

for (const ing of INGREDIENTS) {
  const count = ingredientUsage.get(ing.id) ?? 0;
  if (count === 0) {
    errors.push(`Orphan ingredient (0 recipes): ${ing.id} (${ing.name})`);
  }
}

// Verify hero images (7 total)
const HERO_FILES = [
  'volume-home.webp',
  'volume-pastry.webp',
  'volume-fitness.webp',
  'volume-herbs.webp',
  'hero-banquet.webp',
  'soup-pavilion.webp',
  'ingredient-market.webp',
  'pastry-steam.webp',
  'fitness-table.webp',
  'herbs-apothecary.webp',
  'solar-term.webp',
];
let heroOk = 0;
for (const heroName of HERO_FILES) {
  const p = path.join(process.cwd(), 'public', 'images', 'hero', heroName);
  if (!fs.existsSync(p)) {
    warnings.push(`Missing hero image: /images/hero/${heroName}`);
  } else {
    heroOk++;
  }
}

for (let i = 1; i <= 63; i++) {
  const dir = i <= 48 ? 'thumbs' : 'dishes';
  if (!fs.existsSync('public/images/' + dir + '/wy-' + i + '.webp'))
    errors.push('Missing wellness asset ' + i);
}
// Verify ingredient thumbnails
let ingOk = 0;
const ingMissing = [];
for (const ing of INGREDIENTS) {
  const p = path.join(process.cwd(), 'public', 'images', 'ingredients', `${ing.id}.webp`);
  if (fs.existsSync(p) && fs.statSync(p).size >= 2048) {
    ingOk++;
  } else {
    ingMissing.push(ing.id);
    warnings.push(`Missing ingredient thumbnail: /images/ingredients/${ing.id}.webp`);
  }
}

// Verify herb portraits (24 total)
let herbOk = 0;
const herbMissing = [];
for (const h of HERBS) {
  const p = path.join(process.cwd(), 'public', 'images', 'herbs', `${h.id}.webp`);
  if (fs.existsSync(p) && fs.statSync(p).size >= 2048) {
    herbOk++;
  } else {
    herbMissing.push(h.id);
    warnings.push(`Missing herb portrait: /images/herbs/${h.id}.webp`);
  }
  // Reference entry only. Do not suggest household use without a food-grade source.
  if (h.id === 'shashen' && herbUsage.get(h.id)) errors.push('北沙参仅供图鉴查阅');
  if (h.id !== 'shashen' && (herbUsage.get(h.id) ?? 0) === 0) {
    warnings.push(`Herb not linked in any recipe herbIds: ${h.id} (${h.name})`);
  }
}

console.log(`--- Asset Coverage ---`);
console.log(`Hero banners: ${heroOk}/${HERO_FILES.length}`);
console.log(
  `Ingredient thumbnails: ${ingOk}/${INGREDIENTS.length}${ingMissing.length ? ` (missing: ${ingMissing.length})` : ''}`,
);
console.log(
  `Herb portraits: ${herbOk}/${HERBS.length}${herbMissing.length ? ` (missing: ${herbMissing.length})` : ''}`,
);
console.log(
  `Dish photos present: ${dishFilePresent}/${ALL_RECIPES.length}${dishMissing.length ? ` (missing: ${dishMissing.length})` : ''}`,
);
console.log(`Dish photos tracked in nb3-manifest: ${dishNb3Count}/${ALL_RECIPES.length}`);
console.log(`Sharp ready: ${Boolean(sharp)}`);
console.log(`Errors: ${errors.length}, Warnings: ${warnings.length}`);

if (warnings.length > 0) {
  console.log('--- Warnings (sample) ---');
  for (const w of warnings.slice(0, 15)) console.log('  !', w);
  if (warnings.length > 15) console.log(`  ... and ${warnings.length - 15} more warnings`);
}

if (errors.length > 0) {
  console.error('--- Errors ---');
  for (const e of errors) console.error('  ✗', e);
  process.exit(1);
}

console.log('V7 data verification passed.');
