export type VolumeId = 'home' | 'pastry' | 'fitness' | 'herbs' | 'wellness';

export type CuisineId =
  | 'everyday'
  | 'guangdong'
  | 'beijing'
  | 'dongbei'
  | 'hunan'
  | 'hubei'
  | 'sichuan'
  | 'shandong'
  | 'jiangsu'
  | 'zhejiang'
  | 'fujian'
  | 'anhui'
  | 'northwest';

export type IngredientCategory = 'meat' | 'seafood' | 'veg' | 'mushroom' | 'pantry' | 'aroma';

export interface IngredientItem {
  id: string;
  name: string;
  category: IngredientCategory;
  hot?: boolean;
  image: string;
  visualPrompt: string;
}

export type HerbCategory = 'qi-blood' | 'dampness' | 'yin-lung' | 'clear-regulate';
export type HerbNature = '寒' | '凉' | '平' | '温' | '热';
export type SymptomTag = '湿气水肿' | '熬夜眼干' | '气虚易累' | '换季燥咳' | '手脚冰凉' | '大餐解腻';

export interface HerbItem {
  id: string;
  name: string;
  pinyin: string;
  category: HerbCategory;
  nature: HerbNature;
  flavor: string;
  meridians: string[];
  benefits: string[];
  suitableFor: SymptomTag[];
  caution: string;
  image: string;
  visualPrompt: string;
}

export interface Cuisine {
  id: CuisineId;
  name: string;
  shortName: string;
  region: string;
  sealChar: string;
  tagline: string;
  description: string;
  featured: boolean;
  defaultFlavor: FlavorProfile;
}

export interface FlavorProfile {
  umami: number; // 鲜 0-5
  spicy: number; // 辣 0-5
  numbing: number; // 麻 0-5
  savory: number; // 咸香 0-5
  sweet: number; // 甘甜 0-5
  sour: number; // 酸爽 0-5
}

export interface RecipeIngredientLine {
  name: string;
  amount: number | null;
  unit: string;
  note?: string;
  ingredientId?: string;
  herbId?: string;
}

export interface RecipeIngredientGroup {
  group: '主料' | '辅料' | '调料' | '本草' | '馅料' | '面团' | '汤底';
  items: RecipeIngredientLine[];
}

export interface RecipeStep {
  title: string;
  instruction: string;
  durationSeconds?: number;
  tip?: string;
}

export type RecipeCategory = 'dish' | 'soup';
export type MealRole = 'meat' | 'veg' | 'staple' | 'soup';
export type DifficultyLevel = '新手快手' | '家常经典' | '慢炖好味';

export type PastrySubCategory = 'mantou' | 'baozi' | 'wonton' | 'pancake' | 'bake' | 'breakfast';
export type DoughType =
  | '一次发酵'
  | '二次发酵'
  | '传统炝面'
  | '半烫面'
  | '现成皮快手'
  | '烫面油酥'
  | '冷水和面'
  | '烤箱烘焙'
  | '早餐面点';

export interface PastryMeta {
  subCategory: PastrySubCategory;
  doughType: DoughType;
  ratioNote: string;
  baseFlourGrams?: number;
  proofMinutes?: number;
}

export type FitnessGoalTag = 'fat-loss' | 'high-protein' | 'post-workout' | 'light-dinner';

export interface NutritionMeta {
  slot?: 'breakfast' | 'meal' | 'snack' | 'side';
  fiber?: number;
  sodium?: number;
  source?: [string, number, number][];

  calories: number; // kcal per serving
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
  goalTags: FitnessGoalTag[];
}

export type HerbalSubCategory = 'soup' | 'dish' | 'tea';

export interface Recipe {
  id: string;
  name: string;
  pinyin: string;
  cuisineId: CuisineId;
  volume?: VolumeId;
  category: RecipeCategory;
  mealRole: MealRole;
  subTag: string;
  image: string;
  summary: string;
  prepTime: number; // minutes
  cookTime: number; // minutes
  servings: number;
  difficulty: DifficultyLevel;
  flavorProfile: FlavorProfile;
  keyIngredients: string[]; // canonical IDs from ingredients.ts
  herbIds?: string[]; // canonical IDs from herbs.ts
  wellnessMeta?: { soft: string; fiber: string[]; slot: string; swap: string; texture: string };
  pastryMeta?: PastryMeta;
  nutrition?: NutritionMeta;
  herbalSubCategory?: HerbalSubCategory;
  ingredients: RecipeIngredientGroup[];
  steps: RecipeStep[];
  chefTips: string[];
  imagePrompt: string;
  isCustom?: boolean;
  createdAt?: number;
}

export interface MatchResult {
  recipe: Recipe;
  matchedIds: string[];
  missingKeyIds: string[];
  coverageRatio: number; // 0..1
  matchTier: 'full' | 'almost' | 'partial' | 'none';
}

export interface ShoppingItem {
  id: string;
  recipeId: string;
  recipeName: string;
  name: string;
  amount: number | null;
  unit: string;
  note?: string;
  checked: boolean;
}

export type TasteFilter = 'all' | 'light' | 'spicy' | 'quick';
export type InspirationMode = 'meal' | 'staple';

export interface MealSet {
  mode: InspirationMode;
  dish1: Recipe; // meal: 主荤一菜 | staple: 饱腹主食
  dish2: Recipe; // meal: 爽口一配 | staple: 佐餐凉菜
  soup?: Recipe; // meal: 温润一汤 | staple: undefined（不配汤）
  totalMinutes: number;
  pairingNote: string;
  sharedIngredients: string[];
}
