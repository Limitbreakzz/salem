const MUTE_KEY = 'salem_sound_muted';
let ctx = null;
let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch {}

function playTone(freq, durationMs, type = 'sine', volume = 0.08, delayMs = 0) {
  if (muted || typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const start = ctx.currentTime + delayMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationMs / 1000 + 0.02);
}

export function isSoundMuted() { return muted; }
export function setSoundMuted(next) { muted = Boolean(next); try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {} }

export const sound = {
  click() { playTone(520, 40, 'triangle', 0.035); },
  accuse() { playTone(320, 120, 'sawtooth', 0.055); playTone(240, 160, 'sawtooth', 0.055, 100); },
  night() { playTone(260, 200, 'sine', 0.07); playTone(196, 260, 'sine', 0.06, 160); },
  victory() {
    playTone(523, 120, 'triangle', 0.08, 0);
    playTone(659, 120, 'triangle', 0.08, 100);
    playTone(784, 220, 'triangle', 0.09, 200);
  },
};
