// Synthesised WebAudio sounds — no audio files, nothing over the network.
// Everything is a short oscillator or noise burst; the game stays silent
// until the first user gesture creates the context.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext ?? window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, gain, low) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low ?? 900;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(g).connect(c.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(320, 0.14, 'square', 0.05, 640);
    },
    pickup() {
      tone(880, 0.07, 'sine', 0.06);
      setTimeout(() => tone(1318, 0.09, 'sine', 0.05), 60);
    },
    feather() {
      tone(660, 0.08, 'triangle', 0.06, 990);
      setTimeout(() => tone(990, 0.1, 'triangle', 0.06, 1320), 70);
    },
    hit() {
      noise(0.22, 0.16, 500);
      tone(140, 0.2, 'sawtooth', 0.08, 70);
    },
    caught() {
      tone(392, 0.16, 'sawtooth', 0.07, 370);
      setTimeout(() => tone(311, 0.16, 'sawtooth', 0.07, 294), 150);
      setTimeout(() => tone(233, 0.34, 'sawtooth', 0.08, 110), 300);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.07), i * 110));
    },
    gobble() {
      tone(220, 0.09, 'square', 0.05, 160);
      setTimeout(() => tone(200, 0.09, 'square', 0.05, 150), 90);
    },
  };
}
