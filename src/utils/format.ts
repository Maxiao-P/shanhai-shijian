export function scaledAmount(amount: number, scale = 1) {
  return Math.round((amount * scale + Number.EPSILON) * 1000) / 1000;
}

export function formatAmount(amount: number | null, scale = 1): string {
  return amount === null ? "" : String(scaledAmount(amount, scale));
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} 秒`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (secs === 0) return `${mins} 分钟`;
  return `${mins} 分 ${secs} 秒`;
}

export function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
