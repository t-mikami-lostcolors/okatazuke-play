// 音まわり：設定・効果音・BGM・環境音
// 生成した音（assets/sfx/*.mp3・assets/bgm/*.mp3）があればそれを鳴らし、無ければ仮の合成音で鳴らす

const Settings = (() => {
  const KEY = 'okatazuke_settings';
  const def = { bgmMode: 'both', bgmVol: 0.6, seVol: 0.8 }; // bgmMode: inst（インスト）/ vo（ボーカルあり）/ both（両方）
  let s = { ...def };
  try { s = { ...def, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  return {
    get: (k) => s[k],
    set: (k, v) => { s[k] = v; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} },
  };
})();

const Sound = (() => {
  let ctx = null;
  const buf = {};
  const SFX_NAMES = ['pick', 'drop_floor', 'place_wood', 'place_soft', 'book_in', 'drawer_open', 'drawer_close', 'cloth_in',
    'toy_in', 'box_open', 'box_fold', 'wrong', 'sparkle', 'meow_kitten', 'meow_happy', 'purr', 'memory_open', 'keep', 'letgo', 'clear', 'page', 'ui_tap',
    // 物の素材・しまう先ごとの音（2026-12-01 見直し）
    'pick_cloth', 'pick_soft', 'pick_paper', 'pick_hard', 'pick_bell', 'drop_soft',
    'put_cloth', 'put_paper', 'put_glass', 'put_ceramic', 'put_metal', 'bell_put',
    'in_trash', 'in_trash_paper', 'in_basket', 'in_drawer_small', 'toy_soft_in',
    'hang_hanger', 'hang_hook', 'hang_heavy', 'book_lean', 'pin_board', 'lid_close', 'case_open', 'case_close', 'in_case'];
  // 新しい音がまだ無いときに、代わりに鳴らす今ある音
  const FALLBACK = { pick_cloth: 'pick', pick_soft: 'pick', pick_paper: 'pick', pick_hard: 'pick', pick_bell: 'pick', drop_soft: 'place_soft',
    put_cloth: 'cloth_in', put_paper: 'page', put_glass: 'place_wood', put_ceramic: 'place_wood', put_metal: 'place_wood', bell_put: 'place_wood',
    in_trash: 'drop_floor', in_trash_paper: 'drop_floor', in_basket: 'cloth_in', in_drawer_small: 'drawer_close', toy_soft_in: 'place_soft',
    hang_hanger: 'cloth_in', hang_hook: 'place_soft', hang_heavy: 'place_soft', book_lean: 'book_in', pin_board: 'place_wood',
    lid_close: 'drawer_close', case_open: 'box_open', case_close: 'drawer_close', in_case: 'cloth_in' };

  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // 生成した効果音を読み込む（無いものは仮の音のまま）
  function load() {
    SFX_NAMES.forEach((n) => {
      fetch(`assets/sfx/${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((b) => b && ac().decodeAudioData(b)).then((d) => { if (d) buf[n] = d; }).catch(() => {});
    });
  }
  function playFile(n, vol = 1) {
    if (!buf[n]) return false;
    const c = ac(), src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf[n]; g.gain.value = vol * Settings.get('seVol');
    src.connect(g).connect(c.destination); src.start();
    return true;
  }

  // ---- 仮の合成音 ----
  function tone(freq, dur, type = 'sine', vol = 0.15, slideTo = null, delay = 0) {
    const c = ac(), t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const v = vol * Settings.get('seVol');
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function knock() {
    const c = ac(), t = c.currentTime;
    const b = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = b; f.type = 'lowpass'; f.frequency.value = 1400; g.gain.value = 0.5 * Settings.get('seVol');
    src.connect(f).connect(g).connect(c.destination); src.start(t);
    tone(220, 0.12, 'sine', 0.18, 160);
  }
  const synth = {
    pick: () => tone(660, 0.08, 'sine', 0.08, 880),
    place_wood: () => { knock(); tone(1320, 0.25, 'sine', 0.04, null, 0.05); },
    wrong: () => tone(300, 0.18, 'triangle', 0.08, 220),
    drop_floor: () => tone(260, 0.08, 'sine', 0.06, 200),
    meow_kitten: () => { tone(700, 0.12, 'sine', 0.07, 1000); tone(1000, 0.25, 'sine', 0.06, 600, 0.11); },
    clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.6, 'sine', 0.08, null, i * 0.14)),
    ui_tap: () => tone(880, 0.05, 'sine', 0.05),
  };
  // 生成音が無いときに、どの仮の音で代わりに鳴らすか
  const alias = { place_soft: 'drop_floor', book_in: 'place_wood', drawer_open: 'drop_floor', drawer_close: 'place_wood',
    cloth_in: 'drop_floor', toy_in: 'place_wood', sparkle: null, meow_happy: 'meow_kitten', purr: null,
    memory_open: 'pick', keep: 'place_wood', letgo: 'pick', page: 'ui_tap', box_open: 'drop_floor', box_fold: 'drop_floor' };

  // プログラムで作る音（src/sfxsynth.js）を使う音：音の名前 → 'A'（マリンバ）／'B'（カリンバ）／'C'（ポップ）。無い音は今までの mp3
  // 効果音の試聴ページ（sfx_lab.html）で選んだものを、ここに書き写す
  const SFX_CHOICE = {};
  function choiceOf(n) {
    try { // 開発モードの端末では、試聴ページで選んだ音をすぐ使う
      if (localStorage.getItem('okatazuke_dev') === '1') {
        const c = JSON.parse(localStorage.getItem('okatazuke_sfx_choice') || '{}');
        if (c[n]) return c[n];
      }
    } catch (e) { /* 読めなければ決まった音 */ }
    return SFX_CHOICE[n];
  }
  let quiet = false; // 部屋を行き来したときの「元にもどす」あいだは鳴らさない
  function play(n, vol = 1) {
    if (quiet) return;
    const ch = choiceOf(n);
    if (ch && ch !== 'file' && typeof SfxSynth !== 'undefined' && SfxSynth.has(n)) {
      const c = ac(), g = c.createGain(); g.gain.value = Settings.get('seVol'); g.connect(c.destination);
      SfxSynth.play(c, g, n, ch, vol); return;
    }
    if (playFile(n, vol)) return;
    if (FALLBACK[n]) return play(FALLBACK[n], vol);
    const s = synth[n] || (alias[n] && synth[alias[n]]);
    if (s) s();
  }
  return {
    unlock: ac, load, play, setQuiet: (v) => { quiet = !!v; },
    // 以前の呼び方（互換）
    pick: () => play('pick'), place: () => play('place_wood'), wrong: () => play('wrong'),
    drop: () => play('drop_floor'), meow: () => play('meow_kitten'), done: () => play('clear'),
  };
})();

// BGMと環境音（HTMLのaudioでループ再生）
const Music = (() => {
  let bgm = null, amb = null, era = null, voKey = null, ambName = null, last = null;
  const exists = {};
  function check(url) { // ファイルがあるか（結果は覚えておく）
    if (url in exists) return Promise.resolve(exists[url]);
    return fetch(url, { method: 'HEAD' }).then((r) => (exists[url] = r.ok)).catch(() => (exists[url] = false));
  }
  async function pickFile(e) {
    // インストは時代ごと（bgm_<時代>.mp3）。ボーカル曲はステージ専用（bgm_<vo>_vo.mp3）があればそれ、無ければ時代の曲
    const inst = `assets/bgm/bgm_${e}.mp3`;
    let vo = `assets/bgm/bgm_${e}_vo.mp3`;
    if (voKey && (await check(`assets/bgm/bgm_${voKey}_vo.mp3`))) vo = `assets/bgm/bgm_${voKey}_vo.mp3`;
    const [hi, hv] = await Promise.all([check(inst), check(vo)]);
    const mode = Settings.get('bgmMode');
    if (mode === 'inst') return hi ? inst : hv ? vo : null;
    if (mode === 'vo') return hv ? vo : hi ? inst : null;
    const list = [hi && inst, hv && vo].filter(Boolean); // 両方：はじめはボーカル曲、そのあとは1曲ごとに交互
    if (!list.length) return null;
    if (!last || !list.includes(last)) return hv ? vo : inst;
    const other = list.filter((u) => u !== last);
    return other.length ? other[0] : last;
  }
  let gen = 0; // あとから別の曲を頼まれたら、前の頼み（ファイル確認待ち）は取りやめる
  async function playEra(e, vk) {
    const my = ++gen;
    if (window.__movieOn) { era = e; if (vk !== undefined) voKey = vk; return; } // ムービー中はBGMを流さない（終わったあとに頼まれた曲が流れる）
    if (vk !== undefined) { voKey = vk; last = null; } // ステージ・タイトルに入るたびに、ボーカル曲から
    era = e;
    const url = await pickFile(e);
    if (my !== gen) return;
    if (bgm) { bgm.pause(); bgm = null; }
    if (!url) return;
    last = url;
    bgm = new Audio(url); bgm.volume = Settings.get('bgmVol');
    bgm.loop = Settings.get('bgmMode') !== 'both'; // 両方のときは曲が終わったらもう一方へ
    const me = bgm;
    bgm.onended = () => { if (bgm === me) playEra(era); };
    bgm.play().catch(() => {});
  }
  async function playAmb(name) {
    ambName = name;
    if (amb) { amb.pause(); amb = null; }
    const url = `assets/sfx/${name}.mp3`;
    if (!name || !(await check(url))) return;
    amb = new Audio(url); amb.loop = true; amb.volume = 0.35 * Settings.get('seVol');
    amb.play().catch(() => {});
  }
  // BGM鑑賞：決まった曲を流す（終わったら onEnd を呼ぶ）。ふだんのBGMは止める
  function listen(url, onEnd) {
    gen++;
    if (bgm) { bgm.pause(); bgm = null; }
    era = null;
    if (!url) return null;
    bgm = new Audio(url); bgm.volume = Settings.get('bgmVol'); bgm.loop = false;
    const me = bgm;
    bgm.onended = () => { if (bgm === me && onEnd) onEnd(); };
    bgm.play().catch(() => {});
    return bgm;
  }
  function stop() { gen++; if (bgm) { bgm.pause(); bgm = null; } era = null; }
  return {
    playEra, playAmb, listen, stop, current: () => bgm,
    restart: () => era && playEra(era), // 設定を変えたとき
    volume: () => { if (bgm) bgm.volume = Settings.get('bgmVol'); if (amb) amb.volume = 0.35 * Settings.get('seVol'); },
    fadeOut: (ms = 1500) => {
      const a = bgm; if (!a) return;
      const v0 = a.volume, t0 = performance.now();
      const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(step); else a.pause(); };
      step();
    },
  };
})();
