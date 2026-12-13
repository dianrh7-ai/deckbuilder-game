// Tiny WebAudio synth: no audio files, created on first user gesture.
let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch (e) { ctx = null; }
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted || !ctx) return; // only after unlock() on a user gesture
  const ac = ctx;
  if (!ac) return;
  try {
    if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
  } catch (e) { /* silent environment: ignore */ }
}

export const sound = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
  card() { tone(520, 0.12, "triangle", 0.10, 780); },
  hit() { tone(180, 0.16, "square", 0.10, 90); },
  block() { tone(300, 0.14, "sine", 0.12, 420); },
  heal() { tone(660, 0.22, "sine", 0.10, 990); },
  buff() { tone(440, 0.18, "triangle", 0.11, 880); },
  hurt() { tone(140, 0.22, "sawtooth", 0.10, 80); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, "triangle", 0.12), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.12), i * 140)); },
  click() { tone(700, 0.06, "triangle", 0.06); },
};
