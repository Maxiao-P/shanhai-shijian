import type { Recipe, ShoppingItem } from './recipe';

export type ThemeMode = 'light' | 'dark';

export type AvoidTag =
  | 'spicy'
  | 'seafood'
  | 'offal'
  | 'lamb'
  | 'coriander'
  | 'mushroom';

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type MealSlotKey = 'lunch' | 'dinner';

export type WeeklyPlan = Record<DayKey, Record<MealSlotKey, string[]>>;

export interface RecipeNoteEntry {
  note: string;
  cookedCount: number;
  lastCookedAt?: number;
}

export interface FamilyState {
  wellnessPreference?: string;
  version: 3;
  updatedAt: number;
  savedIds: string[];
  shoppingItems: ShoppingItem[];
  avoidTags: AvoidTag[];
  weeklyPlan: WeeklyPlan;
  notes: Record<string, RecipeNoteEntry>;
  customRecipes: Recipe[];
}

export type SyncStatus = 'nas-synced' | 'syncing' | 'local-only' | 'error';

export const EMPTY_WEEKLY_PLAN: WeeklyPlan = {
  mon: { lunch: [], dinner: [] },
  tue: { lunch: [], dinner: [] },
  wed: { lunch: [], dinner: [] },
  thu: { lunch: [], dinner: [] },
  fri: { lunch: [], dinner: [] },
  sat: { lunch: [], dinner: [] },
  sun: { lunch: [], dinner: [] },
};

export const DAY_META: { key: DayKey; label: string; short: string }[] = [
  { key: 'mon', label: '周一', short: '一' },
  { key: 'tue', label: '周二', short: '二' },
  { key: 'wed', label: '周三', short: '三' },
  { key: 'thu', label: '周四', short: '四' },
  { key: 'fri', label: '周五', short: '五' },
  { key: 'sat', label: '周六', short: '六' },
  { key: 'sun', label: '周日', short: '日' },
];

export function createEmptyFamilyState(): FamilyState {
  return {
    version: 3,
    updatedAt: 0,
    savedIds: [],
    shoppingItems: [],
    avoidTags: [],
    weeklyPlan: {
      mon: { lunch: [], dinner: [] },
      tue: { lunch: [], dinner: [] },
      wed: { lunch: [], dinner: [] },
      thu: { lunch: [], dinner: [] },
      fri: { lunch: [], dinner: [] },
      sat: { lunch: [], dinner: [] },
      sun: { lunch: [], dinner: [] },
    },
    notes: {},
    customRecipes: [],
  };
}
