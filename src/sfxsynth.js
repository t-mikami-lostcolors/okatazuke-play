// プログラムで作る効果音（2026-12-03〜）
// 方針：リアルさより、わかりやすさ・気持ちよさ・ポップさ・温かみ。
// 1つの音 ＝「物音（ふわっ・カサッ・コトッ など、ノイズで作る）」＋「短いメロディ（楽器の音で1〜3音）」
// 楽器は A：マリンバ（木のやわらかい音）／ B：カリンバ（オルゴールっぽい音）／ C：ポップ（泡がはじけるような丸い音）の3種類から選べる
const SfxSynth = (() => {
  // ---- 部品 ----
  const st = (base, semi) => base * Math.pow(2, semi / 12); // 半音ずらす

  function env(c, g, t, a, d, peak) { // 立ち上がり a 秒・減衰 d 秒
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function osc(c, out, type, f, t, a, d, peak, slide) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + a + d);
    env(c, g, t, a, d, peak); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + 0.05);
  }
  // 楽器
  const INST = {
    A(c, out, f, t, v) { // マリンバ：基音＋4倍音がすぐ消える
      osc(c, out, 'sine', f, t, 0.004, 0.32, 0.5 * v);
      osc(c, out, 'sine', f * 4, t, 0.002, 0.05, 0.16 * v);
      osc(c, out, 'sine', f * 2, t, 0.003, 0.12, 0.08 * v);
    },
    B(c, out, f, t, v) { // カリンバ：少し長く響く、きらっとした倍音
      osc(c, out, 'sine', f, t, 0.003, 0.55, 0.42 * v);
      osc(c, out, 'triangle', f * 2.01, t, 0.002, 0.12, 0.1 * v);
      osc(c, out, 'sine', f * 5.4, t, 0.001, 0.04, 0.07 * v);
    },
    C(c, out, f, t, v) { // ポップ：音程が上がる丸い「ポッ」
      osc(c, out, 'sine', f * 0.7, t, 0.004, 0.16, 0.5 * v, 1.55);
      osc(c, out, 'triangle', f * 1.4, t, 0.002, 0.06, 0.08 * v, 1.3);
    },
  };
  let NOISE = null;
  function noiseBuf(c) {
    if (NOISE && NOISE.sampleRate === c.sampleRate) return NOISE;
    const b = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return (NOISE = b);
  }
  function noise(c, out, t, { type = 'bandpass', f = 1000, q = 1, a = 0.01, d = 0.15, v = 0.3, sweep = null }) {
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf(c); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (sweep) fl.frequency.exponentialRampToValueAtTime(f * sweep, t + a + d);
    env(c, g, t, a, d, v); s.connect(fl).connect(g).connect(out); s.start(t); s.stop(t + a + d + 0.05);
  }
  // 物音（素材の感じ）
  const BODY = {
    fluff: (c, o, t, v) => noise(c, o, t, { type: 'lowpass', f: 900, a: 0.03, d: 0.16, v: 0.35 * v, sweep: 0.5 }), // 布がふわっ
    whoosh: (c, o, t, v) => noise(c, o, t, { type: 'bandpass', f: 600, q: 0.8, a: 0.05, d: 0.12, v: 0.25 * v, sweep: 2.2 }), // 持ち上げるシュッ
    paper: (c, o, t, v) => noise(c, o, t, { type: 'highpass', f: 2500, a: 0.004, d: 0.07, v: 0.22 * v }), // 紙がカサッ
    crumple: (c, o, t, v) => { for (let i = 0; i < 4; i++) noise(c, o, t + i * 0.025, { type: 'bandpass', f: 2200 + i * 500, q: 2, a: 0.002, d: 0.03, v: 0.2 * v }); },
    wood: (c, o, t, v) => { noise(c, o, t, { type: 'bandpass', f: 1400, q: 4, a: 0.001, d: 0.05, v: 0.45 * v }); osc(c, o, 'sine', 230, t, 0.002, 0.07, 0.3 * v, 0.8); }, // コトッ
    thud: (c, o, t, v) => { osc(c, o, 'sine', 140, t, 0.003, 0.12, 0.5 * v, 0.6); noise(c, o, t, { type: 'lowpass', f: 500, a: 0.003, d: 0.08, v: 0.3 * v }); }, // ポスッ
    plush: (c, o, t, v) => { osc(c, o, 'sine', 180, t, 0.01, 0.16, 0.4 * v, 0.7); noise(c, o, t, { type: 'lowpass', f: 700, a: 0.02, d: 0.12, v: 0.25 * v }); }, // ポフッ
    plastic: (c, o, t, v) => { noise(c, o, t, { type: 'bandpass', f: 3000, q: 6, a: 0.001, d: 0.03, v: 0.4 * v }); osc(c, o, 'square', 900, t, 0.001, 0.025, 0.06 * v); }, // パチッ
    glass: (c, o, t, v) => { [2600, 3900, 5200].forEach((f, i) => osc(c, o, 'sine', f, t, 0.001, 0.25 - i * 0.05, 0.12 * v)); },
    ceramic: (c, o, t, v) => { osc(c, o, 'sine', 620, t, 0.001, 0.1, 0.3 * v); osc(c, o, 'sine', 1490, t, 0.001, 0.06, 0.12 * v); },
    metal: (c, o, t, v) => { osc(c, o, 'triangle', 3200, t, 0.001, 0.08, 0.12 * v); osc(c, o, 'sine', 4700, t, 0.001, 0.05, 0.08 * v); },
    bell: (c, o, t, v) => { for (let i = 0; i < 5; i++) [4200, 6100].forEach((f) => osc(c, o, 'sine', f * (1 + i * 0.01), t + i * 0.045, 0.001, 0.08, 0.06 * v)); },
    slide: (c, o, t, v) => noise(c, o, t, { type: 'bandpass', f: 900, q: 1.2, a: 0.06, d: 0.1, v: 0.25 * v, sweep: 1.4 }), // 引き出しがスーッ
    rattle: (c, o, t, v) => { for (let i = 0; i < 5; i++) noise(c, o, t + i * 0.03, { type: 'bandpass', f: 1800 + (i % 2) * 700, q: 5, a: 0.001, d: 0.025, v: 0.25 * v }); },
    clatter: (c, o, t, v) => { for (let i = 0; i < 4; i++) { noise(c, o, t + i * 0.045, { type: 'bandpass', f: 1200 + i * 400, q: 5, a: 0.001, d: 0.04, v: 0.3 * v }); } },
    wicker: (c, o, t, v) => { noise(c, o, t, { type: 'lowpass', f: 800, a: 0.02, d: 0.14, v: 0.3 * v }); noise(c, o, t + 0.05, { type: 'bandpass', f: 1600, q: 8, a: 0.01, d: 0.06, v: 0.12 * v }); },
    tape: (c, o, t, v) => noise(c, o, t, { type: 'highpass', f: 1800, a: 0.01, d: 0.18, v: 0.18 * v, sweep: 1.5 }),
    none: () => {},
  };

  // 音の決め方：body（物音）, notes（半音の並び。0 ＝ 基準の高さ）, base（基準の高さ Hz）, gap（音と音の間の秒）, nv（メロディの大きさ）, at（メロディを鳴らし始める秒）
  const DEF = {
    // 持ち上げる
    pick: { g: '持ち上げる', name: 'ふつう', body: 'whoosh', notes: [7], base: 880, nv: 0.5 },
    pick_cloth: { g: '持ち上げる', name: '服・布', body: 'fluff', notes: [5], base: 784, nv: 0.45 },
    pick_soft: { g: '持ち上げる', name: 'ぬいぐるみ', body: 'plush', notes: [3], base: 698, nv: 0.45 },
    pick_paper: { g: '持ち上げる', name: '紙・本', body: 'paper', notes: [9], base: 880, nv: 0.4 },
    pick_hard: { g: '持ち上げる', name: 'かたい物', body: 'wood', notes: [7], base: 784, nv: 0.45 },
    pick_bell: { g: '持ち上げる', name: 'すずのボール', body: 'bell', notes: [12], base: 880, nv: 0.35 },
    // 床に置く
    drop_floor: { g: '床に置く', name: 'かたい物', body: 'thud', notes: [0], base: 330, nv: 0.4 },
    drop_soft: { g: '床に置く', name: '布・ぬいぐるみ', body: 'plush', notes: [0], base: 392, nv: 0.35 },
    // 置く
    place_wood: { g: '置く', name: '棚・机にコトッ', body: 'wood', notes: [0, 7], base: 523, gap: 0.08, nv: 0.5, at: 0.03 },
    place_soft: { g: '置く', name: 'ベッドにぬいぐるみ', body: 'plush', notes: [0, 4], base: 523, gap: 0.09, nv: 0.45, at: 0.05 },
    put_cloth: { g: '置く', name: '布の小物（帽子など）', body: 'fluff', notes: [0, 5], base: 587, gap: 0.08, nv: 0.45, at: 0.04 },
    put_paper: { g: '置く', name: '紙・ノート', body: 'paper', notes: [0, 7], base: 659, gap: 0.07, nv: 0.45, at: 0.02 },
    put_glass: { g: '置く', name: 'ガラス', body: 'glass', notes: [12], base: 1047, nv: 0.3, at: 0.03 },
    put_ceramic: { g: '置く', name: '陶器（貯金箱）', body: 'ceramic', notes: [0, 7], base: 587, gap: 0.08, nv: 0.4, at: 0.03 },
    put_metal: { g: '置く', name: '金属（はさみ）', body: 'metal', notes: [12], base: 784, nv: 0.35, at: 0.02 },
    bell_put: { g: '置く', name: 'すずのボール', body: 'bell', notes: [0, 4, 7], base: 1047, gap: 0.06, nv: 0.3, at: 0.05 },
    // しまう
    book_in: { g: 'しまう', name: '本棚：背表紙の本', body: 'slide', notes: [0, 7], base: 523, gap: 0.08, nv: 0.5, at: 0.12, body2: 'wood', body2at: 0.12 },
    book_lean: { g: 'しまう', name: '本棚：絵本を立てかける', body: 'wood', notes: [0, 4], base: 587, gap: 0.09, nv: 0.45, at: 0.03 },
    cloth_in: { g: 'しまう', name: 'タンス', body: 'fluff', notes: [7, 0], base: 523, gap: 0.1, nv: 0.5, at: 0.06 },
    in_case: { g: 'しまう', name: '衣装ケース（夏服）', body: 'fluff', notes: [0, 4, 7], base: 587, gap: 0.07, nv: 0.45, at: 0.05, body2: 'plastic', body2at: 0.04 },
    toy_in: { g: 'しまう', name: 'おもちゃ箱', body: 'clatter', notes: [0, 4, 7], base: 659, gap: 0.06, nv: 0.4, at: 0.05 },
    toy_soft_in: { g: 'しまう', name: 'おもちゃ箱：ぬいぐるみ', body: 'plush', notes: [0, 4], base: 523, gap: 0.09, nv: 0.45, at: 0.05 },
    in_trash: { g: 'しまう', name: 'ごみ箱', body: 'thud', notes: [5, 0], base: 392, gap: 0.08, nv: 0.4, at: 0.04 },
    in_trash_paper: { g: 'しまう', name: 'ごみ箱：紙くず', body: 'crumple', notes: [7, 0], base: 523, gap: 0.07, nv: 0.4, at: 0.06 },
    in_basket: { g: 'しまう', name: '洗濯かご', body: 'wicker', notes: [4, 0], base: 440, gap: 0.09, nv: 0.45, at: 0.06 },
    in_drawer_small: { g: 'しまう', name: '机の引き出し（文房具）', body: 'rattle', notes: [0, 7], base: 784, gap: 0.07, nv: 0.4, at: 0.1 },
    hang_hanger: { g: 'しまう', name: 'ハンガー', body: 'wood', notes: [0, 4, 7], base: 659, gap: 0.07, nv: 0.45, at: 0.03, body2: 'fluff', body2at: 0.06 },
    hang_hook: { g: 'しまう', name: 'フック（袋・帽子）', body: 'fluff', notes: [0, 5], base: 698, gap: 0.08, nv: 0.45, at: 0.03, body2: 'wood', body2at: 0.02 },
    hang_heavy: { g: 'しまう', name: 'フック（ランドセル）', body: 'thud', notes: [0, 7], base: 392, gap: 0.1, nv: 0.5, at: 0.04 },
    pin_board: { g: 'しまう', name: 'コルクボードに貼る', body: 'paper', notes: [12], base: 784, nv: 0.4, at: 0.03, body2: 'plastic', body2at: 0.02 },
    // ふた・引き出し・箱
    drawer_open: { g: 'ふた・引き出し・箱', name: '引き出しを開ける', body: 'slide', notes: [0, 5], base: 440, gap: 0.08, nv: 0.35, at: 0.05 },
    drawer_close: { g: 'ふた・引き出し・箱', name: '引き出しを閉める', body: 'slide', notes: [7, 0], base: 440, gap: 0.08, nv: 0.4, at: 0.1, body2: 'wood', body2at: 0.12 },
    lid_close: { g: 'ふた・引き出し・箱', name: 'おもちゃ箱のふた', body: 'wood', notes: [7, 4, 0], base: 523, gap: 0.08, nv: 0.5, at: 0.06, body2: 'thud', body2at: 0 },
    case_open: { g: 'ふた・引き出し・箱', name: '衣装ケースのふたを開ける', body: 'plastic', notes: [0, 7], base: 587, gap: 0.07, nv: 0.4, at: 0.03 },
    case_close: { g: 'ふた・引き出し・箱', name: '衣装ケースのふたを閉める', body: 'plastic', notes: [7, 0], base: 587, gap: 0.07, nv: 0.45, at: 0.03, body2: 'plastic', body2at: 0.06 },
    box_open: { g: 'ふた・引き出し・箱', name: '段ボールを開ける', body: 'tape', notes: [0, 4, 7, 12], base: 523, gap: 0.06, nv: 0.4, at: 0.15 },
    box_fold: { g: 'ふた・引き出し・箱', name: '段ボールをたたむ', body: 'fluff', notes: [12, 7, 4, 0], base: 523, gap: 0.06, nv: 0.35, at: 0.05 },
    // そのほか
    wrong: { g: 'そのほか', name: 'ちがう場所', body: 'thud', notes: [0, -1], base: 220, gap: 0.12, nv: 0.4, at: 0.02 },
    sparkle: { g: 'そのほか', name: 'ぜんぶ片付いた（キラッ）', body: 'none', notes: [0, 4, 7, 12, 16], base: 1047, gap: 0.05, nv: 0.3 },
  };

  // 鳴らす：c＝AudioContext, out＝つなぐ先, variant＝'A'|'B'|'C'
  function play(c, out, key, variant = 'A', vol = 1) {
    const d = DEF[key]; if (!d) return false;
    const t = c.currentTime + 0.01, v = vol;
    const master = c.createGain(); master.gain.value = 0.9; master.connect(out);
    BODY[d.body](c, master, t, v);
    if (d.body2) BODY[d.body2](c, master, t + (d.body2at || 0), v * 0.8);
    const inst = INST[variant] || INST.A;
    (d.notes || []).forEach((n, i) => inst(c, master, st(d.base, n), t + (d.at || 0) + i * (d.gap || 0.08), d.nv * v));
    return true;
  }
  return { DEF, play, has: (k) => !!DEF[k] };
})();
