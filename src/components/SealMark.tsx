interface SealMarkProps {
  text: string;
  variant?: 'solid' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SealMarkProps['size']>, string> = {
  xs: 'w-4 h-4 text-[9px] leading-none',
  sm: 'w-5 h-5 text-[10px] leading-none',
  md: 'w-6 h-6 text-[11px] leading-none',
  lg: 'w-8 h-8 text-sm leading-none',
};

export function SealMark({ text, variant = 'solid', size = 'sm', className = '' }: SealMarkProps) {
  const base = variant === 'solid' ? 'seal-stamp' : 'seal-stamp-outline';
  return (
    <span className={`${base} ${SIZE_CLASSES[size]} shrink-0 select-none ${className}`} aria-hidden="true">
      {text}
    </span>
  );
}
