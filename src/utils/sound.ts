let audioCtx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Synthesizes a gentle Chinese bronze chime (古磬) using Web Audio API.
 */
export function playBronzeChime(): void {
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const freqs = [528, 1056, 1584];
    const gains = [0.16, 0.06, 0.025];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gains[idx], now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4 - idx * 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    });
  } catch {
    // ignore audio errors
  }
}

/**
 * Synthesizes subtle wooden bamboo tally clacks (竹签轻叩) for the inspiration shaker.
 */
export function playBambooShake(): void {
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const offsets = [0, 0.075, 0.145, 0.225, 0.31];
    offsets.forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 680 + (i % 3) * 140;
      osc.frequency.setValueAtTime(baseFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + offset + 0.04);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.065, now + offset + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.065);
    });
  } catch {
    // ignore audio errors
  }
}
