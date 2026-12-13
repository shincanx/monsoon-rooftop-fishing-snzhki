// audio.js — synthesized monsoon: rain hiss, bobber plips, line song, splashes.
// One job: sound with no audio files. Starts on first input (browser rules).

let ctx = null;
let rainGain = null;
export let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.03 * white) / 1.03; data[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1400;
    rainGain = ctx.createGain(); rainGain.gain.value = 0.05;
    src.connect(filter).connect(rainGain).connect(ctx.destination); src.start();
  } catch { ctx = null; }
}

export function setRain(amount) { if (rainGain && ctx) rainGain.gain.setTargetAtTime(muted ? 0 : 0.015 + amount * 0.07, ctx.currentTime, 0.4); }
export function toggleMute() { muted = !muted; if (!muted) ensureAudio(); setRain(0.5); return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + dur);
}

export function plip() { tone(620, 0.14, 'sine', 0.12, 240); }          // bobber lands / nibble
export function biteAlarm() { tone(1180, 0.16, 'triangle', 0.16, 1560); } // the real bite
export function hookSet() { tone(320, 0.12, 'square', 0.07, 640); }
export function lineSing(tension) { tone(500 + tension * 9, 0.22, 'sawtooth', 0.028); } // surge warning
export function splash(big) { tone(big ? 180 : 300, 0.35, 'sine', 0.18, 70); }
export function coin() { tone(1320, 0.1, 'triangle', 0.1); setTimeout(() => tone(1760, 0.16, 'triangle', 0.1), 70); }
export function snap() { tone(900, 0.2, 'square', 0.1, 90); }
