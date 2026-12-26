import { createEmptyFamilyState, type FamilyState } from '../types/family';

const LOCAL_STATE_KEY = 'shanhai_family_state_v3';
const LEGACY_SAVED_KEY = 'shanhai_saved_recipes_v2';
const LEGACY_SHOPPING_KEY = 'shanhai_shopping_list_v2';

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function loadLocalFamilyState(): FamilyState {
  const saved = readJson<Partial<FamilyState>>(LOCAL_STATE_KEY);
  const base = createEmptyFamilyState();
  if (saved && saved.version === 3) {
    return {
      ...base,
      ...saved,
      weeklyPlan: { ...base.weeklyPlan, ...(saved.weeklyPlan ?? {}) },
      notes: saved.notes ?? {},
      customRecipes: Array.isArray(saved.customRecipes) ? saved.customRecipes : [],
      savedIds: Array.isArray(saved.savedIds) ? saved.savedIds : [],
      shoppingItems: Array.isArray(saved.shoppingItems) ? saved.shoppingItems : [],
      avoidTags: Array.isArray(saved.avoidTags) ? saved.avoidTags : [],
      updatedAt: typeof saved.updatedAt === 'number' ? saved.updatedAt : 0,
    };
  }

  // Seamless one-time migration from V2 localStorage keys
  const legacySaved = readJson<string[]>(LEGACY_SAVED_KEY);
  const legacyShopping = readJson<FamilyState['shoppingItems']>(LEGACY_SHOPPING_KEY);
  return {
    ...base,
    savedIds: Array.isArray(legacySaved) ? legacySaved : [],
    shoppingItems: Array.isArray(legacyShopping) ? legacyShopping : [],
    updatedAt: (legacySaved?.length || legacyShopping?.length) ? Date.now() : 0,
  };
}

export function saveLocalFamilyState(state: FamilyState): boolean {
  try {
    localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(state));
    return true;
  } catch {
    console.warn('[shanhai] localStorage quota exceeded while saving state');
    return false;
  }
}

/** Check if the ZSpace NAS sync backend is reachable on same origin */
export async function fetchNasState(): Promise<{ available: boolean; state: FamilyState | null }> {
  try {
    const res = await fetch('/api/state', { cache: 'no-store' });
    if (!res.ok) return { available: false, state: null };
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return { available: false, state: null };
    const data = await res.json();
    if (!data || data.ok === false) return { available: false, state: null };
    if (data.state && data.state.version === 3) {
      const base = createEmptyFamilyState();
      return {
        available: true,
        state: {
          ...base,
          ...data.state,
          weeklyPlan: { ...base.weeklyPlan, ...(data.state.weeklyPlan ?? {}) },
          notes: data.state.notes ?? {},
          customRecipes: Array.isArray(data.state.customRecipes) ? data.state.customRecipes : [],
          savedIds: Array.isArray(data.state.savedIds) ? data.state.savedIds : [],
          shoppingItems: Array.isArray(data.state.shoppingItems) ? data.state.shoppingItems : [],
          avoidTags: Array.isArray(data.state.avoidTags) ? data.state.avoidTags : [],
        },
      };
    }
    return { available: true, state: null };
  } catch {
    return { available: false, state: null };
  }
}

export async function pushNasState(
  state: FamilyState
): Promise<{ ok: boolean; conflictState?: FamilyState }> {
  try {
    const res = await fetch('/api/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
    if (res.status === 409) {
      const data = await res.json().catch(() => null);
      if (data?.state && data.state.version === 3) {
        const base = createEmptyFamilyState();
        return {
          ok: false,
          conflictState: {
            ...base,
            ...data.state,
            weeklyPlan: { ...base.weeklyPlan, ...(data.state.weeklyPlan ?? {}) },
            notes: data.state.notes ?? {},
            customRecipes: Array.isArray(data.state.customRecipes) ? data.state.customRecipes : [],
            savedIds: Array.isArray(data.state.savedIds) ? data.state.savedIds : [],
            shoppingItems: Array.isArray(data.state.shoppingItems) ? data.state.shoppingItems : [],
            avoidTags: Array.isArray(data.state.avoidTags) ? data.state.avoidTags : [],
          },
        };
      }
      return { ok: false };
    }
    if (!res.ok) return { ok: false };
    const data = await res.json().catch(() => null);
    return { ok: Boolean(data?.ok) };
  } catch {
    return { ok: false };
  }
}

/** Compress photo in browser canvas for fast NAS upload or compact local-only fallback */
function resizeImageToDataUrl(file: File, maxW = 1152, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, w, h);
        const out = canvas.toDataURL('image/webp', quality);
        resolve(out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('图片读取失败'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

export async function uploadRecipePhoto(file: File, nasAvailable: boolean): Promise<string> {
  if (!nasAvailable) {
    // Keep local-only base64 compact to protect the 5MB localStorage quota
    return resizeImageToDataUrl(file, 640, 0.7);
  }

  const dataUrl = await resizeImageToDataUrl(file, 1152, 0.86);
  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl, filename: file.name }),
    });
    if (!res.ok) return resizeImageToDataUrl(file, 640, 0.7);
    const data = await res.json();
    if (data?.ok && typeof data.url === 'string') return data.url;
    return resizeImageToDataUrl(file, 640, 0.7);
  } catch {
    return resizeImageToDataUrl(file, 640, 0.7);
  }
}
