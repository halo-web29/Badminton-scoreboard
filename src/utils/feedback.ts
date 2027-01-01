import { useEffect } from 'react';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function playTone(kind: 'point' | 'gamepoint' | 'win' | 'undo' | 'flip', enabled: boolean) {
  if (!enabled) return;

  // Subtle haptic vibration where supported (Android Chrome/PWA)
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      if (kind === 'point') navigator.vibrate(12);
      else if (kind === 'gamepoint') navigator.vibrate([16, 40, 22]);
      else if (kind === 'win') navigator.vibrate([25, 50, 25, 50, 45]);
      else if (kind === 'undo' || kind === 'flip') navigator.vibrate(8);
    }
  } catch {}

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const beep = (freq: number, startOffset: number, dur: number, vol = 0.08, type: OscillatorType = 'sine') => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(vol, now + startOffset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.02);
    } catch {}
  };

  if (kind === 'point') {
    // Soft crisp tactile pop
    beep(587.33, 0, 0.075, 0.07, 'triangle');
  } else if (kind === 'gamepoint') {
    // Clean ascending double chime
    beep(587.33, 0, 0.09, 0.075, 'sine');
    beep(880, 0.085, 0.14, 0.085, 'sine');
  } else if (kind === 'win') {
    // Warm minimal victory triad
    beep(523.25, 0, 0.14, 0.08, 'sine');
    beep(659.25, 0.1, 0.16, 0.08, 'sine');
    beep(783.99, 0.2, 0.26, 0.09, 'sine');
  } else if (kind === 'undo') {
    beep(392, 0, 0.065, 0.055, 'sine');
  } else if (kind === 'flip') {
    beep(440, 0, 0.06, 0.05, 'sine');
    beep(523.25, 0.055, 0.07, 0.05, 'sine');
  }
}

/**
 * Keeps the device screen awake while a live match is active.
 * Automatically re-acquires the wake lock when returning to the tab/app.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;

    let wakeLock: WakeLockSentinel | null = null;
    let cancelled = false;

    const acquire = async () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      try {
        wakeLock = await navigator.wakeLock.request('screen');
      } catch {
        // Silently ignore if battery saver or browser denies wake lock
      }
    };

    acquire();

    const onVisChange = () => {
      if (document.visibilityState === 'visible') {
        acquire();
      }
    };

    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisChange);
      if (wakeLock) {
        wakeLock.release().catch(() => {});
      }
    };
  }, [active]);
}
