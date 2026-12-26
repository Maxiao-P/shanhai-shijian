import { scaledAmount } from './utils/format';
import { portionText } from './utils/portions';
import { revealDish } from './components/SheetHandle';

import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Reading } from './components/Reading';
import { MotionConfig } from 'motion/react';
import {
  ALL_RECIPES,
  FITNESS_RECIPES,
  HERBAL_RECIPES,
  HOME_RECIPES,
  PASTRY_RECIPES,
  SOUP_RECIPES,
} from './data/recipes';
import { CUISINES } from './data/cuisines';
import { INGREDIENTS } from './data/ingredients';
import { countRecipesByIngredient, matchRecipes } from './utils/matcher';
import { generateStapleSimpleMeal, generateTwoDishOneSoup } from './utils/mealGenerator';
import { filterByAvoidance } from './utils/avoidance';
import { isPantryStaple } from './utils/shoppingMerger';
import { fetchNasState, loadLocalFamilyState, pushNasState, saveLocalFamilyState } from './utils/familySync';
import { Navbar } from './components/Navbar';
import { Scenes } from './components/DailyMenu';
import { HeroScroll } from './components/HeroScroll';
import { SolarTermStrip } from './components/SolarTermStrip';
import { HomeCuratedSections } from './components/HomeCuratedSections';
import { ChapterRail } from './components/ChapterRail';
import { IngredientCabinet } from './components/IngredientCabinet';
import { CuisineCompass } from './components/CuisineCompass';
import { RecipeGallery } from './components/RecipeGallery';
import { matchesCookwareScene, type CookwareScene } from './utils/kitchenMeta';
import { HERO_IMAGES, withMediaVersion } from './utils/assetUrl';
const loadPastryPage = () => import('./pages/PastryPage');
const loadFitnessPage = () => import('./pages/FitnessPage');
const loadHerbsPage = () => import('./pages/HerbsPage');

const PastryPage = lazy(() => loadPastryPage().then((m) => ({ default: m.PastryPage })));
const FitnessPage = lazy(() => loadFitnessPage().then((m) => ({ default: m.FitnessPage })));
const WellnessPage = lazy(() => import('./pages/WellnessPage'));
const HerbsPage = lazy(() => loadHerbsPage().then((m) => ({ default: m.HerbsPage })));

const MealInspirationModal = lazy(() =>
  import('./components/MealInspirationModal').then((m) => ({ default: m.MealInspirationModal })),
);
const RecipeDetailModal = lazy(() =>
  import('./components/RecipeDetailModal').then((m) => ({ default: m.RecipeDetailModal })),
);
const CookingMode = lazy(() => import('./components/CookingMode').then((m) => ({ default: m.CookingMode })));
const PantryDrawer = lazy(() =>
  import('./components/PantryDrawer').then((m) => ({ default: m.PantryDrawer })),
);
const CustomRecipeModal = lazy(() =>
  import('./components/CustomRecipeModal').then((m) => ({ default: m.CustomRecipeModal })),
);
import { VolumeCurtain } from './components/VolumeCurtain';
import { SealMark } from './components/SealMark';
import { FortuneShakerIcon } from './components/ChineseIcons';
import { DAY_META, type AvoidTag, type FamilyState, type SyncStatus, type ThemeMode } from './types/family';
import type {
  CuisineId,
  DifficultyLevel,
  InspirationMode,
  MealSet,
  Recipe,
  RecipeCategory,
  ShoppingItem,
  TasteFilter,
  VolumeId,
} from './types/recipe';

const THEME_KEY = 'shanhai_theme_v3';
const VOLUME_ORDER: VolumeId[] = ['home', 'pastry', 'fitness', 'herbs', 'wellness'];
const VOLUME_HERO_ASSETS = [
  HERO_IMAGES.home,
  HERO_IMAGES.pastry,
  HERO_IMAGES.fitness,
  HERO_IMAGES.herbs,
  HERO_IMAGES.wellness,
];

function readHashVolume(): VolumeId {
  const h = window.location.hash.replace('#', '');
  if (h === 'wellness' || h === 'pastry' || h === 'fitness' || h === 'herbs' || h === 'home') return h;
  return 'home';
}

function readInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export default function App() {
  const [volState, setVolState] = useState<{ volume: VolumeId; direction: 1 | -1; seq: number }>(() => ({
    volume: readHashVolume(),
    direction: 1,
    seq: 0,
  }));
  const activeVolume = volState.volume;
  const volDirection = volState.direction;
  const volSeq = volState.seq;
  const activeVolumeRef = useRef<VolumeId>(activeVolume);
  activeVolumeRef.current = activeVolume;
  const [mountedVolumes, setMountedVolumes] = useState<Set<VolumeId>>(() => new Set([readHashVolume()]));
  const volumeRefs = useRef<Partial<Record<VolumeId, HTMLDivElement | null>>>({});
  const volumeTintTimerRef = useRef<number | null>(null);
  const pendingScrollTimerRef = useRef<number | null>(null);
  const [topic, setTopic] = useState('');
  const [pendingHerbId, setPendingHerbId] = useState<string | null>(null);
  const [quiet, setQuiet] = useState(false);
  const display = useCallback((mode: ThemeMode, q: boolean) => {
    setTheme(mode);
    setQuiet(q);
  }, []);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

  // Unified Family State (local-first + automatic ZSpace NAS sync)
  const [familyState, setFamilyState] = useState<FamilyState>(() => loadLocalFamilyState());
  const [nasAvailable, setNasAvailable] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local-only');
  const syncTimerRef = useRef<number | null>(null);
  const latestStateRef = useRef<FamilyState>(familyState);
  latestStateRef.current = familyState;

  // Volume 1 filters
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [selectedCuisine, setSelectedCuisine] = useState<'all' | CuisineId>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | RecipeCategory>('all');
  const [difficulty, setDifficulty] = useState<'all' | DifficultyLevel>('all');
  const [cookwareScene, setCookwareScene] = useState<CookwareScene>('all');
  const [sortBy, setSortBy] = useState<'default' | 'fastest'>('default');
  const [query, setQuery] = useState('');

  // Overlays
  const [tableSize, setTableSize] = useState<number>();
  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(null);
  const [cookingTarget, setCookingTarget] = useState<{ recipe: Recipe; servings: number } | null>(null);
  const [pantryOpen, setPantryOpen] = useState(false);
  const [pantryTab, setPantryTab] = useState<'saved' | 'shopping' | 'records'>('saved');
  useEffect(() => {
    if (!activeRecipe) setTableSize(undefined);
  }, [activeRecipe]);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editingCustom, setEditingCustom] = useState<Recipe | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Lazy-mount flags preserve AnimatePresence exit animations while keeping initial load lean
  const everOpenedRef = useRef({
    insp: false,
    detail: false,
    cooking: false,
    pantry: false,
    custom: false,
  });
  if (activeRecipe) everOpenedRef.current.detail = true;
  if (cookingTarget) everOpenedRef.current.cooking = true;
  if (pantryOpen) everOpenedRef.current.pantry = true;
  if (customModalOpen) everOpenedRef.current.custom = true;

  // Inspiration (2 dishes + 1 soup OR staple + cold side)
  const [inspOpen, setInspOpen] = useState(false);
  const [inspMode, setInspMode] = useState<InspirationMode>('meal');
  const [inspTaste, setInspTaste] = useState<TasteFilter>('all');
  const [inspCuisine, setInspCuisine] = useState<'all' | CuisineId>('all');
  const [lockedSlots, setLockedSlots] = useState({ dish1: false, dish2: false, soup: false });
  const [mealSet, setMealSet] = useState<MealSet | null>(null);
  const [rollCount, setRollCount] = useState(0);
  if (inspOpen) everOpenedRef.current.insp = true;

  // Sync data-theme & data-volume onto <html>
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#181614' : '#F6F1E7');
    }
  }, [theme]);

  useEffect(() => {
    // Only apply initial volume attribute on first mount; switches delay tint behind curtain
    if (volSeq === 0) {
      document.documentElement.dataset.volume = activeVolume;
    }
  }, [activeVolume, volSeq]);

  useEffect(() => {
    return () => {
      if (volumeTintTimerRef.current) window.clearTimeout(volumeTintTimerRef.current);
      if (pendingScrollTimerRef.current) window.clearTimeout(pendingScrollTimerRef.current);
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  // Initial & focus NAS state pull (handles offline reconnect push + stale-write guard)
  useEffect(() => {
    let active = true;
    const syncFromNas = async () => {
      if (syncTimerRef.current !== null) return;
      const { available, state } = await fetchNasState();
      if (!active) return;
      setNasAvailable(available);
      if (!available) {
        setSyncStatus('local-only');
        return;
      }
      if (state && state.updatedAt > latestStateRef.current.updatedAt) {
        latestStateRef.current = state;
        setFamilyState(state);
        saveLocalFamilyState(state);
        setSyncStatus('nas-synced');
      } else if (latestStateRef.current.updatedAt > (state?.updatedAt ?? 0)) {
        const result = await pushNasState(latestStateRef.current);
        if (!active) return;
        if (result.conflictState) {
          latestStateRef.current = result.conflictState;
          setFamilyState(result.conflictState);
          saveLocalFamilyState(result.conflictState);
          setSyncStatus('nas-synced');
        } else {
          setSyncStatus(result.ok ? 'nas-synced' : 'error');
        }
      } else {
        setSyncStatus('nas-synced');
      }
    };
    syncFromNas();
    const onFocus = () => {
      syncFromNas();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  // Mutate family state atomically with side effects outside the updater (StrictMode-safe)
  const mutateFamilyState = useCallback(
    (updater: (prev: FamilyState) => FamilyState) => {
      const prev = latestStateRef.current;
      const draft = updater(prev);
      if (draft === prev) return;
      const next: FamilyState = { ...draft, version: 3, updatedAt: Date.now() };
      latestStateRef.current = next;
      setFamilyState(next);
      saveLocalFamilyState(next);
      if (nasAvailable) {
        setSyncStatus('syncing');
        if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = window.setTimeout(async () => {
          syncTimerRef.current = null;
          const result = await pushNasState(latestStateRef.current);
          if (result.conflictState) {
            latestStateRef.current = result.conflictState;
            setFamilyState(result.conflictState);
            saveLocalFamilyState(result.conflictState);
            setSyncStatus('nas-synced');
            return;
          }
          setSyncStatus(result.ok ? 'nas-synced' : 'error');
        }, 320);
      }
    },
    [nasAvailable],
  );

  // Merge built-in 332 recipes with user's custom family secret recipes
  const allRecipes = useMemo(
    () => [...familyState.customRecipes, ...ALL_RECIPES],
    [familyState.customRecipes],
  );
  const homePoolAll = useMemo(
    () => [...familyState.customRecipes.filter((r) => (r.volume ?? 'home') === 'home'), ...HOME_RECIPES],
    [familyState.customRecipes],
  );
  const pastryPoolAll = useMemo(
    () => [...familyState.customRecipes.filter((r) => r.volume === 'pastry'), ...PASTRY_RECIPES],
    [familyState.customRecipes],
  );
  const fitnessPoolAll = useMemo(
    () => [...familyState.customRecipes.filter((r) => r.volume === 'fitness'), ...FITNESS_RECIPES],
    [familyState.customRecipes],
  );
  const herbalPoolAll = useMemo(
    () => [...familyState.customRecipes.filter((r) => r.volume === 'herbs'), ...HERBAL_RECIPES],
    [familyState.customRecipes],
  );
  const allRecipeMap = useMemo(() => {
    const map = new Map<string, Recipe>();
    for (const r of allRecipes) map.set(r.id, r);
    return map;
  }, [allRecipes]);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const ids = new Set([...familyState.savedIds]);
    const paths = [...ids]
      .map((id) => allRecipeMap.get(id)?.image)
      .filter((p): p is string => !!p)
      .map(withMediaVersion);
    if (paths.length)
      void navigator.serviceWorker.ready.then((reg) =>
        reg.active?.postMessage({ type: 'family-reading', paths }),
      );
  }, [allRecipeMap, familyState.savedIds]);
  const savedIds = useMemo(() => new Set(familyState.savedIds), [familyState.savedIds]);
  const savedRecipes = useMemo(
    () => familyState.savedIds.map((id) => allRecipeMap.get(id)).filter((r): r is Recipe => Boolean(r)),
    [familyState.savedIds, allRecipeMap],
  );

  const scheduleVolumeTint = useCallback((v: VolumeId) => {
    if (volumeTintTimerRef.current) {
      window.clearTimeout(volumeTintTimerRef.current);
      volumeTintTimerRef.current = null;
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      document.documentElement.dataset.volume = v;
      return;
    }
    volumeTintTimerRef.current = window.setTimeout(() => {
      document.documentElement.dataset.volume = v;
      volumeTintTimerRef.current = null;
    }, 120);
  }, []);

  // Hash navigation & idle hero preload (side effects kept outside setState updater)
  useEffect(() => {
    const onHash = () => {
      const next = readHashVolume();
      const prev = activeVolumeRef.current;
      if (prev === next) return;
      const dir = VOLUME_ORDER.indexOf(next) >= VOLUME_ORDER.indexOf(prev) ? 1 : -1;
      scheduleVolumeTint(next);
      setMountedVolumes((m) => (m.has(next) ? m : new Set([...m, next])));
      if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: 'auto' });
      setVolState((s) => ({ volume: next, direction: dir, seq: s.seq + 1 }));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [scheduleVolumeTint]);

  useEffect(() => {
    const preload = () => {
      for (const src of VOLUME_HERO_ASSETS) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        if (typeof img.decode === 'function') img.decode().catch(() => {});
      }
      // Silently prefetch lazy volume chunks so switches stay instant behind VolumeCurtain
      void loadPastryPage();
      void loadFitnessPage();
      void loadHerbsPage();
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(preload);
      return () => {
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = globalThis.setTimeout(preload, 600);
    return () => globalThis.clearTimeout(timer);
  }, []);

  // Lenis smooth scrolling
  const lenisRef = useRef<Lenis | null>(null);
  const anyOverlayOpen = Boolean(
    activeRecipe || cookingTarget || pantryOpen || (inspOpen && mealSet) || customModalOpen || searchOpen,
  );

  // Centralized Escape (closes topmost overlay only) & Ctrl/Cmd+K search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (cookingTarget || customModalOpen || document.querySelector('dialog[open]')) return;
        e.preventDefault();
        setSearchOpen((o) => !o);
        return;
      }
      if (document.querySelector('dialog[open]') || e.key !== 'Escape') return;
      if (cookingTarget) return; // CookingMode handles its own Escape (peek drawer -> exit)
      if (searchOpen) setSearchOpen(false);
      else if (customModalOpen) {
        setCustomModalOpen(false);
        setEditingCustom(null);
      } else if (activeRecipe) setActiveRecipe(null);
      else if (inspOpen) setInspOpen(false);
      else if (pantryOpen) setPantryOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cookingTarget, searchOpen, customModalOpen, activeRecipe, inspOpen, pantryOpen]);

  useEffect(() => {
    // Only enable Lenis on fine-pointer desktop devices; touch devices use native inertial scrolling
    const isDesktopPointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (quiet || !isDesktopPointer || prefersReduced) return;
    const lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenisRef.current = lenis;
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [quiet]);

  // Idle-prefetch modal chunks so 1st open has zero chunk-load stall
  useEffect(() => {
    const prefetch = () => {
      void import('./components/RecipeDetailModal');
      void import('./components/MealInspirationModal');
      void import('./components/PantryDrawer');
      void import('./components/CustomRecipeModal');
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(prefetch, { timeout: 2000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    if (anyOverlayOpen) {
      const prevHtml = document.documentElement.style.overflow;
      const prevBody = document.body.style.overflow;
      const bodyWidthBefore = document.body.getBoundingClientRect().width;
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      const delta = Math.max(0, Math.round(document.body.getBoundingClientRect().width - bodyWidthBefore));
      if (delta > 0) {
        document.documentElement.style.setProperty('--scrollbar-comp', `${delta}px`);
      }
      return () => {
        document.documentElement.style.overflow = prevHtml;
        document.body.style.overflow = prevBody;
        document.documentElement.style.setProperty('--scrollbar-comp', '0px');
        lenisRef.current?.start();
      };
    }
    lenisRef.current?.start();
  }, [anyOverlayOpen]);

  const selectVolume = useCallback(
    (v: VolumeId, opts?: { skipScrollTop?: boolean }) => {
      const prev = activeVolumeRef.current;
      setMountedVolumes((m) => (m.has(v) ? m : new Set([...m, v])));
      if (prev === v) {
        if (!opts?.skipScrollTop) {
          if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 0.45 });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      const dir = VOLUME_ORDER.indexOf(v) >= VOLUME_ORDER.indexOf(prev) ? 1 : -1;
      scheduleVolumeTint(v);
      window.history.replaceState(null, '', `#${v}`);
      if (!opts?.skipScrollTop) {
        if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
        else window.scrollTo({ top: 0, behavior: 'auto' });
      }
      setVolState((s) => ({ volume: v, direction: dir, seq: s.seq + 1 }));
    },
    [scheduleVolumeTint],
  );

  // Keep the photograph stationary while the new title settles under the curtain.
  useLayoutEffect(() => {
    if (quiet || !volSeq || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const copy = volumeRefs.current[activeVolume]?.querySelector('.volume-cover > div');
    const animation = copy?.animate?.(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 280, delay: window.innerWidth < 701 ? 100 : 190, easing: 'ease-out', fill: 'backwards' },
    );
    return () => animation?.cancel();
  }, [activeVolume, volSeq]);

  useEffect(() => {
    const id = new URLSearchParams(location.search).get('recipe');
    if (id) {
      setActiveRecipe(ALL_RECIPES.find((r) => r.id === id) ?? null);
      const url = new URL(location.href);
      url.searchParams.delete('recipe');
      history.replaceState(null, '', url);
    }
  }, []);
  const handleOpenRecipe = useCallback((r: Recipe) => revealDish(r.image, () => setActiveRecipe(r)), []);
  const handleClearPendingHerb = useCallback(() => setPendingHerbId(null), []);

  const isFilteredView =
    selectedIngredients.length > 0 ||
    selectedCuisine !== 'all' ||
    selectedCategory !== 'all' ||
    difficulty !== 'all' ||
    cookwareScene !== 'all' ||
    query.trim().length > 0;

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      lenisRef.current?.resize();
    });
    return () => cancelAnimationFrame(raf);
  }, [activeVolume, isFilteredView]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (lenisRef.current) {
      lenisRef.current.resize();
      lenisRef.current.scrollTo(el, { offset: isDesktop ? -16 : -64 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const scheduleScrollAfterSwitch = useCallback(
    (sectionId: string, switchedVolume: boolean) => {
      if (pendingScrollTimerRef.current) window.clearTimeout(pendingScrollTimerRef.current);
      const delay = switchedVolume ? 520 : 80;
      pendingScrollTimerRef.current = window.setTimeout(() => {
        pendingScrollTimerRef.current = null;
        requestAnimationFrame(() => scrollToSection(sectionId));
      }, delay);
    },
    [scrollToSection],
  );

  const safeAllRecipes = useMemo(
    () => filterByAvoidance(allRecipes, familyState.avoidTags),
    [allRecipes, familyState.avoidTags],
  );
  const safeHomeRecipes = useMemo(
    () => filterByAvoidance(homePoolAll, familyState.avoidTags),
    [homePoolAll, familyState.avoidTags],
  );
  const safePastryRecipes = useMemo(
    () => filterByAvoidance(pastryPoolAll, familyState.avoidTags),
    [pastryPoolAll, familyState.avoidTags],
  );
  const safeFitnessRecipes = useMemo(
    () => filterByAvoidance(fitnessPoolAll, familyState.avoidTags),
    [fitnessPoolAll, familyState.avoidTags],
  );
  const safeHerbalRecipes = useMemo(
    () => filterByAvoidance(herbalPoolAll, familyState.avoidTags),
    [herbalPoolAll, familyState.avoidTags],
  );

  const allowedMap = useMemo(() => new Map(safeAllRecipes.map((r) => [r.id, r])), [safeAllRecipes]);
  useEffect(() => {
    if (mealSet && [mealSet.dish1, mealSet.dish2, mealSet.soup].some((r) => r && !allowedMap.has(r.id))) {
      setMealSet(null);
      setInspOpen(false);
      setLockedSlots({ dish1: false, dish2: false, soup: false });
    }
  }, [allowedMap, mealSet]);
  useEffect(() => {
    if (activeRecipe && !allowedMap.has(activeRecipe.id)) {
      setActiveRecipe(null);
      window.alert('该菜与当前忌口冲突，请选择其他菜品。');
    }
  }, [activeRecipe, allowedMap]);
  const ingredientCounts = useMemo(() => countRecipesByIngredient(safeAllRecipes), [safeAllRecipes]);
  const cuisineCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of safeHomeRecipes) map.set(r.cuisineId, (map.get(r.cuisineId) ?? 0) + 1);
    return map;
  }, [safeHomeRecipes]);

  const matchResults = useMemo(() => {
    const pool = selectedIngredients.length > 0 ? safeAllRecipes : safeHomeRecipes;
    const base = matchRecipes(pool, {
      selectedIngredients,
      cuisineId: selectedCuisine,
      category: selectedCategory,
      difficulty,
      query,
    }).filter((m) => matchesCookwareScene(m.recipe, cookwareScene));

    if (sortBy === 'fastest') {
      return [...base].sort(
        (a, b) => a.recipe.prepTime + a.recipe.cookTime - (b.recipe.prepTime + b.recipe.cookTime),
      );
    }
    return base;
  }, [
    selectedIngredients,
    safeAllRecipes,
    safeHomeRecipes,
    selectedCuisine,
    selectedCategory,
    difficulty,
    cookwareScene,
    sortBy,
    query,
  ]);

  const matchSummary = useMemo(() => {
    const fullCount = matchResults.filter((m) => m.matchTier === 'full').length;
    const almostCount = matchResults.filter((m) => m.matchTier === 'almost').length;
    return { total: matchResults.length, fullCount, almostCount };
  }, [matchResults]);

  const toggleIngredient = useCallback((id: string) => {
    setSelectedIngredients((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const handleToggleAvoid = useCallback(
    (tag: AvoidTag) => {
      mutateFamilyState((prev) => ({
        ...prev,
        avoidTags: prev.avoidTags.includes(tag)
          ? prev.avoidTags.filter((t) => t !== tag)
          : [...prev.avoidTags, tag],
      }));
    },
    [mutateFamilyState],
  );

  const handleQuickPickIngredient = useCallback(
    (id: string) => {
      const switched = activeVolumeRef.current !== 'home';
      selectVolume('home', { skipScrollTop: !switched });
      setSelectedIngredients([id]);
      setSelectedCuisine('all');
      setSelectedCategory('all');
      setDifficulty('all');
      setCookwareScene('all');
      setQuery('');
      scheduleScrollAfterSwitch('recipe-gallery', switched);
    },
    [selectVolume, scheduleScrollAfterSwitch],
  );

  const handleJumpToHerb = useCallback(
    (herbId: string) => {
      setActiveRecipe(null);
      setPendingHerbId(herbId);
      const alreadyOnHerbs = activeVolumeRef.current === 'herbs';
      selectVolume('herbs', { skipScrollTop: alreadyOnHerbs });
    },
    [selectVolume],
  );

  const handleSelectSoups = useCallback(() => {
    const switched = activeVolumeRef.current !== 'home';
    selectVolume('home', { skipScrollTop: !switched });
    setSelectedIngredients([]);
    setSelectedCuisine('all');
    setSelectedCategory('soup');
    setDifficulty('all');
    setCookwareScene('all');
    setQuery('');
    scheduleScrollAfterSwitch('recipe-gallery', switched);
  }, [selectVolume, scheduleScrollAfterSwitch]);

  const handleSelectInstantFilter = useCallback(() => {
    const switched = activeVolumeRef.current !== 'home';
    selectVolume('home', { skipScrollTop: !switched });
    setSelectedIngredients([]);
    setSelectedCuisine('all');
    setSelectedCategory('dish');
    setDifficulty('all');
    setCookwareScene('instant');
    setSortBy('fastest');
    setQuery('');
    scheduleScrollAfterSwitch('recipe-gallery', switched);
  }, [selectVolume, scheduleScrollAfterSwitch]);

  const handleToggleSave = useCallback(
    (recipeId: string) => {
      mutateFamilyState((prev) => ({
        ...prev,
        savedIds: prev.savedIds.includes(recipeId)
          ? prev.savedIds.filter((id) => id !== recipeId)
          : [recipeId, ...prev.savedIds],
      }));
    },
    [mutateFamilyState],
  );

  const buildShoppingItemsFromRecipe = (recipe: Recipe, scale: number): ShoppingItem[] =>
    recipe.ingredients
      .filter((g) => g.group !== '调料')
      .flatMap((g, gIdx) =>
        g.items.map((line, iIdx) => ({
          id: `${recipe.id}-${gIdx}-${iIdx}`,
          recipeId: recipe.id,
          recipeName: recipe.name,
          name: line.name,
          amount: line.amount !== null ? scaledAmount(line.amount, scale) : null,
          unit: line.unit,
          note: line.note && portionText(recipe, line.note, recipe.servings * scale),
          checked: false,
        })),
      );

  const addRecipeIngredientsToShopping = useCallback(
    (recipe: Recipe, scale: number) => {
      mutateFamilyState((prev) => {
        const kept = prev.shoppingItems.filter((item) => item.recipeId !== recipe.id);
        return {
          ...prev,
          shoppingItems: [...buildShoppingItemsFromRecipe(recipe, scale), ...kept],
        };
      });
    },
    [mutateFamilyState],
  );

  const handleAddMealToShopping = useCallback(
    (recipes: Recipe[], people?: number) => {
      mutateFamilyState((prev) => {
        // Aggregate repeated recipes by occurrence count to avoid duplicate IDs
        const counts = new Map<string, { recipe: Recipe; count: number }>();
        for (const r of recipes) {
          const hit = counts.get(r.id);
          if (hit) hit.count += 1;
          else counts.set(r.id, { recipe: r, count: 1 });
        }
        const recipeIds = new Set(counts.keys());
        const kept = prev.shoppingItems.filter((item) => !recipeIds.has(item.recipeId));
        const added = [...counts.values()].flatMap(({ recipe, count }) =>
          buildShoppingItemsFromRecipe(recipe, count * (people ? people / recipe.servings : 1)),
        );
        return { ...prev, shoppingItems: [...added, ...kept] };
      });
    },
    [mutateFamilyState],
  );

  const handleSaveNote = useCallback(
    (recipeId: string, note: string) => {
      mutateFamilyState((prev) => ({
        ...prev,
        notes: {
          ...prev.notes,
          [recipeId]: {
            note,
            cookedCount: prev.notes[recipeId]?.cookedCount ?? 0,
            lastCookedAt: prev.notes[recipeId]?.lastCookedAt,
          },
        },
      }));
    },
    [mutateFamilyState],
  );

  const handleMarkCooked = useCallback(
    (recipeId: string) => {
      mutateFamilyState((prev) => ({
        ...prev,
        notes: {
          ...prev.notes,
          [recipeId]: {
            note: prev.notes[recipeId]?.note ?? '',
            cookedCount: (prev.notes[recipeId]?.cookedCount ?? 0) + 1,
            lastCookedAt: Date.now(),
          },
        },
      }));
    },
    [mutateFamilyState],
  );

  const handleSaveCustomRecipe = useCallback(
    (recipe: Recipe) => {
      mutateFamilyState((prev) => {
        const exists = prev.customRecipes.some((r) => r.id === recipe.id);
        const nextCustom = exists
          ? prev.customRecipes.map((r) => (r.id === recipe.id ? recipe : r))
          : [recipe, ...prev.customRecipes];
        const nextSaved = prev.savedIds.includes(recipe.id) ? prev.savedIds : [recipe.id, ...prev.savedIds];
        return { ...prev, customRecipes: nextCustom, savedIds: nextSaved };
      });
      setEditingCustom(null);
      setActiveRecipe(recipe);
    },
    [mutateFamilyState],
  );

  const handleDeleteCustomRecipe = useCallback(
    (recipeId: string) => {
      mutateFamilyState((prev) => {
        const nextWeekly = { ...prev.weeklyPlan };
        for (const d of DAY_META) {
          const dayPlan = prev.weeklyPlan[d.key];
          if (!dayPlan) continue;
          nextWeekly[d.key] = {
            lunch: dayPlan.lunch.filter((id) => id !== recipeId),
            dinner: dayPlan.dinner.filter((id) => id !== recipeId),
          };
        }
        const nextNotes = { ...prev.notes };
        delete nextNotes[recipeId];
        return {
          ...prev,
          customRecipes: prev.customRecipes.filter((r) => r.id !== recipeId),
          savedIds: prev.savedIds.filter((id) => id !== recipeId),
          shoppingItems: prev.shoppingItems.filter((item) => item.recipeId !== recipeId),
          weeklyPlan: nextWeekly,
          notes: nextNotes,
        };
      });
      setMealSet((cur) =>
        cur && (cur.dish1.id === recipeId || cur.dish2.id === recipeId || cur.soup?.id === recipeId)
          ? null
          : cur,
      );
    },
    [mutateFamilyState],
  );

  const rollMeal = useCallback(
    (
      overrideTaste?: TasteFilter,
      overrideCuisine?: 'all' | CuisineId,
      resetLocks = false,
      overrideMode?: InspirationMode,
    ) => {
      const m = overrideMode ?? inspMode;
      const t = overrideTaste ?? inspTaste;
      const c = overrideCuisine ?? inspCuisine;
      if (
        m === 'meal'
          ? !['meat', 'veg', 'soup'].every((role) => safeHomeRecipes.some((r) => r.mealRole === role))
          : !safeAllRecipes.some((r) => r.volume !== 'herbs' && r.mealRole === 'staple')
      ) {
        window.alert('符合忌口条件的食材不足，请尝试其他搭配。');
        return;
      }
      const locks = resetLocks ? { dish1: false, dish2: false, soup: false } : lockedSlots;
      if (resetLocks) setLockedSlots(locks);
      const canReuseLocks =
        mealSet &&
        [mealSet.dish1, mealSet.dish2, mealSet.soup].every((r) => !r || safeAllRecipes.includes(r)) &&
        mealSet.mode === m &&
        !resetLocks;
      const previousIds = mealSet
        ? [mealSet.dish1.id, mealSet.dish2.id, ...(mealSet.soup ? [mealSet.soup.id] : [])]
        : [];
      const next =
        m === 'staple'
          ? generateStapleSimpleMeal(
              safeAllRecipes.filter((r) => r.volume !== 'herbs'),
              {
                taste: t,
                cuisineId: c,
                locked: {
                  dish1: locks.dish1 && canReuseLocks ? mealSet.dish1 : undefined,
                  dish2: locks.dish2 && canReuseLocks ? mealSet.dish2 : undefined,
                },
                previousIds,
              },
            )
          : generateTwoDishOneSoup(safeHomeRecipes, {
              taste: t,
              cuisineId: c,
              locked: {
                dish1: locks.dish1 && canReuseLocks ? mealSet.dish1 : undefined,
                dish2: locks.dish2 && canReuseLocks ? mealSet.dish2 : undefined,
                soup: locks.soup && canReuseLocks ? mealSet.soup : undefined,
              },
              previousIds,
            });
      setMealSet(next);
      setRollCount((n) => n + 1);
    },
    [inspMode, inspTaste, inspCuisine, lockedSlots, mealSet, safeAllRecipes, safeHomeRecipes],
  );

  const handleOpenInspiration = useCallback(() => {
    if (activeVolumeRef.current === 'pastry') {
      setInspMode('staple');
      if (!mealSet || mealSet.mode !== 'staple') rollMeal('all', 'all', true, 'staple');
    } else {
      setInspMode('meal');
      if (!mealSet || mealSet.mode !== 'meal') rollMeal('all', 'all', true, 'meal');
    }
    setInspOpen(true);
  }, [mealSet, rollMeal]);

  const handleOpenStapleInspiration = useCallback(() => {
    setInspMode('staple');
    if (!mealSet || mealSet.mode !== 'staple') rollMeal('all', 'all', true, 'staple');
    setInspOpen(true);
  }, [mealSet, rollMeal]);

  const handleResetAll = useCallback(() => {
    setSelectedIngredients([]);
    setSelectedCuisine('all');
    setSelectedCategory('all');
    setDifficulty('all');
    setCookwareScene('all');
    setSortBy('default');
    setQuery('');
  }, []);

  const uncheckedShoppingCount = useMemo(
    () =>
      familyState.shoppingItems.filter(
        (i) =>
          !i.checked &&
          !isPantryStaple(i.name) &&
          (!allRecipeMap.has(i.recipeId) || allowedMap.has(i.recipeId)),
      ).length,
    [familyState.shoppingItems, allRecipeMap, allowedMap],
  );

  const chapterItems = useMemo(
    () =>
      isFilteredView
        ? [
            { id: 'hero-top', label: '卷首' },
            { id: 'solar-strip', label: '时令' },
            { id: 'ingredient-cabinet', label: '食材' },
            { id: 'recipe-gallery', label: '总目' },
          ]
        : [
            { id: 'hero-top', label: '卷首' },
            { id: 'solar-strip', label: '时令' },
            { id: 'chapter-quick', label: '快手' },
            { id: 'chapter-signature', label: '招牌' },
            { id: 'ingredient-cabinet', label: '食材' },
            { id: 'recipe-gallery', label: '总目' },
          ],
    [isFilteredView],
  );

  return (
    <MotionConfig reducedMotion={quiet ? 'always' : 'user'}>
      <Reading apply={display} />
      <div className="min-h-screen text-ink lg:pl-[68px]">
        <Navbar
          activeVolume={activeVolume}
          onSelectVolume={selectVolume}
          onOpenInspiration={handleOpenInspiration}
          onOpenPantry={(tab) => {
            setPantryTab(tab);
            setPantryOpen(true);
          }}
          onOpenRecipe={(r) => setActiveRecipe(r)}
          onJumpToIngredient={handleQuickPickIngredient}
          onTopic={(name) => {
            selectVolume('herbs');
            setTopic(name);
          }}
          onJumpToHerb={(h) => handleJumpToHerb(h.id)}
          allRecipes={safeAllRecipes}
          savedCount={familyState.savedIds.length}
          shoppingCount={uncheckedShoppingCount}
          searchOpen={searchOpen}
          onSearchOpenChange={setSearchOpen}
        />

        <VolumeCurtain volume={activeVolume} direction={volDirection} seq={volSeq} />

        <main className="relative min-h-[78vh] overflow-x-clip">
          {mountedVolumes.has('home') && (
            <div
              key="vol-home"
              ref={(el) => {
                volumeRefs.current.home = el;
              }}
              hidden={activeVolume !== 'home'}
              className="w-full"
            >
              <HeroScroll
                onOpenInspiration={handleOpenInspiration}
                onQuickPickIngredient={handleQuickPickIngredient}
                onJumpToCabinet={() => scrollToSection('ingredient-cabinet')}
                onSelectSoups={handleSelectSoups}
                onWellness={() => selectVolume('wellness')}
                totalSoups={SOUP_RECIPES.length}
              >
                <Scenes
                  recipes={safeHomeRecipes}
                  family={familyState}
                  open={(r, n) => {
                    setTableSize(n);
                    handleOpenRecipe(r);
                  }}
                />
              </HeroScroll>
              <SolarTermStrip recipeMap={allowedMap} onOpenRecipe={handleOpenRecipe} />
              {!isFilteredView && (
                <HomeCuratedSections
                  recipes={safeHomeRecipes}
                  savedIds={savedIds}
                  onOpenRecipe={handleOpenRecipe}
                  onToggleSave={handleToggleSave}
                  onSelectSoups={handleSelectSoups}
                  onSelectInstantFilter={handleSelectInstantFilter}
                />
              )}
              <IngredientCabinet
                active={activeVolume === 'home'}
                selectedIngredients={selectedIngredients}
                onToggleIngredient={toggleIngredient}
                onClearIngredients={() => setSelectedIngredients([])}
                avoidTags={familyState.avoidTags}
                onToggleAvoid={handleToggleAvoid}
                ingredientCounts={ingredientCounts}
                matchSummary={matchSummary}
                onJumpToGallery={() => scrollToSection('recipe-gallery')}
              />
              <CuisineCompass
                selectedCuisine={selectedCuisine}
                selectedCategory={selectedCategory}
                onSelectCuisine={(c) => {
                  setSelectedCuisine(c);
                  if (c !== 'all' && selectedCategory === 'soup') setSelectedCategory('all');
                }}
                onSelectCategory={setSelectedCategory}
                cuisineCounts={cuisineCounts}
                totalRecipes={safeHomeRecipes.length}
                totalSoups={safeHomeRecipes.filter((r) => r.category === 'soup').length}
              />
              <RecipeGallery
                results={matchResults}
                hasIngredientFilter={selectedIngredients.length > 0}
                isFilteredView={isFilteredView}
                difficulty={difficulty}
                onSelectDifficulty={setDifficulty}
                cookwareScene={cookwareScene}
                onSelectCookwareScene={setCookwareScene}
                sortBy={sortBy}
                onSelectSortBy={setSortBy}
                query={query}
                onQueryChange={setQuery}
                savedIds={savedIds}
                onOpenRecipe={handleOpenRecipe}
                onToggleSave={handleToggleSave}
                onResetAll={handleResetAll}
                onOpenInspiration={handleOpenInspiration}
              />
              {activeVolume === 'home' && <ChapterRail items={chapterItems} onNavigate={scrollToSection} />}
            </div>
          )}

          {mountedVolumes.has('pastry') && (
            <div
              key="vol-pastry"
              ref={(el) => {
                volumeRefs.current.pastry = el;
              }}
              hidden={activeVolume !== 'pastry'}
              className="w-full"
            >
              <Suspense fallback={null}>
                <PastryPage
                  recipes={safePastryRecipes}
                  savedIds={savedIds}
                  onOpenRecipe={handleOpenRecipe}
                  onToggleSave={handleToggleSave}
                  onOpenStapleInspiration={handleOpenStapleInspiration}
                />
              </Suspense>
            </div>
          )}

          {mountedVolumes.has('fitness') && (
            <div
              key="vol-fitness"
              ref={(el) => {
                volumeRefs.current.fitness = el;
              }}
              hidden={activeVolume !== 'fitness'}
              className="w-full"
            >
              <Suspense fallback={null}>
                <FitnessPage
                  recipes={safeFitnessRecipes}
                  savedIds={savedIds}
                  onOpenRecipe={handleOpenRecipe}
                  onToggleSave={handleToggleSave}
                />
              </Suspense>
            </div>
          )}

          {mountedVolumes.has('herbs') && (
            <div
              key="vol-herbs"
              ref={(el) => {
                volumeRefs.current.herbs = el;
              }}
              hidden={activeVolume !== 'herbs'}
              className="w-full"
            >
              <Suspense fallback={null}>
                <HerbsPage
                  topic={topic}
                  clearTopic={() => setTopic('')}
                  allRecipes={safeAllRecipes}
                  herbalRecipes={safeHerbalRecipes}
                  initialHerbId={pendingHerbId}
                  onClearInitialHerb={handleClearPendingHerb}
                  onScrollToElement={scrollToSection}
                  savedIds={savedIds}
                  onOpenRecipe={handleOpenRecipe}
                  onToggleSave={handleToggleSave}
                />
              </Suspense>
            </div>
          )}
          {mountedVolumes.has('wellness') && (
            <div
              ref={(el) => {
                volumeRefs.current.wellness = el;
              }}
              hidden={activeVolume !== 'wellness'}
              className="w-full"
            >
              <Suspense fallback={<p className="p-10">正在打开颐养食笺…</p>}>
                <WellnessPage
                  recipes={safeAllRecipes}
                  family={familyState}
                  open={handleOpenRecipe}
                  save={handleToggleSave}
                />
              </Suspense>
            </div>
          )}
        </main>

        {/* Song-Edition Colophon Footer (书末牌记) */}
        <footer className="band-xuan-warm pb-[82px] pt-12 lg:pb-14 lg:pt-14">
          <div className="page-canvas px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
            <div className="grid grid-cols-1 gap-8 border-b border-ink/10 pb-8 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="flex items-center gap-3">
                  <SealMark text="食" size="sm" />
                  <div>
                    <div className="font-serif-cn text-[17px] font-bold tracking-[0.2em] text-ink">
                      山海食笺
                    </div>
                    <div className="text-[12px] tracking-[0.14em] text-ink-muted">SHAN HAI SHI JIAN</div>
                  </div>
                </div>
                <p className="mt-3 max-w-[40ch] text-[13.5px] leading-[1.9] text-ink-secondary">
                  收录 {CUISINES.length} 大地域风味、{allRecipes.length}{' '}
                  道家常菜、面点、轻膳与药膳食方，支持按冰箱现成食材寻味与合并采买。
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 text-[13.5px] md:col-span-7 sm:grid-cols-3">
                <div>
                  <div className="mb-2.5 font-serif-cn text-[13.5px] font-semibold tracking-[0.14em] text-ink">
                    五卷目录
                  </div>
                  <ul className="space-y-2 text-ink-secondary">
                    <li>
                      <button
                        type="button"
                        onClick={() => selectVolume('home')}
                        className="hover:text-cinnabar cursor-pointer"
                      >
                        卷壹 · 烟火家常
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => selectVolume('pastry')}
                        className="hover:text-[var(--pastry-accent)] cursor-pointer"
                      >
                        卷贰 · 麦香面点
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => selectVolume('fitness')}
                        className="hover:text-celadon-deep cursor-pointer"
                      >
                        卷叁 · 轻膳体态
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => selectVolume('herbs')}
                        className="hover:text-[var(--herb-accent-text)] cursor-pointer"
                      >
                        卷肆 · 本草食养
                      </button>
                    </li>
                    <li>
                      <button onClick={() => selectVolume('wellness')}>卷伍 · 颐养食笺</button>
                    </li>
                  </ul>
                </div>

                <div>
                  <div className="mb-2.5 font-serif-cn text-[13.5px] font-semibold tracking-[0.14em] text-ink">
                    厨房工具
                  </div>
                  <ul className="space-y-2 text-ink-secondary">
                    <li>
                      <button
                        type="button"
                        onClick={handleOpenInspiration}
                        className="inline-flex items-center gap-1 hover:text-cinnabar cursor-pointer"
                      >
                        <FortuneShakerIcon className="h-3.5 w-3.5 text-cinnabar" />
                        两菜一汤摇签
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setPantryTab('shopping');
                          setPantryOpen(true);
                        }}
                        className="hover:text-celadon-deep cursor-pointer"
                      >
                        合并采买清单
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCustom(null);
                          setCustomModalOpen(true);
                        }}
                        className="hover:text-cinnabar cursor-pointer"
                      >
                        + 录入私房菜
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <div className="mb-2.5 font-serif-cn text-[13.5px] font-semibold tracking-[0.14em] text-ink">
                    馆藏状态
                  </div>
                  <p className="text-[13px] leading-relaxed text-ink-muted">
                    {import.meta.env.MODE === 'desktop'
                      ? syncStatus === 'error' ? '本机写入异常，请检查可用空间' : '离线版 · 收藏、笔记和采买清单保存在这台电脑上'
                      : syncStatus === 'nas-synced'
                      ? '已连接极空间 Z4Pro · 家庭收藏与采买清单实时共享'
                      : syncStatus === 'syncing'
                        ? '正在与极空间 NAS 同步数据…'
                        : '当前为本机缓存模式 · 连接局域网自动同步'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-ink-muted">
              <span>山海食笺 · 循四时而食，静心做好一顿饭</span>
              <span className="font-num tracking-[0.06em]">
                {import.meta.env.MODE === 'desktop' ? '桌面版' : 'V5'} · {allRecipes.length} 食方 · {import.meta.env.MODE === 'desktop' ? INGREDIENTS.length : 80} 食材 · 24 本草
              </span>
            </div>
          </div>
        </footer>

        {/* Overlays (each in its own Suspense boundary so loading one never suspends another's exit animation) */}
        {everOpenedRef.current.insp && (
          <Suspense fallback={null}>
            <MealInspirationModal
              open={inspOpen && !!mealSet}
              onClose={() => setInspOpen(false)}
              mode={inspMode}
              onChangeMode={(m) => {
                setInspMode(m);
                rollMeal(inspTaste, inspCuisine, true, m);
              }}
              mealSet={mealSet}
              taste={inspTaste}
              cuisineFilter={inspCuisine}
              lockedSlots={lockedSlots}
              onChangeTaste={(t) => {
                setInspTaste(t);
                rollMeal(t, inspCuisine, false);
              }}
              onChangeCuisine={(c) => {
                setInspCuisine(c);
                rollMeal(inspTaste, c, true);
              }}
              onToggleLock={(slot) => setLockedSlots((prev) => ({ ...prev, [slot]: !prev[slot] }))}
              onReroll={() => rollMeal()}
              onOpenRecipe={(r) => {
                setInspOpen(false);
                setActiveRecipe(r);
              }}
              onAddMealToShopping={handleAddMealToShopping}
              rollCount={rollCount}
            />
          </Suspense>
        )}

        {everOpenedRef.current.detail && (
          <Suspense fallback={null}>
            <RecipeDetailModal
              initialServings={tableSize}
              recipe={activeRecipe && allowedMap.has(activeRecipe.id) ? activeRecipe : null}
              allRecipes={safeAllRecipes}
              isSaved={activeRecipe ? savedIds.has(activeRecipe.id) : false}
              noteEntry={activeRecipe ? familyState.notes[activeRecipe.id] : undefined}
              onSaveNote={handleSaveNote}
              onMarkCooked={handleMarkCooked}
              onEditCustom={(r) => {
                setActiveRecipe(null);
                setEditingCustom(r);
                setCustomModalOpen(true);
              }}
              onDeleteCustom={handleDeleteCustomRecipe}
              onClose={() => setActiveRecipe(null)}
              onToggleSave={handleToggleSave}
              onStartCooking={(recipe, servings) => {
                setActiveRecipe(null);
                setCookingTarget({ recipe, servings });
              }}
              onAddIngredientsToShopping={addRecipeIngredientsToShopping}
              onSelectIngredientFromDetail={(ingredientId) => {
                setActiveRecipe(null);
                handleQuickPickIngredient(ingredientId);
              }}
              onJumpToHerb={handleJumpToHerb}
              onOpenRelatedRecipe={(r) => {
                setTableSize(undefined);
                setActiveRecipe(r);
              }}
            />
          </Suspense>
        )}

        {everOpenedRef.current.cooking && (
          <Suspense fallback={null}>
            <CookingMode
              recipe={cookingTarget?.recipe ?? null}
              servings={cookingTarget?.servings ?? 2}
              onDone={handleMarkCooked}
              onClose={() => setCookingTarget(null)}
            />
          </Suspense>
        )}

        {everOpenedRef.current.pantry && (
          <Suspense fallback={null}>
            <PantryDrawer
              onPrepShopping={handleAddMealToShopping}
              family={familyState}
              recipes={safeAllRecipes}
              open={pantryOpen}
              tab={pantryTab}
              onTabChange={setPantryTab}
              onClose={() => setPantryOpen(false)}
              savedRecipes={savedRecipes.filter((r) => allowedMap.has(r.id))}
              shoppingItems={familyState.shoppingItems.filter(
                (i) => !allRecipeMap.has(i.recipeId) || allowedMap.has(i.recipeId),
              )}
              syncStatus={syncStatus}
              onOpenRecipe={(r) => setActiveRecipe(r)}
              onOpenCustomModal={() => {
                setEditingCustom(null);
                setCustomModalOpen(true);
              }}
              onToggleSave={handleToggleSave}
              onToggleShoppingCheck={(ids) =>
                mutateFamilyState((prev) => {
                  const idSet = new Set(ids);
                  const targets = prev.shoppingItems.filter((i) => idSet.has(i.id));
                  const nextChecked = !targets.every((t) => t.checked);
                  return {
                    ...prev,
                    shoppingItems: prev.shoppingItems.map((item) =>
                      idSet.has(item.id) ? { ...item, checked: nextChecked } : item,
                    ),
                  };
                })
              }
              onClearCheckedShopping={() =>
                mutateFamilyState((prev) => ({
                  ...prev,
                  shoppingItems: prev.shoppingItems.filter((item) => !item.checked),
                }))
              }
              onClearAllShopping={() => mutateFamilyState((prev) => ({ ...prev, shoppingItems: [] }))}
            />
          </Suspense>
        )}

        {everOpenedRef.current.custom && (
          <Suspense fallback={null}>
            <CustomRecipeModal
              open={customModalOpen}
              editingRecipe={editingCustom}
              nasAvailable={nasAvailable}
              onClose={() => {
                setCustomModalOpen(false);
                setEditingCustom(null);
              }}
              onSaveRecipe={handleSaveCustomRecipe}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
