/**
 * Lightweight static Song-dynasty warm Xuan paper wash behind the opening hero.
 * Zero requestAnimationFrame loop, zero GPU/battery overhead across light & dark modes.
 */
export function InkCanvas() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="absolute -left-[8%] -top-[18%] h-[78%] w-[52%] rounded-full opacity-75 dark:opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(88, 120, 116, 0.085) 0%, rgba(88, 120, 116, 0.025) 48%, transparent 74%)',
        }}
      />
      <div
        className="absolute -right-[6%] top-[6%] h-[82%] w-[46%] rounded-full opacity-70 dark:opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(166, 118, 47, 0.075) 0%, rgba(166, 118, 47, 0.02) 50%, transparent 76%)',
        }}
      />
      <div
        className="absolute bottom-[-22%] left-[30%] h-[58%] w-[44%] rounded-full opacity-60 dark:opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(179, 58, 43, 0.045) 0%, transparent 72%)',
        }}
      />

      {/* Quiet Song-edition corner brackets framing widescreen/4K margins */}
      <svg
        viewBox="0 0 88 88"
        fill="none"
        className="absolute left-6 top-6 hidden h-20 w-20 text-ink opacity-[0.14] dark:text-[#EDE6DA] dark:opacity-[0.12] xl:block"
        aria-hidden="true"
      >
        <path d="M2 58V2H58" stroke="currentColor" strokeWidth="1" />
        <path d="M10 38V10H38" stroke="currentColor" strokeWidth="0.7" />
        <circle cx="10" cy="10" r="1.5" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 88 88"
        fill="none"
        className="absolute right-6 top-6 hidden h-20 w-20 text-ink opacity-[0.14] dark:text-[#EDE6DA] dark:opacity-[0.12] xl:block"
        aria-hidden="true"
      >
        <path d="M86 58V2H30" stroke="currentColor" strokeWidth="1" />
        <path d="M78 38V10H50" stroke="currentColor" strokeWidth="0.7" />
        <circle cx="78" cy="10" r="1.5" fill="currentColor" />
      </svg>
    </div>
  );
}
