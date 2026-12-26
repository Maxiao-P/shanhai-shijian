import { ModalFocus } from './ModalFocus';
import {SheetHandle} from './SheetHandle'
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, Plus, Trash2, X } from 'lucide-react';
import { CUISINES } from '../data/cuisines';
import { CraftButton } from './CraftButton';
import { uploadRecipePhoto } from '../utils/familySync';
import { withMediaVersion } from '../utils/assetUrl';
import type { CuisineId, DifficultyLevel, Recipe, RecipeCategory, VolumeId } from '../types/recipe';

interface CustomRecipeModalProps {
  open: boolean;
  editingRecipe: Recipe | null;
  nasAvailable: boolean;
  onClose: () => void;
  onSaveRecipe: (recipe: Recipe) => void;
}

interface IngredientDraft {
  name: string;
  amount: string;
  unit: string;
}

interface StepDraft {
  title: string;
  instruction: string;
  durationSec: string;
}

const DEFAULT_PLACEHOLDER_IMG = '/images/hero/hero-banquet.webp';

export function CustomRecipeModal({
  open,
  editingRecipe,
  nasAvailable,
  onClose,
  onSaveRecipe,
}: CustomRecipeModalProps) {
  const [name, setName] = useState('');
  const [volume, setVolume] = useState<VolumeId>('home');
  const [cuisineId, setCuisineId] = useState<CuisineId>('guangdong');
  const [category, setCategory] = useState<RecipeCategory>('dish');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('家常经典');
  const [prepTime, setPrepTime] = useState('10');
  const [cookTime, setCookTime] = useState('20');
  const [servings, setServings] = useState('2');
  const [summary, setSummary] = useState('');
  const [tipsText, setTipsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [ingredients, setIngredients] = useState<IngredientDraft[]>([
    { name: '', amount: '', unit: '克' },
    { name: '', amount: '', unit: '克' },
  ]);
  const [steps, setSteps] = useState<StepDraft[]>([
    { title: '备料处理', instruction: '', durationSec: '' },
    { title: '下锅烹制', instruction: '', durationSec: '' },
  ]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    if (editingRecipe) {
      setName(editingRecipe.name);
      setVolume(editingRecipe.volume ?? 'home');
      setCuisineId(editingRecipe.cuisineId);
      setCategory(editingRecipe.category);
      setDifficulty(editingRecipe.difficulty);
      setPrepTime(String(editingRecipe.prepTime));
      setCookTime(String(editingRecipe.cookTime));
      setServings(String(editingRecipe.servings));
      setSummary(editingRecipe.summary);
      setTipsText(editingRecipe.chefTips.join('\n'));
      setImageUrl(editingRecipe.image);
      const flatIngs = editingRecipe.ingredients.flatMap((g) => g.items);
      setIngredients(
        flatIngs.length > 0
          ? flatIngs.map((i) => ({
              name: i.name,
              amount: i.amount !== null ? String(i.amount) : '',
              unit: i.unit,
            }))
          : [{ name: '', amount: '', unit: '克' }]
      );
      setSteps(
        editingRecipe.steps.length > 0
          ? editingRecipe.steps.map((s) => ({
              title: s.title,
              instruction: s.instruction,
              durationSec: s.durationSeconds ? String(s.durationSeconds) : '',
            }))
          : [{ title: '制作步骤', instruction: '', durationSec: '' }]
      );
    } else {
      setName('');
      setVolume('home');
      setCuisineId('guangdong');
      setCategory('dish');
      setDifficulty('家常经典');
      setPrepTime('10');
      setCookTime('20');
      setServings('2');
      setSummary('');
      setTipsText('');
      setImageUrl('');
      setIngredients([
        { name: '', amount: '', unit: '克' },
        { name: '', amount: '', unit: '勺' },
      ]);
      setSteps([
        { title: '备料处理', instruction: '', durationSec: '' },
        { title: '下锅烹制', instruction: '', durationSec: '' },
      ]);
    }
  }, [open, editingRecipe]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg('');
    try {
      const url = await uploadRecipePhoto(file, nasAvailable);
      setImageUrl(url);
    } catch {
      setErrorMsg('照片处理失败，请换一张 JPG/PNG/WebP 图片重试。');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      setErrorMsg('请先填写菜名');
      return;
    }
    const validIngs = ingredients
      .map((i) => ({
        name: i.name.trim(),
        amount: i.amount.trim() ? Number(i.amount.trim()) : null,
        unit: i.unit.trim() || '适量',
      }))
      .filter((i) => i.name.length > 0)
      .map((i) => ({
        ...i,
        amount: i.amount !== null && Number.isFinite(i.amount) && i.amount > 0 ? i.amount : null,
      }));
    const validSteps = steps
      .map((s, idx) => ({
        title: s.title.trim() || `步骤 ${idx + 1}`,
        instruction: s.instruction.trim(),
        durationSeconds: s.durationSec.trim() ? Math.max(0, Math.round(Number(s.durationSec))) || undefined : undefined,
      }))
      .filter((s) => s.instruction.length > 0);

    if (validSteps.length === 0) {
      setErrorMsg('请至少填写一步制作步骤');
      return;
    }

    const recipe: Recipe = {
      id: editingRecipe?.id ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      pinyin: cleanName,
      cuisineId,
      volume,
      category,
      mealRole: category === 'soup' ? 'soup' : 'meat',
      subTag: '私房秘制',
      image: imageUrl || DEFAULT_PLACEHOLDER_IMG,
      summary: summary.trim() || '家人私房珍藏的家常好味。',
      prepTime: Math.max(1, Number(prepTime) || 10),
      cookTime: Math.max(1, Number(cookTime) || 20),
      servings: Math.max(1, Math.min(8, Math.round(Number(servings) || 2))),
      difficulty,
      flavorProfile: editingRecipe?.flavorProfile ?? {
        umami: 4,
        spicy: 0,
        numbing: 0,
        savory: 4,
        sweet: 1,
        sour: 0,
      },
      keyIngredients: [],
      ingredients: [
        {
          group: '主料',
          items: validIngs.length > 0 ? validIngs : [{ name: '家常配料', amount: 1, unit: '份' }],
        },
      ],
      steps: validSteps,
      chefTips: tipsText
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
      imagePrompt: 'User uploaded custom family recipe',
      isCustom: true,
      createdAt: editingRecipe?.createdAt ?? Date.now(),
    };

    onSaveRecipe(recipe);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-recipe-title"
        >
          <ModalFocus />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141210]/62"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985, transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] } }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 flex h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[20px] border-t border-ink/15 bg-xuan will-change-transform sm:h-auto sm:max-h-[90dvh] sm:rounded-[6px] sm:border"
          >
            <SheetHandle close={onClose}/>
            <div className="flex shrink-0 items-center justify-between border-b border-ink/10 bg-silk px-4 py-2.5 sm:px-5 sm:py-3">
              <div>
                <h2 id="custom-recipe-title" className="font-serif-cn text-[17px] font-bold text-ink">
                  {editingRecipe ? '编辑私房菜' : '录入家庭私房菜'}
                </h2>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  {import.meta.env.MODE === 'desktop' ? '照片和食谱保存在这台电脑上' :
                    nasAvailable ? '照片与食谱将直接保存至极空间 NAS 共享' : '当前为本机缓存模式；连接极空间后自动同步'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭录入窗口"
                className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
              >
                <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="sheet-scroll ink-scroll min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5 sm:py-5"
            >
              {errorMsg && (
                <div className="border-t border-b border-cinnabar/35 bg-cinnabar-soft/75 px-3.5 py-2 text-xs text-cinnabar-deep">
                  {errorMsg}
                </div>
              )}

              {/* Photo upload */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="relative flex h-28 w-36 shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-[2px] border border-dashed border-ink/25 bg-silk text-ink-muted hover:border-cinnabar/55 hover:text-cinnabar transition-colors cursor-pointer"
                >
                  {imageUrl ? (
                    <>
                      <img src={withMediaVersion(imageUrl)} alt="菜品预览" className="h-full w-full object-cover" />
                      {uploading && (
                        <span className="absolute inset-0 flex items-center justify-center bg-[#181715]/60 text-[11px] font-medium text-[#F6F1E7]">
                          处理中…
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <Camera className="h-5 w-5" strokeWidth={1.5} />
                      <span className="text-[11px]">{uploading ? '处理中…' : '上传实拍图'}</span>
                    </>
                  )}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="菜名，如：外婆红烧小排"
                    className="h-9 w-full rounded-[2px] border border-ink/15 bg-silk px-3 text-sm font-medium text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none"
                  />
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="一句话简介（可选）"
                    className="h-9 w-full rounded-[2px] border border-ink/15 bg-silk px-3 text-[13.5px] text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none"
                  />
                </div>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <label className="text-xs text-ink-secondary">
                  归属卷目
                  <select
                    value={volume}
                    onChange={(e) => setVolume(e.target.value as VolumeId)}
                    className="mt-1 h-9 w-full rounded-[6px] border border-ink/15 bg-silk px-2 text-[13.5px] text-ink focus:border-cinnabar focus:outline-none"
                  >
                    <option value="home">山海家常</option>
                    <option value="pastry">麦香面点</option>
                    <option value="fitness">轻膳体态</option>
                    <option value="herbs">本草食养</option>
                  </select>
                </label>

                <label className="text-xs text-ink-secondary">
                  风味菜系
                  <select
                    value={cuisineId}
                    onChange={(e) => setCuisineId(e.target.value as CuisineId)}
                    className="mt-1 h-9 w-full rounded-[6px] border border-ink/15 bg-silk px-2 text-[13.5px] text-ink focus:border-cinnabar focus:outline-none"
                  >
                    {CUISINES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-xs text-ink-secondary">
                  菜 / 汤
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as RecipeCategory)}
                    className="mt-1 h-9 w-full rounded-[6px] border border-ink/15 bg-silk px-2 text-[13.5px] text-ink focus:border-cinnabar focus:outline-none"
                  >
                    <option value="dish">家常菜/面点</option>
                    <option value="soup">靓汤/糖水/茶</option>
                  </select>
                </label>

                <label className="text-xs text-ink-secondary">
                  备菜(分)
                  <input
                    type="number"
                    inputMode="numeric"
                    autoComplete="off"
                    min={1}
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[6px] border border-ink/15 bg-silk px-2 text-[13.5px] text-ink focus:border-cinnabar focus:outline-none"
                  />
                </label>

                <label className="text-xs text-ink-secondary">
                  烹饪(分)
                  <input
                    type="number"
                    inputMode="numeric"
                    autoComplete="off"
                    min={1}
                    value={cookTime}
                    onChange={(e) => setCookTime(e.target.value)}
                    className="mt-1 h-9 w-full rounded-[6px] border border-ink/15 bg-silk px-2 text-[13.5px] text-ink focus:border-cinnabar focus:outline-none"
                  />
                </label>

                <label className="text-xs text-ink-secondary">
                  人份 / 难度
                  <div className="mt-1 flex gap-1">
                    <input
                      type="number"
                      inputMode="numeric"
                      autoComplete="off"
                      min={1}
                      value={servings}
                      onChange={(e) => setServings(e.target.value)}
                      className="h-8 w-14 rounded-[6px] border border-ink/15 bg-silk px-2 text-xs text-ink focus:border-cinnabar focus:outline-none"
                    />
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                      className="h-8 flex-1 rounded-[6px] border border-ink/15 bg-silk px-1.5 text-[11px] text-ink focus:border-cinnabar focus:outline-none"
                    >
                      <option value="新手快手">新手快手</option>
                      <option value="家常经典">家常经典</option>
                      <option value="慢炖好味">慢炖好味</option>
                    </select>
                  </div>
                </label>
              </div>

              {/* Ingredients */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-serif-cn text-sm font-bold text-ink">用料清单</span>
                  <button
                    type="button"
                    onClick={() => setIngredients((prev) => [...prev, { name: '', amount: '', unit: '克' }])}
                    className="inline-flex items-center gap-1 text-xs text-cinnabar hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    加一行
                  </button>
                </div>
                <div className="space-y-2">
                  {ingredients.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) =>
                          setIngredients((prev) => prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r)))
                        }
                        placeholder="食材名"
                        className="h-8 flex-1 rounded-[6px] border border-ink/14 bg-silk px-2.5 text-xs text-ink focus:border-cinnabar focus:outline-none"
                      />
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={row.amount}
                        onChange={(e) =>
                          setIngredients((prev) => prev.map((r, i) => (i === idx ? { ...r, amount: e.target.value } : r)))
                        }
                        placeholder="数量"
                        className="h-8 w-20 rounded-[6px] border border-ink/14 bg-silk px-2 text-xs text-ink focus:border-cinnabar focus:outline-none"
                      />
                      <input
                        type="text"
                        value={row.unit}
                        onChange={(e) =>
                          setIngredients((prev) => prev.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r)))
                        }
                        placeholder="单位"
                        className="h-8 w-16 rounded-[6px] border border-ink/14 bg-silk px-2 text-xs text-ink focus:border-cinnabar focus:outline-none"
                      />
                      {ingredients.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setIngredients((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-ink-muted hover:text-cinnabar cursor-pointer"
                          aria-label="删除食材行"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Steps */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-serif-cn text-sm font-bold text-ink">制作步骤</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSteps((prev) => [...prev, { title: `步骤 ${prev.length + 1}`, instruction: '', durationSec: '' }])
                    }
                    className="inline-flex items-center gap-1 text-xs text-cinnabar hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    加一步
                  </button>
                </div>
                <div className="space-y-2.5">
                  {steps.map((s, idx) => (
                    <div key={idx} className="border-t border-ink/10 pt-3 space-y-2 first:border-t-0 first:pt-0">
                      <div className="flex items-center gap-2">
                        <span className="seal-stamp h-5 w-5 shrink-0 font-num text-[10.5px]">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={s.title}
                          onChange={(e) =>
                            setSteps((prev) => prev.map((r, i) => (i === idx ? { ...r, title: e.target.value } : r)))
                          }
                          placeholder="步骤标题"
                          className="h-8 flex-1 rounded-[2px] border border-ink/14 bg-silk px-2 text-[13.5px] text-ink focus:border-cinnabar focus:outline-none"
                        />
                        <input
                          type="number"
                          inputMode="numeric"
                          autoComplete="off"
                          min={0}
                          value={s.durationSec}
                          onChange={(e) =>
                            setSteps((prev) => prev.map((r, i) => (i === idx ? { ...r, durationSec: e.target.value } : r)))
                          }
                          placeholder="倒计时(秒)"
                          className="h-7 w-24 rounded-[2px] border border-ink/14 bg-silk px-2 text-[11px] text-ink focus:border-cinnabar focus:outline-none"
                        />
                        {steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-ink-muted hover:text-cinnabar cursor-pointer"
                            aria-label="删除步骤"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={s.instruction}
                        onChange={(e) =>
                          setSteps((prev) => prev.map((r, i) => (i === idx ? { ...r, instruction: e.target.value } : r)))
                        }
                        placeholder="写清火候、水量与细节…"
                        className="w-full rounded-[2px] border border-ink/14 bg-silk p-2 text-[13.5px] text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <label className="block text-xs text-ink-secondary">
                自家秘诀 / 贴士（每行一条，可选）
                <textarea
                  rows={2}
                  value={tipsText}
                  onChange={(e) => setTipsText(e.target.value)}
                  placeholder="例如：最后放一勺黄冰糖提亮收汁"
                  className="mt-1 w-full rounded-[6px] border border-ink/14 bg-silk p-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none"
                />
              </label>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-ink/10 bg-silk px-4 pt-2.5 pb-safe sm:px-5 sm:py-3.5">
              <CraftButton variant="ink" size="sm" onClick={onClose}>
                取消
              </CraftButton>
              <CraftButton variant="seal" size="md" onClick={handleSubmit} disabled={uploading}>
                {editingRecipe ? '保存修改' : '收入私房菜谱'}
              </CraftButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
