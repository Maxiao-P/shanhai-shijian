// Windows V3 data and app-owned display preferences. No credentials, web
// caches, browser databases or unreferenced private photographs are exported.
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');

const stateFile = 'family-state.json';
const configFile = 'desktop-preferences.json';
const maxBytes = 128 * 1024 * 1024;
const validKey = /^(?:sj-[\w-]+|wy-(?:large|step-[\w-]+)|shanhai_(?:needed_staples_v1|theme_v3))$/;
const isRecord = v => v && typeof v === 'object' && !Array.isArray(v);
const text = v => typeof v === 'string';
const texts = v => Array.isArray(v) && v.every(text);
const qty = v => v === null || Number.isFinite(v);
const digest = data => createHash('sha256').update(data).digest('hex');
const fail = message => { throw new Error(message); };
function check(value, message = '备份格式不正确或数据不完整。') {
  if (!value) fail(message);
}
function atomic(file, data) {
  const tmp = file + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(tmp, data, { flag: 'wx', flush: true });
    fs.renameSync(tmp, file);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch {}
    throw e;
  }
}
function read(file) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}
function prefsValid(prefs) {
  check(isRecord(prefs) && Buffer.byteLength(JSON.stringify(prefs)) < 1024 * 1024);
  for (const [k, v] of Object.entries(prefs)) {
    check(validKey.test(k) && text(v));
    if (k === 'sj-display') {
      const p = JSON.parse(v);
      check(isRecord(p) && [16, 18, 22].includes(p.size) && ['dark', 'auto', 'light'].includes(p.theme));
    }
    if (k === 'sj-topics' || k === 'shanhai_needed_staples_v1') check(texts(JSON.parse(v)));
    if (k.startsWith('sj-daily-')) {
      const d = JSON.parse(v);
      check(isRecord(d) && Array.isArray(d.turns) && (!d.ids || texts(d.ids)));
    }
  }
}
function validateImage(data, format) {
  check(data.length > 12 && data.length <= 8 * 1024 * 1024);
  const tag = data.subarray(0, 12).toString('hex');
  if (format === 'webp') check(tag.startsWith('52494646') && tag.endsWith('57454250') && data.readUInt32LE(4) + 8 === data.length);
  else if (format === 'png') check(tag.startsWith('89504e470d0a1a0a') && data.subarray(-8).toString('hex') === '49454e44ae426082');
  else check(tag.startsWith('ffd8ff') && data.subarray(-2).toString('hex') === 'ffd9');
}
function validateState(s) {
  const files = new Set();
  if (s === null) return files;
  check(isRecord(s) && s.version === 3 && Number.isFinite(s.updatedAt));
  check(texts(s.savedIds) && texts(s.avoidTags) && isRecord(s.notes));
  for (const n of Object.values(s.notes)) check(isRecord(n) && text(n.note) && Number.isFinite(n.cookedCount));
  check(Array.isArray(s.shoppingItems) && s.shoppingItems.every(x =>
    isRecord(x) && text(x.name) && text(x.unit) && text(x.id) && text(x.recipeId) && qty(x.amount) && typeof x.checked === 'boolean'));
  if (s.weeklyPlan) {
    for (const day of Object.values(s.weeklyPlan)) check(isRecord(day) && texts(day.lunch) && texts(day.dinner));
  }
  check(Array.isArray(s.customRecipes));
  const ids = new Set();
  for (const r of s.customRecipes) {
    check(isRecord(r) && r.isCustom === true && text(r.id) && /^custom-[\w-]+$/.test(r.id) && !ids.has(r.id));
    ids.add(r.id);
    check(text(r.name) && text(r.pinyin) && text(r.summary) && text(r.image) && isRecord(r.flavorProfile) && Number.isFinite(r.flavorProfile.spicy));
    check(['home','pastry','fitness','herbs','wellness'].includes(r.volume || 'home'));
    check(Number.isFinite(r.servings) && r.servings > 0 && texts(r.keyIngredients) && texts(r.chefTips));
    check(Array.isArray(r.steps) && r.steps.length && r.steps.every(x => text(x.title) && text(x.instruction)));
    check(Array.isArray(r.ingredients) && r.ingredients.every(g =>
      text(g.group) && Array.isArray(g.items) && g.items.every(x => text(x.name) && qty(x.amount) && text(x.unit))));
    if (r.image === '/images/hero/hero-banquet.webp') continue;
    if (/^data:image\/(webp|jpe?g|png);base64,[\w+/=]+$/.test(r.image)) {
      validateImage(Buffer.from(r.image.split(',')[1], 'base64'), r.image.split(/[;/]/)[1]);
      continue;
    }
    check(/^\/uploads\/dish-[\da-z-]+\.(webp|png|jpg)$/i.test(r.image), '私房照片路径无效，无法继续。');
    files.add(r.image.slice('/uploads/'.length));
  }
  return files;
}

function snapshot(dir) {
  const settings = read(path.join(dir, configFile));
  return {
    prefs: settings?.prefs ?? null,
    generation: settings?.generation ?? '',
    state: read(path.join(dir, stateFile)),
  };
}
// The renderer writes its V3 cache immediately, but HTTP saves are debounced.
// Persist a newer cache at close/export without allowing stale windows to write
// after a restore. Only app-owned keys are accepted from the isolated preload.
function flush(dir, {prefs, generation, state}) {
  const old = read(path.join(dir, configFile));
  check((old?.generation ?? '') === generation, '本机记录已更换，请重新打开应用。');
  prefsValid(prefs);
  if (state) {
    const disk = read(path.join(dir, stateFile));
    if (!disk || state.updatedAt > disk.updatedAt) {
      validateState(state);
      atomic(path.join(dir, stateFile), JSON.stringify(state));
    }
  }
  if (JSON.stringify(old?.prefs) !== JSON.stringify(prefs)) {
    atomic(path.join(dir, configFile), JSON.stringify({generation, prefs}));
  }
}

function create(dir, file) {
  const { state, prefs } = snapshot(dir);
  if (path.relative(dir, file).split(path.sep)[0] !== '..' && !path.isAbsolute(path.relative(dir, file))) {
    fail('请把备份另存到本机数据目录以外。');
  }
  const photos = {};
  prefsValid(prefs || {});
  let bytes = 0;
  for (const name of validateState(state)) {
    const source = path.join(dir, 'uploads', name);
    const stat = fs.lstatSync(source);
    check(stat.isFile() && stat.size <= 8 * 1024 * 1024, '无法读取私房菜照片。');
    bytes += stat.size;
    check(bytes <= maxBytes * 0.75, '照片过多，备份超过 128 MB。');
    const image = fs.readFileSync(source);
    validateImage(image, path.extname(name).slice(1));
    photos[name] = image.toString('base64');
  }
  const payload = { format: 'shanhai-win-1', date: Date.now(), prefs: prefs || {}, state, photos };
  const encoded = JSON.stringify(payload);
  const archive = JSON.stringify({ payload, sha256: digest(encoded) });
  check(Buffer.byteLength(archive) <= maxBytes, '备份超过 128 MB。');
  atomic(file, archive);
}

function inspect(file) {
  const stat = fs.statSync(file);
  check(stat.isFile() && stat.size <= maxBytes, '无法读取文件或备份超过 128 MB。');
  const { payload, sha256 } = read(file);
  check(payload?.format === 'shanhai-win-1' && Number.isFinite(payload.date), '不支持此备份版本。');
  check(sha256 === digest(JSON.stringify(payload)), '文件校验失败，请选择完整的备份。');
  prefsValid(payload.prefs);
  const files = validateState(payload.state);
  check(isRecord(payload.photos) && Object.keys(payload.photos).length === files.size);
  for (const name of files) {
    const value = payload.photos[name];
    check(text(value));
    const bytes = Buffer.from(value, 'base64');
    check(bytes.toString('base64') === value);
    validateImage(bytes, path.extname(name).slice(1));
  }
  return payload;
}

function recover(dir) {
  // Interrupted between the two renames? Return the untouched directory.
  const pending = dir + '.restore-pending';
  if (!fs.existsSync(pending)) return;
  fs.renameSync(pending, fs.existsSync(dir) ? dir + '.before-' + Date.now() : dir);
}

function restore(dir, payload) {
  recover(dir);
  const pending = dir + '.restore-pending';
  const stage = fs.mkdtempSync(dir + '.restore-stage-');
  const uploads = path.join(stage, 'uploads');
  const written = [];
  function write(file, value) {
    atomic(file, value);
    written.push(file);
  }
  try {
    fs.mkdirSync(uploads);
    for (const name of validateState(payload.state)) {
      const image = Buffer.from(payload.photos[name], 'base64');
      validateImage(image, path.extname(name).slice(1));
      write(path.join(uploads, name), image);
    }
    prefsValid(payload.prefs);
    const empty = {version:3, savedIds:[], avoidTags:[], notes:{}, shoppingItems:[], customRecipes:[]};
    const state = {...(payload.state || empty), updatedAt:Date.now()};
    write(path.join(stage, stateFile), JSON.stringify(state));
    write(path.join(stage, configFile), JSON.stringify({generation:randomUUID(), prefs:payload.prefs}));
    fs.renameSync(dir, pending);
    try {
      fs.renameSync(stage, dir);
    } catch (error) {
      fs.renameSync(pending, dir);
      throw error;
    }
    try { recover(dir); } catch { /* Retain the original pending snapshot until next launch. */ }
  } catch (error) {
    for (const file of written) try { fs.unlinkSync(file); } catch {}
    for (const folder of [uploads, stage]) try { fs.rmdirSync(folder); } catch {}
    throw error;
  }
}
module.exports = { recover, flush, snapshot, create, inspect, restore };
