// 仮の効果音（WebAudioで合成）。あとでAI生成の音に差し替える
const Sound = (() => {
  let ctx = null;
  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.15, slideTo = null, delay = 0) {
    const c = ac(), t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function knock() { // 「コトッ」
    const c = ac(), t = c.currentTime;
    const buf = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 1400; g.gain.value = 0.5;
    src.connect(f).connect(g).connect(c.destination); src.start(t);
    tone(220, 0.12, 'sine', 0.18, 160);
  }
  return {
    unlock: ac,
    pick: () => tone(660, 0.08, 'sine', 0.08, 880),
    place: () => { knock(); tone(1320, 0.25, 'sine', 0.04, null, 0.05); },
    wrong: () => tone(300, 0.18, 'triangle', 0.08, 220),
    drop: () => tone(260, 0.08, 'sine', 0.06, 200),
    meow: () => { tone(700, 0.12, 'sine', 0.07, 1000); tone(1000, 0.25, 'sine', 0.06, 600, 0.11); },
    done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.6, 'sine', 0.08, null, i * 0.14)),
  };
})();
