import { motion } from 'motion/react';

interface InkCheckmarkProps {
  className?: string;
  strokeWidth?: number;
}

/**
 * Hand-drawn single-stroke SVG checkmark with crisp GPU pathLength draw-in.
 */
export function InkCheckmark({ className = 'h-3 w-3', strokeWidth = 2.3 }: InkCheckmarkProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M3 8.4L6.4 11.8L13 4.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      />
    </svg>
  );
}
