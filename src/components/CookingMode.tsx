import { ModalFocus } from './ModalFocus';
import { stepText, portionText } from '../utils/portions';
import { getDisplay } from './Reading';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatAmount, formatClock, formatDuration } from '../utils/format';
import { playBronzeChime } from '../utils/sound';
import type { Recipe } from '../types/recipe';

interface CookingModeProps {
  onDone: (id: string) => void;
  recipe: Recipe | null;
  servings: number;
  onClose: () => void;
}

interface ActiveTimerState {
  stepIdx: number;
  stepTitle: string;
  remaining: number;
  total: number;
  running: boolean;
  finished: boolean;
  endAt: number | null;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export function CookingMode({ recipe, servings, onClose, onDone }: CookingModeProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const restoreKey = recipe ? 'wy-step-' + recipe.id : '';
  const restored = useRef('');
  const [activeTimer, setActiveTimer] = useState<ActiveTimerState | null>(null);
  const [muted, setMuted] = useState(false);
  const [peekOpen, setPeekOpen] = useState(false);
  const [wakeSupported, setWakeSupported] = useState(false);
  const [keepAwake, setKeepAwake] = useState(true);
  useEffect(() => {
    if (recipe) setKeepAwake(getDisplay().awake);
  }, [recipe?.id]);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const step = recipe ? recipe.steps[stepIdx] : null;
  const totalSteps = recipe?.steps.length ?? 0;
  const scale = recipe ? servings / recipe.servings : 1;

  // Unconditionally reset state when closing or switching recipe
  useEffect(() => {
    restored.current = '';
    const saved = Number(localStorage.getItem(restoreKey));
    setStepIdx(saved > 0 && saved < totalSteps ? saved : 0);
    setActiveTimer(null);
    setPeekOpen(false);
  }, [recipe?.id]);

  useEffect(() => {
    if (!recipe) return;
    if (restored.current !== restoreKey) {
      restored.current = restoreKey;
      return;
    }
    if (stepIdx > 0) localStorage.setItem(restoreKey, String(stepIdx));
    else localStorage.removeItem(restoreKey);
  }, [recipe, stepIdx]);
  // Wake Lock API to keep kitchen screen lit while cooking
  useEffect(() => {
    const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
    setWakeSupported(supported);
    if (!recipe || !supported || !keepAwake) return;

    let cancelled = false;
    const acquire = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        const sentinel = await nav.wakeLock?.request('screen');
        if (cancelled) {
          await sentinel?.release();
        } else if (sentinel) {
          wakeLockRef.current = sentinel;
        }
      } catch {
        // Ignore if browser blocks wake lock (low battery, etc.)
      }
    };

    acquire();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') acquire();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
  }, [recipe, keepAwake]);

  // Persistent wall-clock timer tick independent of current stepIdx (guarded on active recipe)
  useEffect(() => {
    if (!recipe || !activeTimer || !activeTimer.running || activeTimer.endAt === null) return;
    const targetEnd = activeTimer.endAt;
    const sync = () => {
      const nextRemaining = Math.max(0, Math.ceil((targetEnd - Date.now()) / 1000));
      setActiveTimer((prev) => {
        if (!prev || !prev.running || prev.endAt !== targetEnd) return prev;
        if (nextRemaining <= 0) {
          return { ...prev, remaining: 0, running: false, finished: true, endAt: null };
        }
        return prev.remaining === nextRemaining ? prev : { ...prev, remaining: nextRemaining };
      });
    };
    sync();
    const id = window.setInterval(sync, 250);
    return () => window.clearInterval(id);
  }, [recipe, activeTimer?.running, activeTimer?.stepIdx, activeTimer?.endAt]);

  // Play bronze chime cleanly outside state updater
  const chimePlayedRef = useRef<number | null>(null);
  useEffect(() => {
    if (!recipe || !activeTimer?.finished) {
      chimePlayedRef.current = null;
      return;
    }
    if (chimePlayedRef.current !== activeTimer.stepIdx) {
      chimePlayedRef.current = activeTimer.stepIdx;
      if (!mutedRef.current) playBronzeChime();
    }
  }, [recipe, activeTimer?.finished, activeTimer?.stepIdx]);

  useEffect(() => {
    if (!recipe) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (peekOpen) setPeekOpen(false);
        else onClose();
      }
      if (!peekOpen && e.key === 'ArrowRight') setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
      if (!peekOpen && e.key === 'ArrowLeft') setStepIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [recipe, totalSteps, onClose, peekOpen]);

  const progressPct = totalSteps > 0 ? ((stepIdx + 1) / totalSteps) * 100 : 0;
  const durationTotal = step?.durationSeconds ?? 0;
  const isTimerOnCurrentStep = activeTimer !== null && activeTimer.stepIdx === stepIdx;
  const displayedRemaining = isTimerOnCurrentStep ? activeTimer.remaining : durationTotal;
  const displayedFinished = isTimerOnCurrentStep ? activeTimer.finished : false;
  const displayedRunning = isTimerOnCurrentStep ? activeTimer.running : false;
  const ringProgress = durationTotal > 0 ? Math.max(0, Math.min(1, displayedRemaining / durationTotal)) : 1;
  const circumference = 2 * Math.PI * 52;

  const showFloatingCapsule = activeTimer !== null && activeTimer.stepIdx !== stepIdx;

  const handleToggleCurrentTimer = () => {
    if (!step || durationTotal <= 0) return;
    if (isTimerOnCurrentStep) {
      setActiveTimer((prev) => {
        if (!prev) return null;
        if (prev.remaining === 0) {
          return {
            ...prev,
            remaining: prev.total,
            running: true,
            finished: false,
            endAt: Date.now() + prev.total * 1000,
          };
        }
        if (prev.running) {
          return { ...prev, running: false, endAt: null };
        }
        return { ...prev, running: true, endAt: Date.now() + prev.remaining * 1000 };
      });
    } else {
      setActiveTimer({
        stepIdx,
        stepTitle: step.title,
        remaining: durationTotal,
        total: durationTotal,
        running: true,
        finished: false,
        endAt: Date.now() + durationTotal * 1000,
      });
    }
  };

  const handleResetCurrentTimer = () => {
    if (!step || durationTotal <= 0) return;
    setActiveTimer({
      stepIdx,
      stepTitle: step.title,
      remaining: durationTotal,
      total: durationTotal,
      running: false,
      finished: false,
      endAt: null,
    });
  };

  return (
    <AnimatePresence>
      {recipe && step && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] flex flex-col bg-lacquer text-[#F6F1E7]"
          role="dialog"
          aria-modal="true"
          aria-label={`专注下厨模式：${recipe.name}`}
        >
          <ModalFocus />
          {/* Ink Progress Line */}
          <div className="h-1 w-full bg-white/10">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-cinnabar"
            />
          </div>

          {/* Header */}
          <div className="cook-header flex items-center justify-between gap-2 border-b border-lacquer-border px-4 py-3.5 sm:px-8">
            <div className="min-w-0">
              <h2 className="truncate font-serif-cn text-base font-bold tracking-[0.08em] text-[#F6F1E7] sm:text-xl">
                {recipe.name}
              </h2>
              <div className="cook-progress mt-0.5 text-[13px] text-[#F6F1E7]/65 tabular-nums">
                {servings} 人份 · 第 {stepIdx + 1} / {totalSteps} 步
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setPeekOpen((o) => !o)}
                className={`inline-flex h-9 items-center gap-1 rounded-[4px] border px-2.5 text-xs transition-colors cursor-pointer sm:px-3 ${
                  peekOpen
                    ? 'border-celadon bg-celadon/25 text-[#F6F1E7]'
                    : 'border-lacquer-border text-[#F6F1E7]/85 hover:border-[#F6F1E7]/40 hover:text-[#F6F1E7]'
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>配料</span>
                <span className="hidden sm:inline">克数</span>
              </button>

              {wakeSupported && (
                <button
                  type="button"
                  onClick={() => setKeepAwake((k) => !k)}
                  aria-label={keepAwake ? '关闭屏幕常亮' : '开启屏幕常亮'}
                  title={keepAwake ? '屏幕常亮已开' : '屏幕常亮已关'}
                  className={`flex h-9 w-9 items-center justify-center rounded-[4px] border transition-colors cursor-pointer ${
                    keepAwake
                      ? 'border-amber-broth/55 bg-amber-broth/20 text-[#F2D196]'
                      : 'border-lacquer-border text-[#F6F1E7]/60 hover:text-[#F6F1E7]'
                  }`}
                >
                  <Sun className="h-4 w-4" strokeWidth={1.6} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? '开启计时提示音' : '静音计时提示音'}
                className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-lacquer-border text-[#F6F1E7]/80 hover:border-[#F6F1E7]/40 hover:text-[#F6F1E7] transition-colors cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" strokeWidth={1.6} />
                ) : (
                  <Volume2 className="h-4 w-4" strokeWidth={1.6} />
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 items-center gap-1 rounded-[4px] border border-lacquer-border px-3 text-xs text-[#F6F1E7]/90 hover:border-[#F6F1E7]/40 hover:text-[#F6F1E7] transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                退出
              </button>
            </div>
          </div>

          {/* Focused Center Stage */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            <div
              data-lenis-prevent
              onTouchStart={(e) => {
                if (peekOpen || e.touches.length !== 1) return;
                swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
              }}
              onTouchEnd={(e) => {
                const start = swipeStartRef.current;
                swipeStartRef.current = null;
                if (!start || peekOpen || e.changedTouches.length !== 1) return;
                const dx = e.changedTouches[0].clientX - start.x;
                const dy = e.changedTouches[0].clientY - start.y;
                if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                  if (dx < 0) setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
                  else setStepIdx((i) => Math.max(0, i - 1));
                }
              }}
              className="sheet-scroll flex min-h-0 flex-1 flex-col items-center overflow-y-auto overscroll-contain px-5 py-8 sm:px-10"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={stepIdx}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="cook-step my-auto flex w-full max-w-2xl flex-col items-center text-center"
                >
                  <div className="seal-stamp h-11 w-11 text-lg font-num">{stepIdx + 1}</div>

                  <h3 className="mt-5 font-serif-cn text-2xl font-bold tracking-[0.06em] text-[#F6F1E7] sm:text-4xl">
                    {step.title}
                  </h3>

                  <p className="mt-5 max-w-[34ch] text-lg leading-[1.85] text-[#F6F1E7]/90 sm:text-[22px]">
                    {stepText(recipe, stepIdx, servings)}
                  </p>

                  {step.tip && (
                    <p className="mt-5 border-l-2 border-celadon bg-celadon/12 px-4 py-2.5 text-left text-sm leading-relaxed text-[#B6D1CD]">
                      火候诀窍：{portionText(recipe, step.tip, servings)}
                    </p>
                  )}

                  {/* Interactive Circular Timer with Bronze Chime Ripple */}
                  {durationTotal > 0 && (
                    <div className="cook-clock mt-8 flex flex-col items-center gap-4">
                      <div className="relative flex h-32 w-32 items-center justify-center">
                        {displayedFinished && (
                          <>
                            <span className="bronze-ripple-ring" aria-hidden="true" />
                            <span
                              className="bronze-ripple-ring bronze-ripple-ring-delay"
                              aria-hidden="true"
                            />
                          </>
                        )}
                        <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                          <circle
                            cx="60"
                            cy="60"
                            r="52"
                            fill="none"
                            stroke="rgba(246,241,231,0.12)"
                            strokeWidth="4"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="52"
                            fill="none"
                            stroke={displayedFinished ? '#B33A2B' : '#7AA39D'}
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={circumference * (1 - ringProgress)}
                            className="transition-[stroke-dashoffset] duration-700 ease-linear"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-num text-3xl font-bold tracking-wider text-[#F6F1E7] tabular-nums">
                            {formatClock(displayedRemaining)}
                          </span>
                          <span className="mt-0.5 text-[11px] text-[#F6F1E7]/60">
                            {displayedFinished ? '铜磬报时 · 时间到' : `共 ${formatDuration(durationTotal)}`}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleToggleCurrentTimer}
                          className={`inline-flex h-10 items-center gap-1.5 rounded-[4px] px-5 text-xs font-medium transition-colors cursor-pointer ${
                            displayedFinished
                              ? 'bg-cinnabar text-[#F6F1E7] hover:bg-cinnabar-deep'
                              : 'bg-celadon text-[#F6F1E7] hover:bg-[#486B66]'
                          }`}
                        >
                          {displayedRunning ? (
                            <>
                              <Pause className="h-3.5 w-3.5" strokeWidth={1.8} />
                              暂停计时
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" strokeWidth={1.8} fill="currentColor" />
                              {displayedRemaining === 0
                                ? '重新开始'
                                : isTimerOnCurrentStep
                                  ? '继续计时'
                                  : '启动计时'}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleResetCurrentTimer}
                          aria-label="重置倒计时"
                          className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-lacquer-border text-[#F6F1E7]/80 hover:border-[#F6F1E7]/40 hover:text-[#F6F1E7] transition-colors cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Slide-over Inline Ingredient Peek Drawer */}
            <AnimatePresence>
              {peekOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setPeekOpen(false)}
                    className="absolute inset-0 z-10 bg-black/45 sm:hidden"
                  />
                  <motion.aside role="dialog" aria-modal="true" aria-label="配料速查"
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-y-0 right-0 z-20 flex w-[82vw] max-w-xs flex-col border-l border-lacquer-border bg-[#211F1C]"
                  >
                    <ModalFocus />
                    <div className="flex items-center justify-between border-b border-lacquer-border px-4 py-3">
                      <span className="font-serif-cn text-sm font-semibold text-[#F6F1E7]">
                        配料克数 · {servings} 人份
                      </span>
                      <button
                        type="button"
                        onClick={() => setPeekOpen(false)}
                        aria-label="关闭配料速查"
                        className="text-[#F6F1E7]/70 hover:text-[#F6F1E7] cursor-pointer"
                      >
                        <X className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                    <div
                      data-lenis-prevent
                      className="sheet-scroll min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4"
                    >
                      {recipe.ingredients.map((group) => (
                        <div key={group.group}>
                          <div className="mb-1.5 text-[10.5px] tracking-[0.14em] text-[#F6F1E7]/55">
                            {group.group}
                          </div>
                          <ul className="divide-y divide-white/8 border-t border-white/8 text-xs">
                            {group.items.map((item, idx) => (
                              <li key={idx} className="flex items-baseline justify-between gap-2 py-2">
                                <span className="text-[#F6F1E7]/90">
                                  {item.name}
                                  {item.note && (
                                    <span className="ml-1 text-[10px] text-[#F6F1E7]/50">({portionText(recipe, item.note, servings)})</span>
                                  )}
                                </span>
                                <span className="shrink-0 font-num text-[#F6F1E7]/80 tabular-nums">
                                  {formatAmount(item.amount, scale)} {item.unit}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </motion.aside>
                </>
              )}
            </AnimatePresence>

            {/* Persistent Floating Timer Capsule when user navigates to another step */}
            <AnimatePresence>
              {showFloatingCapsule && activeTimer && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className={`absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-[4px] border px-3.5 py-2 text-xs shadow-lg ${
                    activeTimer.finished
                      ? 'border-cinnabar bg-cinnabar text-[#F6F1E7]'
                      : 'border-celadon/60 bg-[#23211E] text-[#F6F1E7]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setStepIdx(activeTimer.stepIdx)}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <span className="text-[11px] opacity-80">第 {activeTimer.stepIdx + 1} 步</span>
                    <span className="font-num text-sm font-bold tabular-nums">
                      {activeTimer.finished ? '时间到!' : formatClock(activeTimer.remaining)}
                    </span>
                  </button>
                  {!activeTimer.finished && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTimer((prev) => {
                          if (!prev) return null;
                          if (prev.running) return { ...prev, running: false, endAt: null };
                          return { ...prev, running: true, endAt: Date.now() + prev.remaining * 1000 };
                        })
                      }
                      aria-label={activeTimer.running ? '暂停后台计时' : '继续后台计时'}
                      className="flex h-6 w-6 items-center justify-center rounded-[2px] bg-white/12 hover:bg-white/20 cursor-pointer"
                    >
                      {activeTimer.running ? (
                        <Pause className="h-3 w-3" />
                      ) : (
                        <Play className="h-3 w-3" fill="currentColor" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTimer(null)}
                    aria-label="关闭计时胶囊"
                    className="opacity-70 hover:opacity-100 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Step Navigation */}
          <div className="cook-footer flex shrink-0 items-center justify-between border-t border-lacquer-border px-4 pt-3.5 pb-safe sm:px-8 sm:py-4">
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              disabled={stepIdx === 0}
              className="inline-flex h-11 items-center gap-1.5 rounded-[4px] border border-lacquer-border px-5 text-sm font-medium text-[#F6F1E7] hover:border-[#F6F1E7]/40 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.7} />
              上一步
            </button>

            <div className="flex items-center gap-1.5 sm:hidden">
              {totalSteps <= 9 ? (
                recipe.steps.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`跳至第 ${i + 1} 步`}
                    onClick={() => setStepIdx(i)}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ease-out cursor-pointer ${
                      i === stepIdx ? 'w-5 bg-cinnabar' : 'w-1.5 bg-[#F6F1E7]/30'
                    }`}
                  />
                ))
              ) : (
                <span className="font-num text-xs text-[#F6F1E7]/70 tabular-nums">
                  {stepIdx + 1} / {totalSteps}
                </span>
              )}
            </div>

            <div className="hidden items-center gap-1.5 sm:flex">
              {recipe.steps.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`跳至第 ${i + 1} 步`}
                  onClick={() => setStepIdx(i)}
                  className={`h-2 rounded-full transition-[width,background-color] duration-200 ease-out cursor-pointer ${
                    i === stepIdx ? 'w-7 bg-cinnabar' : 'w-2 bg-[#F6F1E7]/30 hover:bg-[#F6F1E7]/50'
                  }`}
                />
              ))}
            </div>

            {stepIdx < totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(totalSteps - 1, i + 1))}
                className="inline-flex h-11 items-center gap-1.5 rounded-[4px] bg-cinnabar px-6 text-sm font-medium text-[#F6F1E7] hover:bg-cinnabar-deep transition-colors cursor-pointer"
              >
                下一步
                <ChevronRight className="h-4 w-4" strokeWidth={1.7} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onDone(recipe.id);
                  localStorage.removeItem('wy-step-' + recipe.id);
                  onClose();
                }}
                className="inline-flex h-11 items-center gap-1.5 rounded-[4px] bg-celadon px-6 text-sm font-medium text-[#F6F1E7] hover:bg-[#486B66] transition-colors cursor-pointer"
              >
                完成出锅
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
