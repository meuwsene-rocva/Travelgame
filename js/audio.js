/* =========================================================
   Web Audio Synthesizer — Zero-dependency Game Sound Effects
   ========================================================= */

window.GameAudio = (function () {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', gainVal = 0.12, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (!muted) this.click();
      return muted;
    },
    click() {
      tone(520, 0.07, 'triangle', 0.1, 0, 660);
    },
    coin() {
      tone(880, 0.09, 'sine', 0.1, 0);
      tone(1320, 0.14, 'sine', 0.1, 0.07);
    },
    travel() {
      tone(280, 0.25, 'triangle', 0.09, 0, 560);
      tone(420, 0.22, 'sine', 0.07, 0.12, 740);
    },
    flip() {
      tone(340, 0.11, 'sine', 0.1, 0, 680);
      tone(680, 0.12, 'triangle', 0.09, 0.08, 920);
    },
    tick(pitch = 600) {
      tone(pitch, 0.045, 'square', 0.055, 0);
    },
    good() {
      tone(523.25, 0.12, 'triangle', 0.11, 0);
      tone(659.25, 0.12, 'triangle', 0.11, 0.09);
      tone(783.99, 0.22, 'triangle', 0.12, 0.18);
    },
    bad() {
      tone(240, 0.18, 'sawtooth', 0.08, 0, 170);
      tone(175, 0.28, 'sawtooth', 0.08, 0.15, 120);
    },
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.12, i * 0.1));
    },
    fail() {
      const notes = [330, 311, 293, 246];
      notes.forEach((n, i) => tone(n, 0.25, 'sawtooth', 0.075, i * 0.16));
    },
    stamp() {
      tone(150, 0.2, 'sine', 0.22, 0, 55);
      tone(95, 0.22, 'triangle', 0.12, 0.02, 45);
    },
    whoosh(duration = 1.2) {
      tone(180, duration, 'sawtooth', 0.025, 0, 720);
      tone(240, duration * 0.8, 'sine', 0.05, 0.05, 960);
    },
    badge() {
      const notes = [783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((n, i) => tone(n, 0.16, 'sine', 0.09, i * 0.07));
    }
  };
})();
