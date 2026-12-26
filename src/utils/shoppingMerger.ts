import { scaledAmount } from './format.ts';
import type { ShoppingItem } from '../types/recipe';

export type MarketZone =
  | '肉禽蛋'
  | '河鲜海产'
  | '时令蔬菜'
  | '菌菇豆品'
  | '面点粮油'
  | '香辛调料';

export const MARKET_ZONE_ORDER: MarketZone[] = [
  '肉禽蛋',
  '河鲜海产',
  '时令蔬菜',
  '菌菇豆品',
  '面点粮油',
  '香辛调料',
];

export interface MergedShoppingItem {
  key: string;
  name: string;
  unit: string;
  totalAmount: number | null;
  sources: string[];
  itemIds: string[];
  checked: boolean;
  zone: MarketZone;
  isStaple: boolean;
}

const PANTRY_STAPLE_RE =
  /^(?:食?盐|海盐|细盐|白砂糖?|绵白糖|细砂糖|冰糖|黄冰糖|红糖|生抽|老抽|蒸鱼豉油|蚝油|料酒|黄酒|香醋|陈醋|米醋|白醋|食用油|植物油|花生油|菜籽油|玉米油|猪油|香油|芝麻油|花椒油|藤椒油|红油|玉米淀粉|生粉|红薯淀粉|土豆淀粉|淀粉|小葱|香葱|葱花?|大葱|葱段|葱丝|葱白|生姜|老姜|嫩姜|姜片?|姜丝|姜末|大蒜|蒜瓣?|蒜末|蒜片|八角|大料|桂皮|香叶|花椒|干辣椒|白胡椒粉?|黑胡椒粉?|胡椒粉?|五香粉|十三香|孜然粉?|鸡精|味精|清水|温水|开水|冷水|热开水|饮用水|水|凉开水)$/;

export function isPantryStaple(name: string): boolean {
  const clean = name.trim().replace(/（.*?）|\(.*?\)/g, '').replace(/\s+/g, '');
  if (PANTRY_STAPLE_RE.test(clean)) return true;
  if (/^(?:葱姜蒜|姜葱|葱姜|姜丝与葱花|葱花与姜丝|葱末与蒜末|蒜末与葱花)$/.test(clean)) return true;
  if (/(?:盐|生抽|老抽|蚝油|料酒|陈醋|香醋|白醋|米醋|食用油|香油|芝麻油|蒸鱼豉油|白糖|冰糖|淀粉)$/.test(clean) && clean.length <= 6) {
    return true;
  }
  return false;
}

function normalizeUnit(unit: string): string {
  const u = unit.trim().toLowerCase();
  if (u === 'g' || u === '克') return '克';
  if (u === 'ml' || u === '毫升') return '毫升';
  if (u === 'tbsp' || u === '汤匙') return '勺';
  if (u === 'tsp' || u === '茶匙') return '小勺';
  return unit.trim();
}

function normalizeName(name: string): string {
  return name
    .trim()
    .replace(/（.*?）|\(.*?\)/g, '')
    .replace(/\s+/g, '');
}

export function classifyMarketZone(name: string): MarketZone {
  if (/排骨|五花|里脊|瘦肉|肉末|肉片|肉丝|猪肉|腊肉|牛肉|牛腩|羊肉|羊排|鸡|鸭|猪肚|蛋|皮蛋|火腿/.test(name)) {
    return '肉禽蛋';
  }
  if (/虾|鱼|海蛎|生蚝|花蛤|小龙虾|蟹|贝|海带|紫菜|鱿鱼|瑶柱/.test(name)) {
    return '河鲜海产';
  }
  if (/菇|木耳|银耳|豆腐|千张|腐竹|豆干|魔芋|毛豆|荷兰豆|黄豆|红豆|赤小豆|绿豆|黄芪|党参|当归|茯苓|薏米|莲子|百合|玉竹|沙参|麦冬|枸杞|陈皮|菊花|决明子|罗汉果|玫瑰|芡实/.test(name)) {
    return '菌菇豆品';
  }
  if (/面粉|挂面|面条|荞麦|米粉|粉丝|粉条|米|糯米|小米|燕麦|酵母|牛奶|红枣|桂圆|白糖|冰糖|红糖|馄饨皮|饺子皮/.test(name)) {
    return '面点粮油';
  }
  if (/葱|姜|蒜|辣椒|小米辣|花椒|胡椒|八角|桂皮|香叶|盐|生抽|老抽|蚝油|醋|料酒|豆瓣|芝麻|香油|油|孜然|五香|淀粉|桂花/.test(name)) {
    return '香辛调料';
  }
  return '时令蔬菜';
}

export function mergeShoppingItems(items: ShoppingItem[]): Map<MarketZone, MergedShoppingItem[]> {
  const map = new Map<string, MergedShoppingItem>();

  for (const item of items) {
    const cleanName = normalizeName(item.name) || item.name.trim();
    const cleanUnit = normalizeUnit(item.unit);
    const key = `${cleanName}__${cleanUnit}`;
    const existing = map.get(key);

    if (existing) {
      if (item.amount !== null) {
        existing.totalAmount =
          existing.totalAmount !== null
            ? scaledAmount(existing.totalAmount + item.amount)
            : item.amount;
      }
      if (!existing.sources.includes(item.recipeName)) {
        existing.sources.push(item.recipeName);
      }
      existing.itemIds.push(item.id);
      existing.checked = existing.checked && item.checked;
    } else {
      map.set(key, {
        key,
        name: cleanName,
        unit: cleanUnit,
        totalAmount: item.amount,
        sources: [item.recipeName],
        itemIds: [item.id],
        checked: item.checked,
        zone: classifyMarketZone(cleanName),
        isStaple: isPantryStaple(cleanName),
      });
    }
  }

  const grouped = new Map<MarketZone, MergedShoppingItem[]>();
  for (const zone of MARKET_ZONE_ORDER) {
    grouped.set(zone, []);
  }
  for (const entry of map.values()) {
    grouped.get(entry.zone)?.push(entry);
  }
  for (const zone of MARKET_ZONE_ORDER) {
    if ((grouped.get(zone)?.length ?? 0) === 0) {
      grouped.delete(zone);
    }
  }
  return grouped;
}
