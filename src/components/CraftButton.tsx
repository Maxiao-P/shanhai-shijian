import type { PointerEvent, ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export type CraftButtonVariant = 'seal' | 'ink' | 'celadon' | 'slip';
export type CraftButtonSize = 'sm' | 'md' | 'lg';

interface CraftButtonProps {
  variant?: CraftButtonVariant;
  size?: CraftButtonSize;
  magnetic?: boolean;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  'aria-label'?: string;
  title?: string;
}

const SIZE_CLASSES: Record<CraftButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[13px] sm:text-[13.5px] gap-1.5',
  md: 'h-10 sm:h-11 px-4 sm:px-5 text-[13.5px] sm:text-[14.5px] gap-2',
  lg: 'h-12 px-6 text-[15px] gap-2',
};

const VARIANT_CLASSES: Record<CraftButtonVariant, string> = {
  seal: 'btn-craft-seal btn-seal-frame btn-craft-wipe font-serif-cn font-semibold tracking-[0.08em]',
  ink: 'btn-craft-ink btn-craft-wipe font-medium tracking-[0.04em]',
  celadon: 'btn-craft-celadon btn-seal-frame btn-craft-wipe font-medium tracking-[0.04em]',
  slip: 'btn-craft-slip font-medium',
};

/**
 * Tactile East-Asian craft button inspired by woodblock slips, Kinto/Ippodo
 * architectural outlines, and restrained desktop magnetic hover feedback.
 */
export function CraftButton({
  variant = 'ink',
  size = 'md',
  magnetic = false,
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  'aria-label': ariaLabel,
  title,
}: CraftButtonProps) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.4 });

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!magnetic || disabled) return;
    if (
      typeof window === 'undefined' ||
      !window.matchMedia('(pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 4.5;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3.5;
    rawX.set(Math.max(-5, Math.min(5, dx)));
    rawY.set(Math.max(-4, Math.min(4, dy)));
  };

  const handlePointerLeave = () => {
    if (!magnetic) return;
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={magnetic ? { x: springX, y: springY } : undefined}
      aria-label={ariaLabel}
      title={title}
      className={`btn-craft ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-[inherit]">
        {children}
      </span>
    </motion.button>
  );
}
