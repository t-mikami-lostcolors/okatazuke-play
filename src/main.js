// おかたづけゲーム 試作（仮の絵・ステージ1）
// 横幅は 390 で固定。縦は端末の画面の縦横比に合わせる（縦長のスマホで上下に余白が出ないように）
const W = 390, H = Math.round(Math.min(940, Math.max(680, W * (window.innerHeight / window.innerWidth || 1.95))));
const TW = 62, WALL_H = 168;
let TH = 31; // 部屋の背景の絵に合わせて少し変わることがある
// 部屋の広さ（タイル数）はステージごとに変わる。部屋の位置（OX, OY）もそれに合わせて決める
let RW = 6, RD = 6, OX = W / 2, OY = 300;
// 部屋の外側の四角（部屋の中の座標）。全体表示のときはこれが画面に収まる
let ROOM_BOX = { x0: 0, y0: 0, x1: W, y1: H };
// 部屋を表示する画面の範囲（上の文字と下の案内の間）
const VIEW = { top: 54, bottom: H - 112 };
function setRoomSize(w, d) {
  RW = w; RD = d;
  OX = RD * TW / 2 + 10;
  OY = WALL_H + 24;
  ROOM_BOX = { x0: 0, y0: OY - WALL_H - 16, x1: (RW + RD) * TW / 2 + 20, y1: OY + (RW + RD) * TH / 2 + 16 };
}

function iso(x, y) { return { x: OX + (x - y) * TW / 2, y: OY + (x + y) * TH / 2 }; }
function up(p, h) { return { x: p.x, y: p.y - h }; }
function shade(color, f) {
  const r = Math.min(255, ((color >> 16) & 255) * f), g = Math.min(255, ((color >> 8) & 255) * f), b = Math.min(255, (color & 255) * f);
  return (r << 16) | (g << 8) | b;
}
const VERSION = '1.0.7';
// くっきり描くため、内部の解像度を「実際に表示される大きさ×画面の細かさ」に合わせる（座標は W×H のまま）
// 画面いっぱいに広げたときに引き伸ばされてぼやけないよう、整数に丸めない
const DPR = (() => {
  const fit = Math.min(window.innerWidth / W, window.innerHeight / H) || 1;
  const r = Math.min(3.5, Math.max(1, (window.devicePixelRatio || 1) * fit));
  return Math.round(r * W) / W;
})();
const $ = (id) => document.getElementById(id);
let ART = {}; // 生成した画像の一覧（assets/art/art.json）。無いときは仮の絵で動く
const HINT_IDLE = 20000, HINT_AGAIN = 12000, HOLD_HINT = 3500; // 物を持ったまま3.5秒たつと、しまう場所が光る
// 20秒片付けないと光る。その後は12秒ごと
// 読み込んだ絵だけを「ある」とする（遊ぶステージの絵だけ読む。ARTSEL が null のときはぜんぶ）
let ARTSEL = null;
const hasArt = (k) => !!(k && ART[k] && (!ARTSEL || ARTSEL.has(k)));
const hasFile = (k) => !!(k && ART[k]); // 画面の <img> 用（読み込みに関係なく、ファイルがあればよい）
// 生成したミケの絵の向き（-1＝左向きに描かれている絵。歩く向きに合わせて左右反転する）
const CAT_FACE = { mike_kitten_walk: -1, mike_kitten_stretch: -1, mike_young_walk: 1, mike_young_stretch: -1 };
function P(x, y, z) { return up(iso(x, y), z); }
// タイル座標の箱を描く（f: 面ごとの明るさ {top, left(+y面), right(+x面)}）
function boxZ(g, x0, y0, x1, y1, z, h, col, f = {}) {
  const t = f.top ?? 1.08, l = f.left ?? 0.86, r = f.right ?? 0.72;
  g.fillStyle(shade(col, l)).fillPoints([P(x0, y1, z), P(x1, y1, z), P(x1, y1, z + h), P(x0, y1, z + h)], true);
  g.fillStyle(shade(col, r)).fillPoints([P(x1, y0, z), P(x1, y1, z), P(x1, y1, z + h), P(x1, y0, z + h)], true);
  g.fillStyle(shade(col, t)).fillPoints([P(x0, y0, z + h), P(x1, y0, z + h), P(x1, y1, z + h), P(x0, y1, z + h)], true);
}

function pickStage(want) {
  return STAGES.find((x) => x.id === want && Progress.playable(x.id)) || STAGES.find((x) => x.id === Progress.current()) || STAGES[0];
}
// そのステージで使う絵：ステージの中に書いてある名前と、その名前で始まる絵（_open・_half・_spine・ミケのポーズなど）。
// ステージごとに分かれていない絵（ほかの名前）はいつも読む
const ART_STAGE_ONLY = /^(it\d*_|f_|room_|sc_|box_|d_|mike_)/;
function artForStage(st) {
  const tok = new Set((JSON.stringify(st).match(/[a-z][a-z0-9_]+/g) || []));
  tok.add(st.cat || 'mike_kitten');
  const need = new Set();
  Object.keys(ART).forEach((k) => {
    if (k.startsWith('sc_') || k.startsWith('mv_') || k === 'it18_jacket') return; // 1枚絵・ムービーの絵は画面の <img> で出すので、ここでは読まない
    if (!ART_STAGE_ONLY.test(k)) { need.add(k); return; }
    for (let i = k.length; i > 0; i = k.lastIndexOf('_', i - 1)) { if (tok.has(k.slice(0, i))) { need.add(k); return; } }
  });
  return need;
}

class RoomScene extends Phaser.Scene {
  constructor() { super('room'); }

  preload(data = {}) {
    // 開発モードで ?stage=N を付けて開くと、そのステージからすぐ始める（テストプレイ用のリンク）
    const qs = DEV ? +(new URLSearchParams(location.search).get('stage') || 0) : 0;
    if (qs && !sessionStorage.getItem('okatazuke_play') && !sessionStorage.getItem('okatazuke_used_qs')) {
      sessionStorage.setItem('okatazuke_play', String(qs)); sessionStorage.setItem('okatazuke_skip_title', '1');
      sessionStorage.setItem('okatazuke_used_qs', '1'); // 同じタブで読み込み直したときに、何度も飛ばないように
    }
    // 遊ぶステージの絵だけを読む（ステージを変えるときはページを読み込み直すので、そのとき次のステージの絵を読む）
    // 部屋を行き来したとき（作り直し）は、今遊んでいるステージの絵のまま（続きのステージで決め直さない）
    const sd = (this.sys.settings && this.sys.settings.data) || data || {};
    const st = pickStage(sd.stageId || +(sessionStorage.getItem('okatazuke_play') || Progress.current()));
    ARTSEL = artForStage(st);
    Object.entries(ART).forEach(([k, v]) => { if (ARTSEL.has(k)) this.load.image('art_' + k, 'assets/art/' + v.file); });
    // 読み込みのようすをはじめの画面に出す（無反応に見えないように）
    this.load.on('progress', (v) => { if (!Title.isReady()) $('splashTap').textContent = `よみこみ中…　${Math.round(v * 100)}%` + (window.__wantStart ? '\nもうすぐ始まります' : ''); });
  }

  create(data = {}) {
    this.cameras.main.setOrigin(0, 0).setZoom(DPR);
    const addText = this.add.text.bind(this.add); // 文字も高精細で
    this.add.text = (x, y, t, st = {}) => addText(x, y, t, { resolution: DPR, ...st });
    const want = +(sessionStorage.getItem('okatazuke_play') || Progress.current());
    sessionStorage.removeItem('okatazuke_play');
    // 部屋が2つ以上あるステージ（rooms）：1部屋ずつ片付ける。部屋を行き来すると、その部屋だけで作り直す（物は部屋をまたがない）
    const full = pickStage(data.stageId || want);
    this.full = full;
    const qr = DEV && !data.switching ? +(new URLSearchParams(location.search).get('room') || 0) : 0;
    this.roomIdx = full.rooms ? Math.min(full.rooms.length - 1, data.room != null ? data.room : qr) : 0;
    this.stage = full.rooms ? { ...full, ...full.rooms[this.roomIdx] } : full;
    if (!data.switching || !window.__roomState || window.__roomState.id !== full.id) window.__roomState = { id: full.id, rooms: {} };
    const RS = window.__roomState.rooms;
    (full.rooms || [full]).forEach((r, i) => { if (!RS[i]) RS[i] = { log: [], pos: {}, opened: [], before: null, remaining: (r.items || []).length }; });
    this.rs = RS[this.roomIdx];
    VIEW.top = full.rooms ? 112 : 54; // 部屋のボタンと「全体を見る」の下から部屋を見せる
    lastStage = this.stage.id;
    setRoomSize(this.stage.room.w || 6, this.stage.room.d || 6);
    window.__scene = this; // 動作確認用
    window.__w2s = (x, y) => { const c = this.cameras.main; return { x: (x - c.scrollX) * c.zoom / DPR, y: (y - c.scrollY) * c.zoom / DPR }; }; // 動作確認用：部屋の中の位置 → 画面の位置
    this.started = false;
    this.remaining = this.stage.items.length;
    this.drawRoom();
    this.furniture = this.stage.furniture.map((f) => this.makeFurniture(f));
    this.boxes = (this.stage.boxes || []).map((b) => this.makeBox(b));
    const sc = this.stage.scatter || autoScatter(this.stage, (x, y) => this.hiddenAt(x, y), (x, y) => this.onFloor(x, y));
    this.items = this.stage.items.map((it, i) => this.makeItem(it, it.box ? this.boxSpot(it.box) : sc[i]));
    this.makeCat();
    this.setupView(); // 2本指で拡大・移動（画面上の表示は UIScene に分けてある）
    this.scene.launch('ui'); // 画面上の表示のシーン（設定の scene 配列では最初のシーンしか自動で始まらない）
    this.setupDrag();
    $('loading').style.display = 'none';
    if (this.refreshTabs) this.refreshTabs();
    if (data.switching) { this.restoreRoom(); return; } // 部屋を行き来したとき：前の状態に戻して、そのまま続ける
    Title.ready(this); // タイトル画面から始める
  }

  // ---------- 部屋の行き来（rooms のあるステージ） ----------
  // その部屋でしまった物（順番）・開けた箱・床の物の位置を覚えておき、戻ってきたときに同じ形にする（早回し・音なし）
  restoreRoom() {
    this.restoring = true; Sound.setQuiet(true);
    this.tweens.timeScale = 200; this.time.timeScale = 200;
    this.rs.opened.forEach((id) => { const b = this.boxes.find((x) => x.id === id); if (b && !b.opened) this.openBox(b); });
    this.rs.log.forEach((e) => {
      const it = this.items[e.i];
      if (!it || it.done) return;
      if (e.mem) { it.done = true; it.c.setVisible(false); it.c.disableInteractive(); it.shadow.setVisible(false); this.remaining--; return; }
      const f = this.furniture.find((x) => x.id === e.to);
      if (!f) return;
      it.to = e.to; if (e.spot != null) it.spot = e.spot;
      this.place(it, f);
    });
    setTimeout(() => {
      Object.entries(this.rs.pos).forEach(([i, p]) => {
        const it = this.items[i];
        if (it && !it.done && it.c.visible) { it.c.setPosition(p[0], p[1]); it.c.setDepth(p[1] + 1); it.tx = p[2]; it.ty = p[3]; }
      });
      this.tweens.timeScale = 1; this.time.timeScale = 1;
      Sound.setQuiet(false); this.restoring = false;
      this.updateLeft(); this.refreshTabs();
      this.started = true;
      if (!this.rs.before) { this.fitView(0); this.snapRoom((img) => { this.rs.before = img.src; this.startView(400); }); }
      else this.startView(0);
      if (this.remaining <= 0) this.say(`${this.stage.name}は、もう片付いている`);
    }, 450);
  }

  // 部屋が2つ以上あるステージのはじめに1回だけ：上のボタンで部屋を行き来できることを説明する
  roomTutorial() {
    if (!this.full.rooms || this.tabs == null || Save.get('tut_rooms')) return;
    const ui = this.scene.get('ui'), st = { fontFamily: 'sans-serif', resolution: DPR };
    this.started = false;
    const bg = ui.add.rectangle(0, 0, W, H, 0x3a2a1c, 0.55).setOrigin(0, 0).setDepth(100).setInteractive();
    const tabs = this.tabs.map((t) => { const d = t.depth; t.setDepth(101); return [t, d]; });
    const arrow = ui.add.text(this.tabs[0].x + 40, 80, '▲', { ...st, fontSize: '22px', color: '#fff6e8' }).setOrigin(0.5, 0).setDepth(101);
    const box = ui.add.text(W / 2, 128, 'ここから、部屋が2つになりました\n\n上のボタンで、' + this.full.rooms.map((r) => r.name).join('と') + 'を\nいつでも行き来できます\n\n物は、その部屋の中で片付けます\n（ほかの部屋へは持っていけません）\n\nタップしてはじめる',
      { ...st, fontSize: '14px', color: '#5a4636', align: 'center', lineSpacing: 4, backgroundColor: '#fffaf2', padding: { x: 18, y: 16 } }).setOrigin(0.5, 0).setDepth(101);
    const pulse = this.tweens.add({ targets: this.tabs, scale: 1.08, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.tweens.add({ targets: arrow, y: 88, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    bg.on('pointerup', () => {
      Sound.play('ui_tap');
      pulse.stop(); this.tabs.forEach((t) => t.setScale(1));
      tabs.forEach(([t, d]) => t.setDepth(d));
      [bg, arrow, box].forEach((o) => o.destroy());
      Save.set('tut_rooms', true);
      this.started = true;
    });
  }

  switchRoom(j) {
    if (!this.full.rooms || j === this.roomIdx || this.restoring) return;
    this.items.forEach((it, i) => { if (!it.done && it.c.visible) this.rs.pos[i] = [it.c.x, it.c.y, it.tx, it.ty]; });
    this.rs.remaining = this.remaining;
    Sound.play('page');
    this.scene.restart({ stageId: this.full.id, room: j, switching: true });
  }

  // 画面の上の部屋のボタン（寝室・LDK など）。今いる部屋は色を濃く、片付いた部屋は ✓
  refreshTabs() {
    (this.tabs || []).forEach((t, i) => {
      if (!t.scene) return; // 作り直しの前の古いボタン
      const r = this.full.rooms[i], rs = window.__roomState.rooms[i], n = i === this.roomIdx ? this.remaining : rs.remaining;
      t.setText(`${r.name}　${n > 0 ? 'のこり ' + n : '✓'}`);
      t.setBackgroundColor(i === this.roomIdx ? '#b9906d' : '#e9dccb').setColor(i === this.roomIdx ? '#ffffff' : '#8a7462');
    });
  }


  // ---------- 部屋 ----------
  // 部屋の背景の絵：四隅（A奥・B右・C手前・D左、絵のピクセル位置）を床の四隅に合わせて置く
  drawArtRoom(bg) {
    const key = 'art_' + bg.key, A0 = iso(0, 0);
    const s = ((RW + RD) * TW / 2) / (bg.B[0] - bg.D[0]);
    TH = ((bg.C[1] - bg.A[1]) * s) / ((RW + RD) / 2); // 絵の床の傾きに合わせる
    const ox = A0.x - bg.A[0] * s, oy = A0.y - bg.A[1] * s;
    this.add.image(ox, oy, key).setOrigin(0, 0).setScale(s).setDepth(-10);
    // 部屋の絵のまわりの色（左上の角）を、画面の地の色にする（絵の四角いふちが見えないように）
    try {
      const im = this.textures.get(key).getSourceImage(), cv = document.createElement('canvas'); cv.width = cv.height = 8;
      const g = cv.getContext('2d'); g.drawImage(im, 4, 4, 8, 8, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4, hex = '#' + [r, gg, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
      this.cameras.main.setBackgroundColor(hex); document.body.style.background = hex;
    } catch (e) { /* 色が取れなくても遊べる */ }
    const top = oy + (bg.top != null ? bg.top : bg.A[1] - 200) * s;
    ROOM_BOX = { x0: ox + bg.D[0] * s - 10, y0: top - 10, x1: ox + bg.B[0] * s + 10, y1: oy + bg.C[1] * s + 12 };
    this.floorPoly = new Phaser.Geom.Polygon([iso(0, 0), iso(RW, 0), iso(RW, RD), iso(0, RD)]);
    // 絵の床が、壁の四隅で決めた床より大きく描かれているとき（floor：絵の床の外周の4点）は、絵の床全体を使う
    if (bg.floor) {
      const pts = bg.floor.map(([px, py]) => ({ x: ox + px * s, y: oy + py * s }));
      this.floorPoly = new Phaser.Geom.Polygon(pts);
      const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
      this.floorIn = new Phaser.Geom.Polygon(pts.map((p) => ({ x: cx + (p.x - cx) * 0.9, y: cy + (p.y - cy) * 0.9 }))); // 床のふちから少し内側
      ROOM_BOX.x0 = Math.min(ROOM_BOX.x0, Math.min(...pts.map((p) => p.x)) - 10);
      ROOM_BOX.x1 = Math.max(ROOM_BOX.x1, Math.max(...pts.map((p) => p.x)) + 10);
      ROOM_BOX.y1 = Math.max(ROOM_BOX.y1, Math.max(...pts.map((p) => p.y)) + 12);
    }
  }

  // 飾り（さわれない小物）：x, y, z（床からの高さ）の点に絵の下のまん中を合わせ、幅 w にする
  drawDecor() {
    (this.stage.decor || []).forEach((d) => {
      if (!hasArt(d.key)) return;
      if (d.rug) { this.drawRug(d); return; }
      const p = P(d.x, d.y, d.z || 0), key = 'art_' + d.key, bb = alphaBounds(this, key);
      const k = d.w / (bb.r - bb.l), im = this.add.image(p.x, p.y, key).setScale(k).setFlipX(!!d.flip);
      const tw = this.textures.get(key).getSourceImage().width;
      const cxPix = d.flip ? tw - (bb.l + bb.r) / 2 : (bb.l + bb.r) / 2;
      im.setOrigin(cxPix / tw, bb.b / this.textures.get(key).getSourceImage().height);
      im.setDepth(d.depth != null ? d.depth : (d.wall ? -6 : p.y));
      (this.decorImgs = this.decorImgs || []).push(im);
    });
  }

  // 床に敷くラグ：真上から見た絵を、床の四角（x0〜x1, y0〜y1）の向きにゆがめて敷く（ななめの見え方は平行四辺形なので、ずれない）
  drawRug(d) {
    const key = 'art_' + d.key, src = this.textures.get(key).getSourceImage(), bb = alphaBounds(this, key);
    const p00 = P(d.x0, d.y0, 0), p10 = P(d.x1, d.y0, 0), p01 = P(d.x0, d.y1, 0), p11 = P(d.x1, d.y1, 0);
    const xs = [p00.x, p10.x, p01.x, p11.x], ys = [p00.y, p10.y, p01.y, p11.y];
    const L = Math.min(...xs), T = Math.min(...ys), Wd = Math.max(...xs) - L, Hd = Math.max(...ys) - T;
    const R = 2, cv = document.createElement('canvas'); cv.width = Math.ceil(Wd * R); cv.height = Math.ceil(Hd * R);
    const g = cv.getContext('2d'), bw = bb.r - bb.l, bh = bb.b - bb.t;
    // 絵の横（u）→ 床の x の向き、絵の縦（v）→ 床の y の向き
    g.setTransform((p10.x - p00.x) / bw * R, (p10.y - p00.y) / bw * R, (p01.x - p00.x) / bh * R, (p01.y - p00.y) / bh * R, (p00.x - L) * R, (p00.y - T) * R);
    g.drawImage(src, bb.l, bb.t, bw, bh, 0, 0, bw, bh);
    const tk = 'rug_' + d.key + '_' + this.stage.id;
    if (this.textures.exists(tk)) this.textures.remove(tk);
    this.textures.addCanvas(tk, cv);
    this.add.image(L, T, tk).setOrigin(0, 0).setScale(1 / R).setDepth(-9);
  }

  drawRoom() {
    const r = this.stage.room;
    if (r.bg && hasArt(r.bg.key) && r.bg.A) { this.drawArtRoom(r.bg); this.drawDecor(); return; }
    this.drawRoomPlain();
    this.drawDecor();
  }

  drawRoomPlain() {
    const r = this.stage.room, g = this.add.graphics().setDepth(-10);
    const A = iso(0, 0), B = iso(RW, 0), C = iso(RW, RD), D = iso(0, RD);
    const poly = (pts, col, a = 1) => g.fillStyle(col, a).fillPoints(pts, true);
    // 壁（下が少し暗くなるグラデーション風）
    poly([D, A, up(A, WALL_H), up(D, WALL_H)], r.wallL);
    poly([A, B, up(B, WALL_H), up(A, WALL_H)], r.wallR);
    poly([D, A, up(A, 46), up(D, 46)], 0x000000, 0.025);
    poly([A, B, up(B, 46), up(A, 46)], 0x000000, 0.02);
    // 壁紙のうすい模様（stripe：しま／none：なし）
    if ((r.paper || 'stripe') === 'stripe') {
      for (let t = 0.25; t < RD; t += 0.5) poly([P(0, t, 0), P(0, t + 0.12, 0), P(0, t + 0.12, WALL_H), P(0, t, WALL_H)], 0xffffff, 0.22);
      for (let t = 0.25; t < RW; t += 0.5) poly([P(t, 0, 0), P(t + 0.12, 0, 0), P(t + 0.12, 0, WALL_H), P(t, 0, WALL_H)], 0xffffff, 0.22);
    }
    // 壁の上のふち
    g.lineStyle(3, r.trim, 0.7).strokePoints([up(D, WALL_H), up(A, WALL_H), up(B, WALL_H)], false);
    // 窓（右の壁）：外の景色・枠・窓台・カーテン
    const wins = r.windows || [];
    const VIEWS = { // 窓の外：空の色・下の明るい帯・遠くの景色の色
      sakura: [0xbfe0f2, 0xdff0f8, 0xf6c9d6], summer: [0x9fd3f0, 0xd2ecf8, 0x9fd08f],
      autumn: [0xf2d6b0, 0xf8e6cc, 0xe2a066], sky: [0xbfe0f2, 0xdff0f8, 0xc9e4c0],
    };
    wins.forEach((wd) => {
      const wx0 = wd.x0, wx1 = wd.x1, wz0 = 78, wz1 = 140, cv = VIEWS[wd.view || 'sky'];
      const W4 = (x0, x1, z0, z1) => [P(x0, 0, z1), P(x1, 0, z1), P(x1, 0, z0), P(x0, 0, z0)];
      poly(W4(wx0, wx1, wz0, wz1), cv[0]);
      poly(W4(wx0, wx1, wz0, wz0 + 22), cv[1]);
      poly(W4(wx0 + 0.15, wx0 + (wx1 - wx0) * 0.45, wz0, wz0 + 14), cv[2]);
      poly(W4(wx0 + (wx1 - wx0) * 0.55, wx1 - 0.1, wz0, wz0 + 10), shade(cv[2], 1.08));
      g.lineStyle(4, 0xffffff).strokePoints(W4(wx0, wx1, wz0, wz1), true);
      const wm = P((wx0 + wx1) / 2, 0, 0);
      g.lineStyle(3, 0xffffff).lineBetween(wm.x, wm.y - wz1, wm.x, wm.y - wz0);
      poly([P(wx0 - 0.1, 0, wz0), P(wx1 + 0.1, 0, wz0), P(wx1 + 0.1, 0.14, wz0), P(wx0 - 0.1, 0.14, wz0)], 0xffffff);
      poly([P(wx0 - 0.1, 0.14, wz0), P(wx1 + 0.1, 0.14, wz0), P(wx1 + 0.1, 0.14, wz0 - 3), P(wx0 - 0.1, 0.14, wz0 - 3)], 0xe6dccf);
      const cc = wd.curtain || 0xf4c6c2;
      const curtain = (x0, x1) => {
        poly(W4(x0, x1, wz0 - 10, wz1 + 8), cc);
        for (let k = 1; k < 3; k++) { const q = P(x0 + (x1 - x0) * k / 3, 0, 0); g.lineStyle(1.5, shade(cc, 0.88), 0.8).lineBetween(q.x, q.y - wz1 - 8, q.x, q.y - wz0 + 10); }
      };
      curtain(wx0 - 0.35, wx0 - 0.02); curtain(wx1 + 0.02, wx1 + 0.35);
      const r0 = P(wx0 - 0.45, 0, wz1 + 10), r1 = P(wx1 + 0.45, 0, wz1 + 10);
      g.lineStyle(3, 0xc9a27e).lineBetween(r0.x, r0.y, r1.x, r1.y);
    });
    // 左の壁の絵
    (r.pictures || []).forEach((pc) => {
      const F4 = (y0, y1, z0, z1) => [P(0, y0, z1), P(0, y1, z1), P(0, y1, z0), P(0, y0, z0)];
      const { y0, y1 } = pc, z0 = pc.z0 || 78, z1 = pc.z1 || 128;
      poly(F4(y0, y1, z0, z1), pc.frame || 0xd9b48c);
      poly(F4(y0 + 0.07, y1 - 0.07, z0 + 4, z1 - 4), 0xfffdf7);
      const at = (t, z) => P(0, y0 + (y1 - y0) * t, z0 + (z1 - z0) * z);
      if (pc.kind === 'family') { // 家族の写真
        poly(F4(y0 + 0.07, y1 - 0.07, z0 + 4, z1 - 4), 0xcfe3ea);
        [[0.3, 0x8a6a55], [0.5, 0xd9a07a], [0.7, 0x6b7fa8]].forEach(([t, c]) => { const q = at(t, 0.45); g.fillStyle(c).fillCircle(q.x, q.y, 4); g.fillStyle(c).fillRect(q.x - 4, q.y + 3, 8, 9); });
      } else { // 子どもの描いた絵
        const sun = at(0.3, 0.68); g.fillStyle(0xf6c453).fillCircle(sun.x, sun.y, 5);
        poly([at(0.1, 0.16), at(0.45, 0.4), at(0.9, 0.2), at(0.9, 0.12), at(0.1, 0.12)], 0x9ccf8f);
        const ct = at(0.6, 0.36); g.fillStyle(0xe8a25a).fillCircle(ct.x, ct.y, 3.5); g.fillStyle(0x3b302a).fillCircle(ct.x + 2, ct.y - 1, 1.5);
      }
    });
    // 床：板張り（板ごとに少し色を変え、つなぎ目と木目を入れる）
    poly([A, B, C, D], r.floor);
    const PW = 0.5;
    for (let j = 0; j < RD / PW; j++) {
      const y0 = j * PW, y1 = Math.min(RD, y0 + PW);
      if (j % 2) poly([P(0, y0, 0), P(RW, y0, 0), P(RW, y1, 0), P(0, y1, 0)], 0x000000, 0.025);
      g.lineStyle(1, r.floorLine, 0.7).lineBetween(P(0, y0, 0).x, P(0, y0, 0).y, P(RW, y0, 0).x, P(RW, y0, 0).y);
      for (let x = ((j * 1.7) % 3) + 0.6; x < RW; x += 3) { const a1 = P(x, y0, 0), b1 = P(x, y1, 0); g.lineStyle(1, r.floorLine, 0.7).lineBetween(a1.x, a1.y, b1.x, b1.y); }
      for (let k = 0; k < Math.ceil(RW / 3); k++) {
        const yy = y0 + PW * (0.3 + (k % 2) * 0.4), xs = (j * 0.9 + k * 2.3) % (RW - 1.6);
        const a1 = P(xs, yy, 0), b1 = P(xs + 1.6, yy + 0.02, 0);
        g.lineStyle(1, 0x8a6a48, 0.07).lineBetween(a1.x, a1.y, b1.x, b1.y);
      }
    }
    // 窓からの日だまり
    wins.forEach((wd) => {
      const wz0 = 78, wz1 = 140, lp = (x, z) => P(x + z * 0.004, z * 0.024, 0);
      poly([lp(wd.x0, wz1), lp(wd.x1, wz1), lp(wd.x1, wz0), lp(wd.x0, wz0)], 0xfff1c2, 0.38);
      const lm0 = lp((wd.x0 + wd.x1) / 2, wz1), lm1 = lp((wd.x0 + wd.x1) / 2, wz0);
      g.lineStyle(3, r.floor, 0.5).lineBetween(lm0.x, lm0.y, lm1.x, lm1.y);
    });
    // ラグ（ふち取りとしま模様）
    (r.rugs || []).forEach((rg) => {
      const c = rg.color || 0xf6e7d6, bd = rg.border || 0xe8c9a8;
      const R = [iso(rg.x0, rg.y0), iso(rg.x1, rg.y0), iso(rg.x1, rg.y1), iso(rg.x0, rg.y1)];
      g.fillStyle(c, 0.95).fillPoints(R, true);
      const R2 = [iso(rg.x0 + 0.2, rg.y0 + 0.2), iso(rg.x1 - 0.2, rg.y0 + 0.2), iso(rg.x1 - 0.2, rg.y1 - 0.2), iso(rg.x0 + 0.2, rg.y1 - 0.2)];
      g.lineStyle(2, shade(bd, 0.95), 0.9).strokePoints(R2, true);
      for (let t = rg.y0 + 0.5; t < rg.y1 - 0.4; t += 0.45) { const a1 = P(rg.x0 + 0.2, t, 0), b1 = P(rg.x1 - 0.2, t, 0); g.lineStyle(1, shade(c, 0.96), 0.8).lineBetween(a1.x, a1.y, b1.x, b1.y); }
      g.lineStyle(3, bd).strokePoints(R, true);
    });
    // 巾木（厚みのある板）
    poly([P(0, RD, 0), P(0, 0, 0), P(0, 0, 7), P(0, RD, 7)], r.trim);
    poly([P(0, 0, 0), P(RW, 0, 0), P(RW, 0, 7), P(0, 0, 7)], shade(r.trim, 1.06));
    this.floorPoly = new Phaser.Geom.Polygon([A, B, C, D]);
  }

  makeFurniture(f) {
    if (hasArt(f.art)) return this.makeArtFurniture(f);
    if (f.kind === 'board') return this.makeBoard(f);
    const g = this.add.graphics();
    const A = iso(f.x, f.y), B = iso(f.x + f.w, f.y), C = iso(f.x + f.w, f.y + f.d), D = iso(f.x, f.y + f.d);
    const prism = (a, b, c, d, h, col) => {
      g.fillStyle(shade(col, 0.86)).fillPoints([d, c, up(c, h), up(d, h)], true);
      g.fillStyle(shade(col, 0.72)).fillPoints([b, c, up(c, h), up(b, h)], true);
      g.fillStyle(shade(col, 1.08)).fillPoints([up(a, h), up(b, h), up(c, h), up(d, h)], true);
    };
    const kind = f.kind || f.id;
    // 床への影（足もとが沈んで見えるように）
    const sh = this.add.graphics().setDepth(-8);
    if (kind === 'hook' || kind === 'wallshelf') sh.setVisible(false);
    sh.fillStyle(0x5a4030, 0.07).fillPoints([P(f.x - 0.04, f.y - 0.04, 0), P(f.x + f.w + 0.22, f.y - 0.04, 0), P(f.x + f.w + 0.22, f.y + f.d + 0.22, 0), P(f.x - 0.04, f.y + f.d + 0.22, 0)], true);
    sh.fillStyle(0x5a4030, 0.10).fillPoints([P(f.x, f.y, 0), P(f.x + f.w + 0.08, f.y, 0), P(f.x + f.w + 0.08, f.y + f.d + 0.08, 0), P(f.x, f.y + f.d + 0.08, 0)], true);
    const custom = ['hook', 'cattower', 'table', 'sofa', 'hanger', 'wallshelf'].includes(kind);
    if (!custom) prism(A, B, C, D, f.h, f.color);
    if (!f.soft && !custom) { // 木目
      const X = f.x + f.w, Y = f.y + f.d;
      for (let k = 1; k <= Math.floor(f.h / 9); k++) {
        const z = k * 9 + ((k * 7) % 5) - 2;
        if (z >= f.h - 2) break;
        const y0 = f.y + ((k * 0.37) % 0.4) * f.d, y1 = Math.min(Y, y0 + f.d * 0.55);
        g.lineStyle(1, shade(f.color, 0.5), 0.12).lineBetween(P(X, y0, z).x, P(X, y0, z).y, P(X, y1, z + 1).x, P(X, y1, z + 1).y);
        const x0 = f.x + ((k * 0.29) % 0.5) * f.w, x1 = Math.min(X, x0 + f.w * 0.5);
        g.lineStyle(1, shade(f.color, 0.5), 0.10).lineBetween(P(x0, Y, z).x, P(x0, Y, z).y, P(x1, Y, z + 1).x, P(x1, Y, z + 1).y);
      }
    }
    // 上のふちのハイライト
    if (!custom) g.lineStyle(1.2, 0xffffff, 0.45).strokePoints([up(D, f.h), up(C, f.h), up(B, f.h)], false);
    const X1 = f.x + f.w, Y1 = f.y + f.d;
    if (kind === 'hook') { // 壁のフック掛け（右の壁）
      const z0 = f.z0 || 62;
      boxZ(g, f.x, 0, X1, 0.12, z0, 10, f.color, { right: 0.8 });
      const n = Math.max(2, Math.round(f.w / 0.45));
      for (let k = 0; k < n; k++) { const px = f.x + (k + 0.5) * f.w / n; boxZ(g, px - 0.04, 0.12, px + 0.04, 0.3, z0 + 2, 4, 0x8a6a48, { right: 0.9 }); }
    }
    if (kind === 'hanger') { // ハンガーラック（左の壁ぞい）：台・2本の柱・上の棒
      boxZ(g, f.x, f.y, X1, Y1, 0, 5, f.color);
      const cx = f.x + f.w / 2;
      [f.y + 0.08, Y1 - 0.12].forEach((py) => boxZ(g, cx - 0.04, py, cx + 0.04, py + 0.04, 5, f.h - 5, shade(f.color, 0.9)));
      boxZ(g, cx - 0.03, f.y + 0.05, cx + 0.03, Y1 - 0.05, f.h - 4, 4, shade(f.color, 1.05));
      f.slotsAuto = f.slotsAuto || [];
    }
    if (kind === 'wallshelf') { // 壁の棚（右の壁）
      const z0 = f.z0 || 84;
      boxZ(g, f.x, 0, X1, f.d, z0, 5, f.color);
      [f.x + 0.15, X1 - 0.2].forEach((px) => boxZ(g, px, 0, px + 0.05, f.d * 0.7, z0 - 12, 12, shade(f.color, 0.85)));
    }
    if (kind === 'cattower') { // キャットタワー：台・柱・てっぺんの台
      boxZ(g, f.x, f.y, X1, Y1, 0, 8, f.color);
      const cx = f.x + f.w / 2, cy = f.y + f.d / 2;
      boxZ(g, cx - 0.13, cy - 0.13, cx + 0.13, cy + 0.13, 8, f.h - 14, 0xd8c39d, { left: 0.9, right: 0.75 });
      for (let z = 14; z < f.h - 10; z += 6) { const q0 = P(cx + 0.13, cy - 0.13, z), q1 = P(cx + 0.13, cy + 0.13, z + 2); g.lineStyle(1, 0xb8a27c, 0.7).lineBetween(q0.x, q0.y, q1.x, q1.y); }
      boxZ(g, f.x + 0.05, f.y + 0.05, X1 - 0.05, Y1 - 0.05, f.h - 6, 6, f.color);
      const m = P(cx, cy, f.h); g.fillStyle(0xf7f1e6).fillEllipse(m.x, m.y, TW * 0.55, TH * 0.5);
    }
    if (kind === 'table') { // 低いテーブル：脚と天板
      [[f.x + 0.06, f.y + 0.06], [X1 - 0.16, f.y + 0.06], [X1 - 0.16, Y1 - 0.16], [f.x + 0.06, Y1 - 0.16]].forEach(([lx, ly]) => boxZ(g, lx, ly, lx + 0.1, ly + 0.1, 0, f.h - 5, shade(f.color, 0.85)));
      boxZ(g, f.x, f.y, X1, Y1, f.h - 5, 5, f.color);
    }
    if (kind === 'sofa') { // ソファ（左の壁ぞい）：座面・背もたれ・ひじかけ
      boxZ(g, f.x, f.y, X1, Y1, 0, f.h, f.color);
      boxZ(g, f.x, f.y, f.x + 0.28, Y1, f.h, 22, shade(f.color, 0.95));
      boxZ(g, f.x, f.y, X1, f.y + 0.25, f.h, 10, shade(f.color, 0.92));
      boxZ(g, f.x, Y1 - 0.25, X1, Y1, f.h, 10, shade(f.color, 0.92));
    }
    if (kind === 'tvboard') { // テレビ台の上のテレビ（右の壁ぞい。画面は部屋のほうを向く）
      const x0 = f.x + 0.45, x1 = X1 - 0.45, y0 = f.y + 0.08, y1 = f.y + 0.2;
      boxZ(g, (x0 + x1) / 2 - 0.12, y0, (x0 + x1) / 2 + 0.12, y1 + 0.1, f.h, 6, 0x3a3a40);
      boxZ(g, x0, y0, x1, y1, f.h + 6, 52, 0x3a3a40, { left: 1.0, top: 1.2 });
      g.fillStyle(0x24262c).fillPoints([P(x0 + 0.06, y1, f.h + 10), P(x1 - 0.06, y1, f.h + 10), P(x1 - 0.06, y1, f.h + 54), P(x0 + 0.06, y1, f.h + 54)], true);
      const r0 = P(x0 + 0.3, y1, f.h + 50), r1 = P(x0 + 0.6, y1, f.h + 30);
      g.lineStyle(2, 0xffffff, 0.08).lineBetween(r0.x, r0.y, r1.x, r1.y);
    }
    g.lineStyle(1.5, shade(f.color, 0.55), 0.5);
    if (f.open) { // 本棚の開いた面（中は暗く）
      const X = f.x + f.w, yA = f.y + 0.1, yB = f.y + f.d - 0.1;
      g.fillStyle(shade(f.color, 0.42)).fillPoints([P(X, yA, 6), P(X, yB, 6), P(X, yB, f.h - 6), P(X, yA, f.h - 6)], true);
    }
    if (kind === 'desk') {
      g.lineBetween(D.x, D.y - f.h * 0.55, C.x, C.y - f.h * 0.55);
    }
    if (kind === 'bed') { // 枕と掛け布団
      const pa = iso(f.x + 0.2, f.y + 0.15), pb = iso(f.x + f.w - 0.2, f.y + 0.15), pc = iso(f.x + f.w - 0.2, f.y + 0.75), pd = iso(f.x + 0.2, f.y + 0.75);
      [pa, pb, pc, pd].forEach((p) => { p.y -= f.h; });
      prism(pa, pb, pc, pd, 8, 0xffffff);
      const ba = iso(f.x, f.y + 1.0), bb = iso(f.x + f.w, f.y + 1.0);
      g.fillStyle(0xe59aa6).fillPoints([up(ba, f.h + 2), up(bb, f.h + 2), up(C, f.h + 2), up(D, f.h + 2)], true);
    }
    if (kind === 'catbed') {
      const m = iso(f.x + f.w / 2, f.y + f.d / 2);
      g.fillStyle(0xf7f1e6).fillEllipse(m.x, m.y - f.h - 1, TW * 0.7, TH * 0.6);
    }
    // 重なり順：家具の左右の角（B・D）の低いほう。これより手前の床にいるものは家具の前に描く
    const DB = Math.max(B.y, D.y);
    const c = this.add.container(0, 0, [g]).setDepth(DB);
    const extra = {};
    if (f.mode === 'books') {
      // 本棚の中：段ごとのレイヤーを重ね、開口部の形で切り抜く（本が棚からはみ出して見えないように）
      const X = f.x + f.w, x0 = f.x + 0.06, yA = f.y + 0.1, yB = f.y + f.d - 0.1;
      const zb = [6, f.h * 0.36, f.h * 0.7];
      const board = (z) => {
        const bg = this.add.graphics();
        bg.fillStyle(shade(f.color, 0.9)).fillPoints([P(x0, yA, z), P(X, yA, z), P(X, yB, z), P(x0, yB, z)], true);
        bg.fillStyle(shade(f.color, 0.75)).fillPoints([P(X, yA, z - 3), P(X, yB, z - 3), P(X, yB, z), P(X, yA, z)], true);
        return bg;
      };
      const comps = [0, 1, 2].map(() => this.add.container(0, 0));
      const inner = this.add.container(0, 0, [board(zb[0]), comps[0], board(zb[1]), comps[1], board(zb[2]), comps[2]]).setDepth(DB + 0.4);
      const mg = this.make.graphics({ add: false });
      mg.fillStyle(0xffffff).fillPoints([P(X, yA, 3), P(X, yB, 3), P(X, yB, f.h - 6), P(X, yA, f.h - 6)], true);
      inner.setMask(mg.createGeometryMask());
      extra.shelf = { X, x0, yA, yB, zb, comps };
      // 元からある本（中段）と、上段に寝かせた本
      const cols = [0x9a7bb5, 0xc9a24a, 0x6c9a8b, 0xb5654d, 0x7a8fb0];
      const deco = this.add.graphics();
      cols.forEach((col, i) => this.drawBook(deco, f, extra.shelf, f.y + 0.28 + i * 0.13, zb[1], 20 + (i % 3) * 3, col));
      comps[1].add(deco);
      const deco2 = this.add.graphics();
      boxZ(deco2, x0 + 0.08, f.y + 1.2, X - 0.05, yB - 0.05, zb[2], 5, 0xd4c4a8, { right: 1.0 });
      boxZ(deco2, x0 + 0.1, f.y + 1.25, X - 0.08, yB - 0.1, zb[2] + 5, 4, 0x8fae9b, { right: 1.0 });
      comps[2].add(deco2);
      extra.nextBookY = f.y + 0.28;
      extra.parts = [inner, mg];
    }
    if (f.mode === 'drawer') { // 引き出し3段
      const X = f.x + f.w, y0 = f.y + 0.07, y1 = f.y + f.d - 0.07;
      g.lineStyle(1.5, shade(f.color, 0.5), 0.6);
      [1 / 3, 2 / 3].forEach((t) => g.lineBetween(P(X, f.y, f.h * t).x, P(X, f.y, f.h * t).y, P(X, f.y + f.d, f.h * t).x, P(X, f.y + f.d, f.h * t).y));
      g.fillStyle(0x7a5a3e);
      extra.drawers = [0, 1, 2].map((i) => {
        const z0 = f.h * i / 3 + 4, z1 = f.h * (i + 1) / 3 - 4;
        const m = P(X, (y0 + y1) / 2, (z0 + z1) / 2);
        g.fillCircle(m.x, m.y, 2.5);
        return { i, z0, z1, e: 0, contents: [], g: this.add.graphics().setDepth(DB + 0.5 + (2 - i) * 0.01) };
      });
      extra.parts = extra.drawers.map((d) => d.g);
    }
    if (f.mode === 'pile') { // ふたのない箱：中をのぞける
      g.fillStyle(shade(f.color, 0.45)).fillPoints([P(f.x + 0.07, f.y + 0.07, f.h), P(f.x + f.w - 0.07, f.y + 0.07, f.h), P(f.x + f.w - 0.07, f.y + f.d - 0.07, f.h), P(f.x + 0.07, f.y + f.d - 0.07, f.h)], true);
      const fg = this.add.graphics().setDepth(DB + 3);
      fg.fillStyle(shade(f.color, 0.86)).fillPoints([D, C, up(C, f.h), up(D, f.h)], true);
      fg.fillStyle(shade(f.color, 0.72)).fillPoints([B, C, up(C, f.h), up(B, f.h)], true);
      fg.lineStyle(2.5, 0xffffff, 0.85).lineBetween(D.x, D.y - f.h * 0.55, C.x, C.y - f.h * 0.55).lineBetween(B.x, B.y - f.h * 0.55, C.x, C.y - f.h * 0.55);
      extra.front = fg;
      extra.parts = [fg];
    }
    const pad = 14;
    const outline = [up(A, f.h), up(B, f.h), B, C, D, up(D, f.h)];
    const cx = outline.reduce((s, p) => s + p.x, 0) / 6, cy = outline.reduce((s, p) => s + p.y, 0) / 6;
    const big = outline.map((p) => { const dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy) || 1; return { x: p.x + dx / l * pad, y: p.y + dy / l * pad }; });
    const glow = this.add.graphics().setDepth(4000).setVisible(false);
    glow.lineStyle(3, 0xffffff, 0.9).strokePoints(outline, true);
    return { ...f, c, outline, poly: new Phaser.Geom.Polygon(big), glow, top: { x: cx, y: up(iso(f.x + f.w / 2, f.y + f.d / 2), f.h).y }, used: 0, ...extra, parts: [c, ...(extra.parts || [])] };
  }

  // ---------- 箱（開けると中から物が出てくる） ----------
  boxSpot(id) { const b = (this.stage.boxes || []).find((x) => x.id === id); return [b.x + b.w / 2, b.y + b.d / 2]; }

  makeBox(b) {
    const g = this.add.graphics();
    const A = iso(b.x, b.y), B = iso(b.x + b.w, b.y), C = iso(b.x + b.w, b.y + b.d), D = iso(b.x, b.y + b.d);
    const col = b.color || (b.kind === 'case' ? 0xd6e2e8 : 0xc9a06c);
    const sh = this.add.graphics().setDepth(-8);
    sh.fillStyle(0x5a4030, 0.12).fillPoints([P(b.x, b.y, 0), P(b.x + b.w + 0.1, b.y, 0), P(b.x + b.w + 0.1, b.y + b.d + 0.1, 0), P(b.x, b.y + b.d + 0.1, 0)], true);
    let img = null;
    if (hasArt(b.art)) {
      const key = 'art_' + b.art, bb = alphaBounds(this, key);
      const k = ((b.w + b.d) * TW / 2) / (bb.r - bb.l);
      img = this.add.image(D.x - bb.l * k, C.y - bb.b * k, key).setOrigin(0, 0).setScale(k);
    } else {
      boxZ(g, b.x, b.y, b.x + b.w, b.y + b.d, 0, b.h, col, { top: 1.1 });
      if (b.kind === 'case') { // 衣装ケース：ふたのふち
        g.lineStyle(2, 0xffffff, 0.8).lineBetween(D.x, D.y - b.h + 5, C.x, C.y - b.h + 5).lineBetween(C.x, C.y - b.h + 5, B.x, B.y - b.h + 5);
      } else { // 段ボール：ガムテープ
        const t0 = P(b.x, b.y + b.d / 2 - 0.08, b.h), t1 = P(b.x + b.w, b.y + b.d / 2 - 0.08, b.h), t2 = P(b.x + b.w, b.y + b.d / 2 + 0.08, b.h), t3 = P(b.x, b.y + b.d / 2 + 0.08, b.h);
        g.fillStyle(0xe8d3a8).fillPoints([t0, t1, t2, t3], true);
        g.fillStyle(0xe8d3a8).fillPoints([t1, t2, P(b.x + b.w, b.y + b.d / 2 + 0.08, b.h - 10), P(b.x + b.w, b.y + b.d / 2 - 0.08, b.h - 10)], true);
      }
    }
    const DB = Math.max(B.y, D.y);
    const c = this.add.container(0, 0, img ? [img] : [g]).setDepth(DB);
    let x0 = D.x, x1 = B.x, y0 = A.y - b.h - 6, y1 = C.y;
    if (img) { // 絵の箱：絵の見えている範囲ぜんぶをタップできるように（少し広めに）
      const bb = alphaBounds(this, 'art_' + b.art), k = img.scaleX;
      x0 = img.x + bb.l * k - 8; x1 = img.x + bb.r * k + 8; y0 = img.y + bb.t * k - 10; y1 = img.y + bb.b * k + 6;
    }
    c.setInteractive(new Phaser.Geom.Rectangle(x0, y0, x1 - x0, y1 - y0), Phaser.Geom.Rectangle.Contains);
    const box = { ...b, c, g, img, opened: false, top: { x: (x0 + x1) / 2, y: up(iso(b.x + b.w / 2, b.y + b.d / 2), b.h).y } };
    c.box = box;
    // タップで開けられることが分かるよう、ときどき小さくはねる
    box.hop = this.time.addEvent({ delay: 2600 + Math.random() * 900, loop: true, callback: () => {
      if (this.started && !box.opened) this.tweens.add({ targets: c, y: -4, duration: 120, yoyo: true, ease: 'Quad.out' });
    } });
    // タップで開ける。指が少し動いても（22px以内なら）開ける（少しの指のぶれで開かないのを防ぐ）
    c.on('pointerdown', (p) => { box.downAt = { x: p.x, y: p.y }; });
    c.on('pointerup', (p) => {
      if (!this.started || box.opened || this.dragging || !box.downAt) return;
      if (Math.hypot(p.x - box.downAt.x, p.y - box.downAt.y) < 22 * DPR) this.openBox(box);
      box.downAt = null;
    });
    return box;
  }

  openBox(box) {
    box.opened = true;
    if (!this.restoring && this.rs && !this.rs.opened.includes(box.id)) this.rs.opened.push(box.id);
    box.hop.remove();
    Sound.play(box.kind === 'case' ? 'case_open' : 'box_open');
    if (hasArt(box.art + '_open')) box.img.setTexture('art_' + box.art + '_open');
    else { // ふたが開いた形（中を暗く）
      box.g.fillStyle(0x3a2a1c, 0.55).fillPoints([P(box.x + 0.06, box.y + 0.06, box.h), P(box.x + box.w - 0.06, box.y + 0.06, box.h), P(box.x + box.w - 0.06, box.y + box.d - 0.06, box.h), P(box.x + 0.06, box.y + box.d - 0.06, box.h)], true);
    }
    this.tweens.add({ targets: box.c, y: -6, duration: 110, yoyo: true, ease: 'Quad.out' });
    const inBox = this.items.filter((it) => it.box === box.id && !it.done);
    const taken = this.items.filter((it) => !it.box || it.out).map((it) => [it.tx, it.ty]);
    inBox.forEach((it, i) => {
      const spot = this.freeSpotNear(box.x + box.w / 2, box.y + box.d / 2, taken);
      taken.push(spot);
      it.out = true; it.tx = spot[0]; it.ty = spot[1];
      const p = iso(spot[0], spot[1]);
      const c = it.c;
      c.setPosition(box.top.x, box.top.y).setScale(0.3).setVisible(true).setDepth(6000);
      this.time.delayedCall(120 + i * 110, () => {
        Sound.play('pick', 0.6);
        const mid = { x: (box.top.x + p.x) / 2, y: Math.min(box.top.y, p.y) - 46 };
        const o = { t: 0 };
        this.tweens.add({ targets: o, t: 1, duration: 420, ease: 'Sine.out',
          onUpdate: () => { // 放物線でふわっと出てくる
            const u = o.t, a = (1 - u) * (1 - u), bq = 2 * (1 - u) * u, cq = u * u;
            c.setPosition(a * box.top.x + bq * mid.x + cq * p.x, a * box.top.y + bq * mid.y + cq * p.y).setScale(0.3 + 0.7 * u);
          },
          onComplete: () => { c.setDepth(p.y + 1); c.setInteractive(); Sound.play('drop_floor', 0.6); } });
      });
    });
    // 空になった箱はたたんで片付く
    this.time.delayedCall(700 + inBox.length * 110, () => {
      Sound.play(box.kind === 'case' ? 'case_close' : 'box_fold');
      this.tweens.add({ targets: box.c, alpha: 0, y: '+=8', duration: 420, ease: 'Quad.in', onComplete: () => box.c.destroy() });
      this.sparkle(box.top.x, box.top.y);
    });
  }

  // 箱のまわりで、家具・ほかの箱・物とかさならない床の場所
  freeSpotNear(cx, cy, taken) {
    const F = this.stage.furniture.concat((this.stage.boxes || []).filter((b) => !this.boxes.find((x) => x.id === b.id && x.opened && x.c.alpha < 0.5)));
    for (let tries = 0; tries < 300; tries++) {
      const r = 0.8 + (tries / 300) * 2.6, a = Math.random() * Math.PI * 2;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (x < 0.6 || y < 0.6 || !this.onFloor(x, y)) continue;
      if (F.some((f) => f.kind !== 'hook' && !f.wall && x > f.x - 0.3 && x < f.x + f.w + 0.4 && y > f.y - 0.3 && y < f.y + f.d + 0.4)) continue;
      if (taken.some((q) => q[0] != null && Math.hypot(q[0] - x, q[1] - y) < 0.7)) continue;
      // 床に出ている物とも重ねない（はじめのうちは広めにあける）
      const gap = tries < 150 ? 0.6 : 0.35;
      if (this.items.some((o) => !o.done && (!o.box || o.out) && o.tx != null && Math.hypot(o.tx - x, o.ty - y) < gap)) continue;
      if (this.hiddenAt(x, y)) continue;
      return [x, y];
    }
    return [cx + 1, cy + 1];
  }

  // 床の (x, y) に置いた物が、手前の家具の絵に隠れて見えなくなるか（絵の透明でない所で調べる）
  hiddenAt(x, y) {
    const p = iso(x, y), pts = [[0, -8], [0, -22], [-12, -15], [12, -15], [0, -34]];
    return (this.furniture || []).some((f) => {
      if (!f.isArt || f.c.depth <= p.y + 1) return false;
      return pts.filter(([dx, dy]) => artOpaqueAt(this, f, p.x + dx, p.y + dy)).length >= 3;
    });
  }

  // 床の (x, y) が、物を置ける床の上か（絵の床があればその少し内側）
  onFloor(x, y) {
    const p = iso(x, y);
    if (this.floorIn) return Phaser.Geom.Polygon.Contains(this.floorIn, p.x, p.y);
    return x < RW - 0.4 && y < RD - 0.4;
  }

  // 「透かす」：家具と飾りを半透明にして、うしろに隠れた物を見えるようにする
  setSeeThrough(on) {
    this.seeThrough = on;
    const a = on ? 0.28 : 1;
    this.furniture.forEach((f) => f.c.setAlpha(a));
    (this.decorImgs || []).forEach((im) => im.setAlpha(a));
    $('btnSee').classList.toggle('on', on);
  }

  // 右の壁のコルクボード（絵がまだ無いときの、手描きの仮の見た目）。x〜x+w、高さ z0〜z0+h の壁の面
  makeBoard(f) {
    // side 'L'：左の壁（y にそって f.y〜f.y+f.d）、無ければ右の壁（x にそって f.x〜f.x+f.w）
    const L = f.side === 'L';
    const q = L ? (t, z) => P(0.02, t, z) : (t, z) => P(t, 0.02, z);
    if (L) f = { ...f, x: f.y, w: f.d, _y: f.y }; // 下の計算を共通にするため、左の壁では y を x として使う
    const o = [q(f.x, f.z0 + f.h), q(f.x + f.w, f.z0 + f.h), q(f.x + f.w, f.z0), q(f.x, f.z0)];
    const g = this.add.graphics();
    g.fillStyle(0xb98d5e).fillPoints(o, true); // わく
    const i = 0.07, ih = 5;
    g.fillStyle(0xd6aa74).fillPoints([q(f.x + i, f.z0 + f.h - ih), q(f.x + f.w - i, f.z0 + f.h - ih), q(f.x + f.w - i, f.z0 + ih), q(f.x + i, f.z0 + ih)], true); // コルク
    [[0.25, 0.75], [0.7, 0.3]].forEach(([u, v]) => { const p = q(f.x + f.w * u, f.z0 + f.h * v); g.fillStyle(0xe06060).fillCircle(p.x, p.y, 2); });
    const c = this.add.container(0, 0, [g]).setDepth(-5);
    const cx = o.reduce((a, p) => a + p.x, 0) / 4, cy = o.reduce((a, p) => a + p.y, 0) / 4, pad = 12;
    const big = o.map((p) => { const dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy) || 1; return { x: p.x + dx / l * pad, y: p.y + dy / l * pad }; });
    const glow = this.add.graphics().setDepth(4000).setVisible(false);
    glow.lineStyle(3, 0xffffff, 0.9).strokePoints(o, true);
    const ff = L ? { ...f, x: 0, y: f._y, w: 0.1, d: f.w } : f;
    return { ...ff, c, outline: o, poly: new Phaser.Geom.Polygon(big), glow, top: { x: cx, y: cy - 10 }, used: 0, parts: [c] };
  }

  // 壁に貼る：絵を壁の面に合わせて斜めにゆがめて貼る（右の壁 dir=1）
  pinToWall(item, f, p) {
    const sk = skewHang(this, 'art_' + item.img, f.side === 'L' ? -1 : 1, false);
    const t = item.t;
    t.setTexture(sk.key).setOrigin(0.5, 0.5).setAngle(0).setPosition(0, 0);
    t.setScale((f.pinW || 40) / sk.w0);
    item.shadow.setVisible(false);
    item.c.setScale(1);
    return p;
  }

  // ---------- 絵の家具 ----------
  // 絵の透明でない範囲から、家具の置き場所（床の四角）の幅に合わせて縮め、いちばん下を床の手前の角にそろえる
  // flip：左の壁ぞいの家具は、右の壁向きに描いた絵を左右反転して使う
  makeArtFurniture(f) {
    const key = 'art_' + f.art, b0 = alphaBounds(this, key), tw = this.textures.get(key).getSourceImage().width;
    const b = f.flip ? { l: tw - b0.r, r: tw - b0.l, t: b0.t, b: b0.b } : b0;
    const B = iso(f.x + f.w, f.y), C = iso(f.x + f.w, f.y + f.d), D = iso(f.x, f.y + f.d);
    const k = ((f.w + f.d) * TW / 2) / (b.r - b.l) * (f.artScale || 1);
    // 壁に掛ける家具（z0）は、その高さまで持ち上げる
    const ox = D.x - b.l * k + (f.artDx || 0), oy = C.y - b.b * k + (f.artDy || 0) - (f.z0 && f.wall ? f.z0 : 0);
    const img = this.add.image(ox, oy, key).setOrigin(0, 0).setScale(k).setFlipX(!!f.flip);
    // 床の影
    const sh = this.add.graphics().setDepth(-8);
    sh.fillStyle(0x5a4030, 0.10).fillPoints([P(f.x, f.y, 0), P(f.x + f.w + 0.1, f.y, 0), P(f.x + f.w + 0.1, f.y + f.d + 0.1, 0), P(f.x, f.y + f.d + 0.1, 0)], true);
    if (f.kind === 'hook' || f.wall) sh.setVisible(false);
    const DB = Math.max(B.y, D.y);
    const c = this.add.container(0, 0, [img]).setDepth(DB);
    const x0 = ox + b.l * k, x1 = ox + b.r * k, y0 = oy + b.t * k, y1 = oy + b.b * k;
    const outline = [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
    const pad = 10;
    const big = [{ x: x0 - pad, y: y0 - pad }, { x: x1 + pad, y: y0 - pad }, { x: x1 + pad, y: y1 + pad }, { x: x0 - pad, y: y1 + pad }];
    const glow = this.add.image(ox, oy, key).setOrigin(0, 0).setScale(k).setFlipX(!!f.flip).setDepth(DB + 0.05)
      .setTintFill(0xffffff).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    const glowObj = { setVisible: (v) => { this.tweens.killTweensOf(glow); glow.setAlpha(v ? 0.18 : 0); return glowObj; } };
    const artMap = { ox, oy, k, b0, tw, flip: !!f.flip };
    return { ...f, isArt: true, img, k, artMap, c, outline, poly: new Phaser.Geom.Polygon(big), glow: glowObj, glowImg: glow,
      top: { x: (x0 + x1) / 2, y: y0 + (y1 - y0) * (f.topAt || 0.18) }, used: 0, parts: [c, glow] };
  }

  // 「開いた絵」（art_<名前>_open）があれば切り替える
  artOpen(f, open) {
    const ok = 'art_' + f.art + '_open';
    if (!this.textures.exists(ok)) return;
    const was = f.img.texture.key === ok;
    if (open === was) return;
    f.img.setTexture(open ? ok : 'art_' + f.art);
    Sound.play(open ? 'drawer_open' : 'drawer_close', 0.8);
  }

  placeArtInside(item, f) { // 引き出し・クローゼットなど：中へしまう
    this.artOpen(f, true);
    const t = f.top;
    this.tweens.add({ targets: item.c, x: t.x, y: t.y + 18, scale: 0.4, alpha: 0, duration: 260, ease: 'Quad.in',
      onComplete: () => {
        item.c.setVisible(false); Sound.play(putSnd(item, f)); this.sparkle(t.x, t.y + 10);
        this.time.delayedCall(450, () => { if (this.artOpenF !== f) this.artOpen(f, false); this.bounce(f); });
      } });
    this.countDown();
  }

  // おもちゃ箱：中へ入れる。入った数に合わせて箱の絵が「半分」「いっぱい」になり、全部入るとふたが閉まる
  placeFill(item, f) {
    const t = f.top, total = this.items.filter((i) => i.to === f.id).length;
    f.filled = (f.filled || 0) + 1;
    const r = f.filled / total;
    this.tweens.add({ targets: item.c, x: t.x, y: t.y + 10, scale: 0.35, alpha: 0, duration: 280, ease: 'Quad.in',
      onComplete: () => {
        item.c.setVisible(false); Sound.play(putSnd(item, f)); this.sparkle(t.x, t.y + 6);
        // 絵の名前：fillArt があればそれ（例：衣装ケース）、無ければ <家具の絵>_half／_full／_closed
        const fa = f.fillArt || { half: f.art + '_half', full: f.art + '_full', closed: f.art + '_closed' };
        const key = r >= 0.75 ? fa.full : r >= 0.3 ? fa.half : null;
        if (key && this.textures.exists('art_' + key)) f.img.setTexture('art_' + key);
        this.bounce(f);
        if (r >= 1 && this.textures.exists('art_' + fa.closed)) {
          this.time.delayedCall(550, () => { f.img.setTexture('art_' + fa.closed); Sound.play(lidSnd(f), 0.9); this.bounce(f); this.sparkle(t.x, t.y); });
        }
      } });
    this.countDown();
  }

  placeArtPile(item, f) { // おもちゃ箱・かご：上から入れて、少しのぞく
    const n = f.used++;
    const jx = [0, -14, 12, -5, 8, -10, 4][n % 7], jy = [0, 4, -3, -5, 5, 2, -2][n % 7];
    const p = { x: f.top.x + jx, y: f.top.y + 14 + jy - Math.min(n, 5) * 1.5 };
    item.c.setDepth(f.c.depth + 0.5 + n * 0.01);
    item.t.setAngle(Phaser.Math.Between(-15, 15));
    this.tweens.add({ targets: item.c, x: p.x, y: p.y - 26, scale: f.placeScale || 0.55, duration: 180, ease: 'Quad.out',
      onComplete: () => this.tweens.add({ targets: item.c, y: p.y, duration: 160, ease: 'Bounce.out',
        onComplete: () => { f.parts.push(item.c); Sound.play(putSnd(item, f)); this.bounce(f); this.sparkle(p.x, p.y - 10); } }) });
    this.countDown();
  }

  furnitureAt(x, y, prefer) {
    // 重なっているときは、正解の家具→手前の家具の順で優先（取り違えでイライラさせない）
    const hits = this.furniture.filter((f) => Phaser.Geom.Polygon.Contains(f.poly, x, y));
    const pf = [].concat(prefer || []);
    if (pf.length && hits.some((f) => pf.includes(f.id))) return hits.find((f) => pf.includes(f.id));
    hits.sort((a, b) => b.c.depth - a.c.depth);
    return hits[0] || null;
  }

  // ---------- 物 ----------
  makeItem(it, pos) {
    const p = iso(pos[0] + (Math.random() - 0.5) * 0.2, pos[1] + (Math.random() - 0.5) * 0.2);
    it = { ...it, tx: pos[0], ty: pos[1] };
    const shadow = this.add.ellipse(0, 2, 30, 10, 0x6b5440, 0.18);
    let t;
    if (hasArt(it.img)) { // 生成した絵
      t = this.add.image(0, 0, 'art_' + it.img).setOrigin(0.5, 0.85);
      t.setScale((it.size || 44) / Math.max(t.width, t.height));
      t.setAngle(Phaser.Math.Between(-8, 8));
    } else { // 仮の絵（絵文字）
      t = this.add.text(0, 0, it.e, { fontSize: '30px', padding: { top: 6, bottom: 2 } }).setOrigin(0.5, 0.9);
      t.setAngle(Phaser.Math.Between(-25, 25));
    }
    const c = this.add.container(p.x, p.y, [shadow, t]).setDepth(p.y + 1);
    c.setSize(46, 46);
    c.setInteractive(new Phaser.Geom.Rectangle(0, -15, 46, 46), Phaser.Geom.Rectangle.Contains);
    const item = { ...it, c, t, shadow, done: false };
    c.item = item;
    if (it.box) { c.setVisible(false); c.disableInteractive(); } // 箱の中：開けるまで見えない
    if (it.memory) {
      // 思い出の品は、ほんのり光らせて、ときどききらっとさせる（ふつうの物と見分けやすく）
      this.tweens.add({ targets: t, scale: t.scale * 1.08, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      if (t.preFX) {
        const gl = t.preFX.addGlow(0xffe9a8, 3, 0, false, 0.1, 10);
        this.tweens.add({ targets: gl, outerStrength: 7, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      this.time.addEvent({ delay: 2600, loop: true, callback: () => {
        if (item.done || !c.visible) return;
        const st = this.add.text(c.x + Phaser.Math.Between(-16, 16), c.y - Phaser.Math.Between(12, 34), '✦', { fontSize: '13px', color: '#fff3b8' })
          .setOrigin(0.5).setDepth(c.depth + 1).setScale(0.2).setAlpha(0); // 音なしの小さなきらめき
        this.tweens.add({ targets: st, scale: 1, alpha: 1, angle: 45, duration: 380, yoyo: true, ease: 'Sine.out', onComplete: () => st.destroy() });
      } });
      c.on('pointerup', () => { if (this.started && !item.done) this.openMemory(item); });
    } else {
      this.input.setDraggable(c);
    }
    return item;
  }

  setupDrag() {
    const LIFT = 34; // 指で隠れないよう少し上に持ち上げる
    this.input.on('dragstart', (p, c) => {
      if (!this.started || c.item.done) return;
      this.lastAct = this.time.now;
      this.tweens.killTweensOf(c); // ヒントでぴょんと動いている途中でも、つかんだら止める
      if (this.holdHint) this.holdHint.remove();
      this.holdHint = this.time.delayedCall(HOLD_HINT, () => { if (this.dragging === c && !c.item.memory) this.pointTo(c.item.to); }); // 持ったまま迷っていたら、しまう場所を光らせる
      this.wasDrag = true;
      this.dragging = c;
      c.from = { x: c.x, y: c.y };
      c.setDepth(5000);
      c.item.t.setAngle(0);
      this.tweens.add({ targets: c, scale: 1.15, duration: 120 });
      c.item.shadow.setPosition(0, LIFT * 0.4).setAlpha(0.6);
      Sound.play(pickSnd(c.item));
      this.hint.setAlpha(0);
      this.showHeld();
    });
    this.input.on('drag', (p, c) => {
      if (!this.started || c.item.done) return;
      if (this.pinch) return;
      const w = this.wp(p);
      c.setPosition(w.x, w.y - LIFT);
      this.setHover(this.furnitureAt(c.x, c.y, [c.item.to, ...(c.item.alt || [])]), c.item);
      this.showHeld();
    });
    this.input.on('dragend', (p, c) => {
      this.dragging = null;
      if (this.holdHint) { this.holdHint.remove(); this.holdHint = null; }
      if (!this.started || c.item.done) return;
      const f = this.furnitureAt(c.x, c.y, [c.item.to, ...(c.item.alt || [])]);
      if (f && f.id === c.item.to && f.preview) { c.item.drawer = f.preview; f.preview = null; } // 開いた引き出しはそのまま使う
      this.setHover(null);
      this.heldLabel.setAlpha(0);
      c.item.shadow.setPosition(0, 2).setAlpha(1);
      // もう1つの正解（alt）に置いたときは、そこをしまう場所にする（例：ギターケースはフックでもギタースタンドでもよい）
      if (f && f.id !== c.item.to && (c.item.alt || []).includes(f.id)) {
        c.item.to = f.id;
        if (c.item.altSpot && c.item.altSpot[f.id] != null) c.item.spot = c.item.altSpot[f.id]; // そこで置く位置
      }
      if (f && f.id === c.item.to) return this.place(c.item, f);
      this.tweens.add({ targets: c, scale: 1, duration: 120 });
      if (f) { // 違う場所
        Sound.wrong();
        this.tweens.add({ targets: f.parts, x: '+=4', duration: 50, yoyo: true, repeat: 2 });
        this.tweens.add({ targets: c, x: c.from.x, y: c.from.y, duration: 380, ease: 'Back.out', onComplete: () => c.setDepth(c.y + 1) });
        this.say(`${f.name}じゃないみたい`);
      } else if (Phaser.Geom.Polygon.Contains(this.floorPoly, c.x, c.y)) {
        Sound.play(dropSnd(c.item)); c.setDepth(c.y + 1);
      } else {
        this.tweens.add({ targets: c, x: c.from.x, y: c.from.y, duration: 300, ease: 'Quad.out', onComplete: () => c.setDepth(c.y + 1) });
      }
    });
  }

  setHover(f, item) {
    if (this.hover === f) return;
    if (this.hover) {
      this.hover.glow.setVisible(false);
      if (this.hover.preview) { this.moveDrawer(this.hover, this.hover.preview, 0, 160); this.hover.preview = null; }
    }
    this.hover = f;
    if (this.artOpenF && this.artOpenF !== f) { this.artOpen(this.artOpenF, false); this.artOpenF = null; }
    // 服を持ってタンスに近づくと引き出しが開く（絵の家具は「開いた絵」に切り替え）
    if (f && f.isArt && (f.mode === 'drawer' || (item && item.inDrawer)) && item && item.to === f.id) { this.artOpen(f, true); this.artOpenF = f; }
    if (f && !f.isArt && f.mode === 'drawer' && item && item.to === f.id) {
      f.preview = this.pickDrawer(f, item);
      this.moveDrawer(f, f.preview, 0.42, 180);
    }
    if (f) f.glow.setVisible(true);
    this.showHeld();
  }

  // 部屋の中の位置 → 画面の位置（画面表示のシーンの座標）
  toScreen(x, y) { const c = this.cameras.main; return { x: (x - c.scrollX) * c.zoom / DPR, y: (y - c.scrollY) * c.zoom / DPR }; }

  // 持っている物の名前を、部屋の下の決まった場所に出す
  showHeld() {
    const c = this.dragging, L = this.heldLabel;
    if (!L) return;
    this.tweens.killTweensOf(L);
    if (!c) { if (!this.lineUntil || this.time.now > this.lineUntil) L.setAlpha(0); return; }
    this.lineUntil = 0;
    L.setText(itemName(c.item)).setAlpha(1);
  }

  // 収納先の名前を、家具の上に出す（hold: カーソルを合わせているあいだ出しっぱなし）
  showFurnName(f, hold) {
    const T = this.furnTag;
    if (!T) return;
    if (!f || !f.name) { if (hold && this.furnTagF) { this.tweens.killTweensOf(T); T.setAlpha(0); this.furnTagF = null; } return; }
    if (hold && this.furnTagF === f) return;
    this.furnTagF = hold ? f : null;
    const pts = f.poly.points;
    const x = pts.reduce((a, q) => a + q.x, 0) / pts.length, y = Math.min(...pts.map((q) => q.y));
    this.tweens.killTweensOf(T);
    T.setText(f.name).setPosition(x, y - 4).setScale(1 / this.cameras.main.zoom).setAlpha(1);
    if (!hold) this.tweens.add({ targets: T, alpha: 0, delay: 1400, duration: 400 });
  }

  // 置いたときのひとこと（item.line）。持っている物の名前と同じ場所に、少しのあいだ出す
  sayLine(t) {
    const L = this.heldLabel;
    if (!L) return;
    this.tweens.killTweensOf(L);
    this.lineUntil = this.time.now + 3200;
    L.setText(t).setAlpha(1);
    this.tweens.add({ targets: L, alpha: 0, delay: 2800, duration: 500 });
  }

  place(item, f) {
    item.done = true;
    if (!this.restoring && this.rs) this.rs.log.push({ i: this.items.indexOf(item), to: f.id, spot: item.spot });
    if (item.line) this.sayLine(item.line);
    // どこに置いたかを覚えておく（endingIf でエンディングの文を変える）
    if (item.flag && window.__roomState) (window.__roomState.flags = window.__roomState.flags || {})[item.flag] = f.id;
    this.lastF = f;
    const c = item.c;
    c.disableInteractive();
    item.shadow.setVisible(false);
    if (f.isArt && f.mode === 'drawer') return this.placeArtInside(item, f);
    if (f.isArt && item.inDrawer && this.textures.exists('art_' + f.art + '_open')) return this.placeArtInside(item, f);
    if (f.isArt && f.mode === 'pile' && this.textures.exists('art_' + ((f.fillArt && f.fillArt.full) || f.art + '_full'))) return this.placeFill(item, f);
    if (f.isArt && f.mode === 'pile') return this.placeArtPile(item, f);
    if (f.isArt && f.hang && item.hang && item.t && item.t.setTexture && (f.hangN || 0) < f.hang.length) return this.placeHang(item, f);
    if (f.isArt && f.mode === 'books' && item.book && item.t && item.t.setTexture && this.textures.exists(`art_${item.img}_${item.book}`)) return this.placeShelfBook(item, f);
    if (f.mode === 'books' && !f.isArt) return this.placeBook(item, f);
    if (f.mode === 'drawer') return this.placeDrawer(item, f);
    if (f.mode === 'pile') return this.placePile(item, f);
    if (f.mode === 'inside') {
      this.tweens.add({ targets: c, x: f.top.x, y: f.top.y, scale: 0.2, alpha: 0, duration: 260, ease: 'Quad.in',
        onComplete: () => { this.bounce(f); this.sparkle(f.top.x, f.top.y); Sound.place(); } });
    } else {
      let p;
      if (f.isArt && f.uv) { // 絵の家具：絵の中の位置（割合）で置く
        if (item.spot != null) { // 決まった場所に重ねて置く（スケッチブックの上に折り紙、など）
          f.spotN = f.spotN || {}; const k = f.spotN[item.spot] = (f.spotN[item.spot] || 0) + 1;
          const u = f.uv[item.spot]; p = uvToWorld(f, u[0], u[1]); p.y -= (k - 1) * 4;
        } else {
          const n = f.uvN = (f.uvN || 0) + 1;
          const u = f.uv[Math.min(n - 1, f.uv.length - 1)], extra = Math.max(0, n - f.uv.length) * 5;
          p = uvToWorld(f, u[0], u[1]); p.y -= extra;
        }
      } else {
        const s = f.slots[Math.min(f.used, f.slots.length - 1)];
        const extra = Math.max(0, f.used - f.slots.length + 1) * 6;
        p = up(iso(s[0], s[1]), s[2] + extra);
      }
      f.used++;
      c.setDepth(f.c.depth + 1 + f.used * 0.01);
      if (f.isArt) item.t.setAngle(0);
      if (f.pin && hasArt(item.img)) { // 壁に貼る物（コルクボードの絵など）
        this.pinToWall(item, f, p);
        this.tweens.add({ targets: c, x: p.x, y: p.y, duration: 240, ease: 'Back.out', onComplete: () => { this.sparkle(p.x, p.y); Sound.play(putSnd(item, f)); } });
        this.countDown();
        return;
      }
      if (f.pegs) { // フック：物の上のはしをフックに掛けて、下にたらす
        const hk = 'art_' + item.img + '_hang';
        if (this.textures.exists(hk) && item.t.setTexture) { // 掛けた姿の絵があれば使う（上着など）。高さは今の絵の1.2倍に
          const h0 = item.t.displayHeight; item.t.setTexture(hk).setAngle(0); item.t.setScale(h0 * 1.2 / item.t.height);
        }
        item.t.setOrigin(0.5, 0.08); item.shadow.setVisible(false);
      }
      this.tweens.add({ targets: c, x: p.x, y: p.y, scale: f.placeScale || 0.72, duration: 260, ease: 'Back.out',
        onComplete: () => { this.sparkle(p.x, p.y - 12); Sound.play(putSnd(item, f)); } });
      if (f.catRest) this.catTo(p, true); // ねこベッド・キャットタワーにおもちゃを置くと、ミケがそこへ行く
    }
    this.countDown();
  }

  // 本：本棚に立てる（book: 'face' 絵本は表紙を前に立てかける／'spine' ふつうの本は背表紙を前に立てる）
  placeShelfBook(item, f) {
    // 背表紙の本・絵本で置き場所の列を分ける（uvSpine：背表紙をすきまなく1列に／uvFace：表紙を前に）。無ければ uv を順に
    const L = (item.book === 'spine' && f.uvSpine) || (item.book === 'face' && f.uvFace) || f.uv;
    f.uvCnt = f.uvCnt || new Map();
    const n = (f.uvCnt.get(L) || 0) + 1; f.uvCnt.set(L, n);
    const u = L[Math.min(n - 1, L.length - 1)], p = uvToWorld(f, u[0], u[1]);
    const c = item.c, t = item.t, m = f.artMap;
    const bh = (f.bookH || 0.17) * (m.b0.b - m.b0.t) * m.k; // 本の高さ（棚の段の高さの8割くらい）
    this.tweens.add({ targets: c, x: p.x, y: p.y - 10, scale: 0.6, duration: 180, ease: 'Quad.in',
      onComplete: () => {
        t.setTexture(`art_${item.img}_${item.book}`).setOrigin(0.5, 0.95).setFlipX(!!f.flip).setAngle(0).setPosition(0, 0);
        t.setScale(bh / t.height);
        c.setPosition(p.x, p.y - 6).setScale(1).setDepth(f.c.depth + 1 + u[1] * 0.1 + u[0] * 0.01);
        this.tweens.add({ targets: c, y: p.y, duration: 160, ease: 'Bounce.out' });
        this.sparkle(p.x, p.y - bh * 0.6); Sound.play(putSnd(item, f));
      } });
    this.countDown();
  }

  // 服：ハンガーラックのハンガーに掛ける（掛けた姿の絵 <名前>_hang があればそれを使う）
  placeHang(item, f) {
    const n = f.hangN = (f.hangN || 0) + 1, u = f.hang[n - 1], p = uvToWorld(f, u[0], u[1]);
    const c = item.c, t = item.t, hk = 'art_' + item.img + '_hang', has = this.textures.exists(hk);
    const hw = (f.hangW || 150) * f.artMap.k; // ハンガーの幅（部屋の中の大きさ）
    this.tweens.add({ targets: c, x: p.x, y: p.y + hw * 0.6, scale: 0.6, duration: 200, ease: 'Quad.in',
      onComplete: () => {
        // 服はハンガーと同じ向き（ラックの棒と直角）の面にあるので、アイソメの斜めにゆがめた絵にして掛ける
        const sk = skewHang(this, has ? hk : 'art_' + item.img, f.flip ? 1 : -1, has);
        t.setTexture(sk.key).setOrigin(sk.u, sk.v).setFlipX(false);
        t.setScale(hw * (has ? 1.2 : 1.3) / sk.w0);
        // 絵の中のハンガーは首から先（手前）へ腕が長くのびているので、服を少しそちらへ寄せて腕をかくす
        t.setAngle(0).setPosition((f.flip ? 1 : -1) * hw * 0.1, hw * 0.04);
        c.setPosition(p.x, p.y).setScale(1).setDepth(f.c.depth + 0.5 + u[1]);
        this.tweens.add({ targets: t, angle: { from: f.flip ? -9 : 9, to: 0 }, duration: 900, ease: 'Elastic.out' });
        this.sparkle(p.x, p.y + hw * 0.4); Sound.play(putSnd(item, f));
      } });
    this.countDown();
  }

  drawBook(g, f, sh, y0, z, bh, col) {
    boxZ(g, sh.x0 + 0.08, y0, sh.X - 0.03, y0 + 0.11, z, bh, col, { right: 1.0, left: 0.8, top: 1.12 });
    const m = P(sh.X - 0.03, y0 + 0.055, z + bh * 0.5);
    g.lineStyle(1.2, 0xffffff, 0.6).lineBetween(m.x, m.y - bh * 0.25, m.x, m.y + bh * 0.15);
  }

  // 本：本棚の下段にまっすぐ立てて差し込む
  placeBook(item, f) {
    const sh = f.shelf, y0 = f.nextBookY, n = Math.round((y0 - f.y - 0.28) / 0.13);
    f.nextBookY += 0.13;
    const bh = [24, 21, 25, 22, 23][n % 5];
    const g = this.add.graphics();
    this.drawBook(g, f, sh, y0, sh.zb[0], bh, item.color);
    const sp = P(sh.X, y0 + 0.055, sh.zb[0] + bh * 0.5);
    const sx = 0.45 * TW / 2, sy = 0.45 * TH / 2;
    const anim = this.add.container(sx, sy, [g]).setDepth(f.c.depth + 0.6).setAlpha(0);
    this.tweens.add({ targets: item.c, x: sp.x + sx, y: sp.y + sy + 12, scale: 0.5, alpha: 0, duration: 200, ease: 'Quad.in',
      onComplete: () => {
        item.c.setVisible(false);
        anim.setAlpha(1);
        this.tweens.add({ targets: anim, x: 0, y: 0, duration: 220, ease: 'Quad.out',
          onComplete: () => {
            anim.remove(g); anim.destroy(); sh.comps[0].add(g); // 棚の中のレイヤーへ移す
            Sound.play('book_in'); this.sparkle(sp.x, sp.y - 10);
          } });
      } });
    this.countDown();
  }

  // 服：引き出しが開いて、たたんで入れて、閉まる
  pickDrawer(f, item) { return f.drawers[item.slot ?? 1]; }

  moveDrawer(f, d, e, dur, done) {
    this.tweens.killTweensOf(d);
    if (e > d.e + 0.1) Sound.play('drawer_open', 0.8);
    this.tweens.add({ targets: d, e, duration: dur, ease: e > d.e ? 'Back.out' : 'Quad.in',
      onUpdate: () => this.drawDrawer(f, d), onComplete: () => { this.drawDrawer(f, d); if (done) done(); } });
  }

  drawDrawer(f, d) {
    const g = d.g; g.clear();
    if (d.e < 0.02) return;
    const X = f.x + f.w, Xf = X + d.e, y0 = f.y + 0.07, y1 = f.y + f.d - 0.07, col = f.color;
    g.fillStyle(shade(col, 0.42)).fillPoints([P(X, y0, d.z1), P(Xf, y0, d.z1), P(Xf, y1, d.z1), P(X, y1, d.z1)], true);
    d.contents.forEach((cc, k) => { // たたんだ服
      const a = Math.max(X + 0.02, Xf - 0.4), b = Xf - 0.06;
      if (b - a < 0.04) return;
      const ya = y0 + 0.05 + (k % 3) * 0.28, yb = Math.min(y1 - 0.04, ya + 0.25);
      boxZ(g, a, ya, b, yb, d.z1 - 7 + Math.floor(k / 3) * 3, 4, cc, { top: 1.0, left: 0.85, right: 0.75 });
    });
    g.fillStyle(shade(col, 0.82)).fillPoints([P(X, y1, d.z0), P(Xf, y1, d.z0), P(Xf, y1, d.z1), P(X, y1, d.z1)], true);
    g.fillStyle(shade(col, 0.74)).fillPoints([P(Xf, y0, d.z0), P(Xf, y1, d.z0), P(Xf, y1, d.z1), P(Xf, y0, d.z1)], true);
    g.lineStyle(1.5, shade(col, 1.15), 0.9).strokePoints([P(Xf, y0, d.z1), P(Xf, y1, d.z1)], false);
    const m = P(Xf, (y0 + y1) / 2, (d.z0 + d.z1) / 2);
    g.fillStyle(0x7a5a3e).fillCircle(m.x, m.y, 2.5);
  }

  placeDrawer(item, f) {
    const d = item.drawer || this.pickDrawer(f, item);
    const go = () => {
      const p = P(f.x + f.w + 0.2, f.y + f.d / 2, d.z1);
      this.tweens.add({ targets: item.c, x: p.x, y: p.y + 6, scale: 0.45, alpha: 0, duration: 260, ease: 'Quad.in',
        onComplete: () => {
          item.c.setVisible(false);
          d.contents.push(item.color);
          this.drawDrawer(f, d);
          Sound.play(putSnd(item, f)); this.sparkle(p.x, p.y - 6);
          this.time.delayedCall(420, () => this.moveDrawer(f, d, 0, 200, () => { Sound.play('drawer_close'); this.bounce(f); }));
        } });
    };
    if (d.e < 0.4) this.moveDrawer(f, d, 0.42, 180, go); else go();
    this.countDown();
  }

  // おもちゃ箱：中に入れた物が少しのぞく
  placePile(item, f) {
    const n = f.used++;
    const jx = [0, -0.22, 0.2, -0.05, 0.15][n % 5], jy = [0, 0.18, -0.15, -0.2, 0.2][n % 5];
    const p = P(f.x + f.w / 2 + jx, f.y + f.d / 2 + jy, f.h);
    const ty = p.y + 16 - Math.min(n, 4) * 2;
    item.c.setDepth(f.c.depth + 1.5 + n * 0.01);
    item.t.setAngle(Phaser.Math.Between(-20, 20) * (hasArt(item.img) ? 0.4 : 1));
    this.tweens.add({ targets: item.c, x: p.x, y: ty - 26, scale: 0.62, duration: 180, ease: 'Quad.out',
      onComplete: () => this.tweens.add({ targets: item.c, y: ty, duration: 160, ease: 'Bounce.out',
        onComplete: () => { f.parts.push(item.c); Sound.play(putSnd(item, f)); this.bounce(f); this.sparkle(p.x, p.y - 14); } }) });
    this.countDown();
  }

  bounce(f) { this.tweens.add({ targets: f.parts, y: '-=4', duration: 90, yoyo: true, ease: 'Quad.out' }); }

  // キラッと光らせる。音は、しまう先がぜんぶ片付いたときだけ（ふだんは物ごとのしまう音を聞かせる）
  sparkle(x, y, withSound = false) {
    if (withSound) Sound.play('sparkle', 0.5);
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      const s = this.add.text(x, y, '✦', { fontSize: '12px', color: '#fff6c8' }).setOrigin(0.5).setDepth(6000);
      this.tweens.add({ targets: s, x: x + Math.cos(a) * 26, y: y + Math.sin(a) * 20 - 8, alpha: 0, scale: 0.4, duration: 520, ease: 'Quad.out', onComplete: () => s.destroy() });
    }
  }

  // ---------- 思い出の品 ----------
  openMemory(item) {
    Sound.play('memory_open');
    // 前のステージで残した物によって文章を変える（textIf: { img, yes, no }）
    if (item.textIf) item.text = Progress.kept().some((m) => m.img === item.textIf.img) ? item.textIf.yes : item.textIf.no;
    if (hasFile(item.img)) $('memIcon').innerHTML = `<img src="assets/art/${ART[item.img].file}" alt="" style="height:96px">`;
    else $('memIcon').textContent = item.e;
    $('memName').textContent = item.name;
    $('memText').textContent = item.text;
    // 捨てられない思い出の物（ユニーク品）は「手放す」を出さない。このあとのステージにもずっと出てくる
    $('memLet').style.display = item.unique ? 'none' : '';
    $('memKeep').textContent = item.unique ? 'ずっと大切にする' : '残す';
    $('memory').classList.add('show');
    const close = (keep) => {
      $('memory').classList.remove('show');
      $('memKeep').onclick = $('memLet').onclick = null;
      item.done = true;
      item.c.disableInteractive();
      this.tweens.killTweensOf(item.t);
      item.shadow.setVisible(false);
      if (keep) {
        Progress.keep(this.stage.id, item);
        const b = this.cameras.main.getWorldPoint(this.memBox.x * DPR, this.memBox.y * DPR);
        c2(this, item.c, b.x, b.y);
        this.say('おもいで箱にしまった');
      } else {
        this.tweens.add({ targets: item.c, y: item.c.y - 40, alpha: 0, duration: 1200, ease: 'Sine.out' });
        this.sparkle(item.c.x, item.c.y - 20);
        this.say('ありがとう、またね');
      }
      Sound.play(keep ? 'keep' : 'letgo');
      if (this.rs) this.rs.log.push({ i: this.items.indexOf(item), mem: true });
      this.countDown();
    };
    function c2(scene, c, x, y) {
      c.setDepth(6000);
      scene.tweens.add({ targets: c, x, y, scale: 0.3, alpha: 0.2, duration: 600, ease: 'Quad.in',
        onComplete: () => { c.setVisible(false); scene.tweens.add({ targets: scene.memBox, scale: 1.25, duration: 120, yoyo: true }); } });
    }
    $('memKeep').onclick = () => close(true);
    $('memLet').onclick = () => close(false);
  }

  // ---------- 猫（仮：三毛の子猫） ----------
  makeCat() {
    const g = this.add.graphics();
    g.fillStyle(0x6b5440, 0.18).fillEllipse(0, 1, 34, 9);
    g.lineStyle(4, 0xe8a25a).beginPath(); g.moveTo(-13, -10); g.lineTo(-20, -20); g.strokePath();
    g.fillStyle(0xfffaf2).fillEllipse(0, -9, 30, 17);
    g.fillStyle(0xe8a25a).fillEllipse(-6, -13, 12, 8);
    g.fillStyle(0x3b302a).fillEllipse(5, -8, 8, 6);
    g.fillStyle(0xfffaf2).fillCircle(13, -19, 9);
    g.fillStyle(0xe8a25a).fillTriangle(6, -24, 9, -33, 13, -26);
    g.fillStyle(0x3b302a).fillTriangle(15, -26, 19, -33, 21, -23);
    g.fillStyle(0x3b302a).fillCircle(11, -19, 1.4).fillCircle(17, -19, 1.4);
    g.fillStyle(0xf2a0a8).fillCircle(14, -16, 1.2);
    const p = iso(this.stage.catStart ? this.stage.catStart[0] : RW * 0.6, this.stage.catStart ? this.stage.catStart[1] : RD * 0.65);
    this.catKey = this.stage.cat || 'mike_kitten'; // ミケの成長（ステージごとの絵）
    if (hasArt(this.catKey)) { // 生成したミケ
      g.clear();
      g.fillStyle(0x6b5440, 0.16).fillEllipse(0, 1, 34, 9);
      this.catImg = this.add.image(0, 2, 'art_' + this.catKey).setOrigin(0.5, 1);
      this.catImg.setScale(48 / Math.max(this.catImg.width, this.catImg.height));
      this.cat = this.add.container(p.x, p.y, [g, this.catImg]).setDepth(p.y);
      this.catBody = this.catImg;
    } else {
      this.cat = this.add.container(p.x, p.y, [g]).setDepth(p.y);
      this.catBody = g;
    }
    // 猫はドラッグのじゃまをしないよう当たり判定を持たせず、タップだけ拾う
    this.input.on('pointerup', (p) => {
      if (!this.started || this.wasDrag) { this.wasDrag = false; return; }
      const w = this.wp(p);
      if (Phaser.Math.Distance.Between(w.x, w.y, this.cat.x + 4 * this.cat.scaleX, this.cat.y - 16) > 24) return;
      Sound.play(this.time.now < this.catRest ? 'purr' : 'meow_kitten');
      const h = this.add.text(this.cat.x, this.cat.y - 40, '♡', { fontSize: '18px', color: '#e98b9a' }).setOrigin(0.5).setDepth(6000);
      this.tweens.add({ targets: h, y: h.y - 30, alpha: 0, duration: 900, onComplete: () => h.destroy() });
    });
    this.catRest = 0;
    this.time.addEvent({ delay: 4200, loop: true, callback: () => this.catWander() });
  }

  catWander() {
    if (!this.started || this.time.now < this.catRest) return;
    if (Math.random() < 0.3) return; // ときどき休む
    let p;
    for (let i = 0; i < 10; i++) {
      p = iso(Phaser.Math.FloatBetween(1.2, RW - 1), Phaser.Math.FloatBetween(1.3, RD - 0.6));
      if (!this.furnitureAt(p.x, p.y)) break;
    }
    this.catTo(p, false);
  }

  // ミケのポーズを変える（絵があるときだけ）
  catPose(pose) {
    if (!this.catImg) return;
    const k = this.catKey + (pose === 'sit' ? '' : '_' + pose);
    if (!hasArt(k)) return;
    const baseY = this.catImg.y;
    this.catImg.setTexture('art_' + k);
    const sc = (pose === 'sleep' ? 44 : 48) / Math.max(this.catImg.width, this.catImg.height);
    this.catImg.setScale(sc * (CAT_FACE[k] || 1), sc);
    this.catImg.y = baseY;
  }

  catTo(p, rest) {
    const cat = this.cat;
    this.catPose('walk');
    this.tweens.killTweensOf(cat);
    cat.scaleX = p.x < cat.x ? -1 : 1;
    const dist = Phaser.Math.Distance.Between(cat.x, cat.y, p.x, p.y);
    this.tweens.add({ targets: cat, x: p.x, y: p.y, duration: Math.max(400, dist * 9), ease: 'Sine.inOut',
      onUpdate: () => cat.setDepth(rest ? 4500 : cat.y),
      onComplete: () => {
        if (rest) { this.catRest = this.time.now + 9000; this.catPose('sleep'); Sound.play('meow_happy'); }
        else this.catPose('sit');
      } });
    this.tweens.add({ targets: this.catBody, y: this.catBody.y - 3, duration: 140, yoyo: true, repeat: Math.floor(dist / 30) });
  }

  // ---------- 画面表示 ----------
  // 画面上の表示（拡大しても動かない）。UIScene から呼ばれる
  makeHud(ui) {
    const st = { fontFamily: 'sans-serif', color: '#8a7462', resolution: DPR };
    ui.add.text(18, 26, this.stage.title, { ...st, fontSize: '14px' });
    this.left = ui.add.text(W - 18, 26, '', { ...st, fontSize: '14px' }).setOrigin(1, 0);
    this.hint = ui.add.text(W / 2, H - 88, '散らかった物を、しまう場所へ運ぼう' + ((this.stage.boxes || []).length ? '\n箱はタップで開けられます' : '') + '\n2本指で拡大・移動できます', { ...st, fontSize: '13px', align: 'center', lineSpacing: 5 }).setOrigin(0.5);
    this.msg = ui.add.text(W / 2, H - 92, '', { ...st, fontSize: '14px' }).setOrigin(0.5).setAlpha(0);
    this.heldLabel = ui.add.text(W / 2, H - 92, '', { ...st, fontSize: '16px', color: '#6f5a48' }).setOrigin(0.5).setAlpha(0).setDepth(20);
    this.memBox = ui.add.text(W - 40, H - 50, '📦', { fontSize: '30px', padding: { top: 6 }, resolution: DPR }).setOrigin(0.5);
    ui.add.text(W - 40, H - 22, 'おもいで箱', { ...st, fontSize: '10px' }).setOrigin(0.5);
    this.memBox.setInteractive({ useHandCursor: true }).on('pointerup', () => { Sound.play('ui_tap'); Box.open(); });
    // 拡大中だけ出る「全体を見る」
    this.btnFit = ui.add.text(W / 2, 64, '⤢ 全体を見る', { ...st, fontSize: '13px', color: '#ffffff', backgroundColor: '#b9906d', padding: { x: 12, y: 7 } })
      .setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true });
    this.btnFit.on('pointerup', () => { if (this.btnFit.alpha > 0.5) { Sound.play('ui_tap'); this.fitView(350); } });
    // 部屋が2つ以上あるステージ：部屋のボタン（タップでその部屋へ）
    if (this.full && this.full.rooms) {
      let x = 18;
      this.tabs = this.full.rooms.map((r, i) => {
        const t = ui.add.text(x, 48, '', { ...st, fontSize: '13px', padding: { x: 10, y: 6 } }).setInteractive({ useHandCursor: true });
        t.on('pointerup', () => { Sound.play('ui_tap'); this.switchRoom(i); });
        x += 150;
        return t;
      });
      this.btnFit.setY(98);
      this.refreshTabs();
      this.tabs.forEach((t, i) => { if (i > 0) t.setX(this.tabs[i - 1].x + this.tabs[i - 1].width + 8); });
    }
    this.updateLeft();
  }

  // ---------- 拡大・移動 ----------
  // カメラの倍率 z（1＝全体）。表示の倍率は DPR×z。左上を基準に、scroll で見る位置を決める
  setupView() {
    // 全体が見える倍率（広い部屋ほど小さくなる）
    const bw = ROOM_BOX.x1 - ROOM_BOX.x0, bh = ROOM_BOX.y1 - ROOM_BOX.y0;
    this.zf = Math.min(1.15, W / bw, (VIEW.bottom - VIEW.top) / bh);
    // 遊びはじめの倍率：縦長の画面では全体表示だと小さいので、少し拡大して始める（左右は指でずらす）
    this.zs = Math.max(this.zf, Math.min(1.6, (VIEW.bottom - VIEW.top) / bh, this.zf * 1.7));
    this.z = this.zf;
    this.touches = new Map();
    this.input.addPointer(1);
    const cam = this.cameras.main;
    this.wp = (p) => cam.getWorldPoint(p.x, p.y); // 画面の位置 → 部屋の中の位置
    this.input.on('pointerdown', (p, over) => {
      this.touches.set(p.id, { x: p.x, y: p.y });
      this.downAt = { x: p.x, y: p.y }; this.panning = false;
      this.onItem = over.some((o) => o.item) && this.touches.size === 1;
      if (this.touches.size === 2) this.beginPinch();
      // ダブルタップ（何もないところ）で拡大／元に戻す
      if (this.touches.size === 1 && !over.length) {
        const t = this.time.now;
        if (this.lastTap && t - this.lastTap.t < 300 && Math.hypot(p.x - this.lastTap.x, p.y - this.lastTap.y) < 30) {
          const w = this.wp(p);
          if (this.z > this.zf * 1.2) this.fitView(300); else this.zoomTo(this.zf * 1.9, w.x, w.y, 300);
          this.lastTap = null;
        } else this.lastTap = { t, x: p.x, y: p.y };
      }
    });
    this.input.on('pointermove', (p) => {
      const prev = this.touches.get(p.id);
      if (!prev || !p.isDown) return;
      this.touches.set(p.id, { x: p.x, y: p.y });
      if (this.touches.size >= 2 && this.pinch) return this.movePinch();
      // 1本指：物をつかんでいないときは、拡大中なら部屋を動かす
      if (this.touches.size === 1 && !this.onItem && !this.dragging && this.z > this.zf * 1.01) {
        // 指が少しぶれただけでは動かさない（箱などのタップが効かなくなるのを防ぐ）
        if (!this.panning && Math.hypot(p.x - this.downAt.x, p.y - this.downAt.y) < 14 * DPR) return;
        this.panning = true;
        cam.scrollX -= (p.x - prev.x) / cam.zoom; cam.scrollY -= (p.y - prev.y) / cam.zoom;
        this.clampView();
        this.wasDrag = true; // 動かしたあとに指を離しても、ミケのタップにしない
      }
    });
    const up = (p) => { this.touches.delete(p.id); if (this.touches.size < 2) this.pinch = null; };
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);
    // 収納先の名前：パソコンはカーソルを合わせているあいだ、スマホはタップしたときに少しのあいだ出す
    this.furnTag = this.add.text(0, 0, '', { fontFamily: 'sans-serif', fontSize: '13px', color: '#5a4636', backgroundColor: 'rgba(255,250,242,0.92)',
      padding: { x: 8, y: 4 }, resolution: DPR * 2 }).setOrigin(0.5, 1).setAlpha(0).setDepth(9500);
    // 段ボールの札（f.tag）：いつも出しておく小さな名札（ステージ18の荷造り）
    for (const f of this.furniture) {
      if (!f.tag) continue;
      f.tagT = this.add.text(f.top.x, f.top.y - 4, f.tag, { fontFamily: 'sans-serif', fontSize: '11px', color: '#6b4a2e', backgroundColor: 'rgba(255,246,228,0.9)',
        padding: { x: 5, y: 2 }, resolution: DPR * 2 }).setOrigin(0.5, 1).setDepth(9400);
    }
    this.input.on('pointermove', (p) => {
      if (p.isDown || this.dragging || p.wasTouch || !this.started) return;
      const w = this.wp(p);
      const onItem = this.items.some((i) => !i.done && i.c.visible && i.c.getBounds && i.c.getBounds().contains(w.x, w.y));
      this.showFurnName(onItem ? null : this.furnitureAt(w.x, w.y), true);
    });
    this.input.on('pointerup', (p, over) => {
      if (!p.wasTouch || !this.started || this.dragging || over.some((o) => o.item)) return;
      if (Math.hypot(p.x - p.downX, p.y - p.downY) > 12 * DPR) return; // 動かしたときは出さない
      const w = this.wp(p);
      this.showFurnName(this.furnitureAt(w.x, w.y), false);
    });
    // パソコン：ホイールで拡大
    this.input.on('wheel', (p, over, dx, dy) => { const w = this.wp(p); this.setZoomAt(this.z * (dy > 0 ? 0.9 : 1.1), w.x, w.y, p.x, p.y); });
    this.fitView(0);
  }

  beginPinch() {
    const [a, b] = [...this.touches.values()];
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: this.z, w: this.cameras.main.getWorldPoint(mid.x, mid.y) };
  }

  movePinch() {
    const [a, b] = [...this.touches.values()];
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    // つまんだ点が指の真ん中に来るように（拡大と移動を同時に）
    this.setZoomAt(this.pinch.z0 * d / this.pinch.d0, this.pinch.w.x, this.pinch.w.y, mid.x, mid.y);
  }

  // 部屋の中の点 (wx, wy) が、画面の (sx, sy) に来るように倍率 z にする
  setZoomAt(z, wx, wy, sx, sy) {
    const cam = this.cameras.main;
    this.z = Phaser.Math.Clamp(z, this.zf, Math.max(2.6, this.zf * 2.6));
    cam.setZoom(DPR * this.z);
    cam.scrollX = wx - sx / cam.zoom; cam.scrollY = wy - sy / cam.zoom;
    this.clampView();
  }

  // 見る位置を部屋の範囲に収める（全体表示のときは、部屋を表示範囲のまん中に）
  clampView() {
    const cam = this.cameras.main, z = this.z, b = ROOM_BOX;
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, vcy = (VIEW.top + VIEW.bottom) / 2;
    const fit = (lo, hi, mid) => (lo > hi ? mid : null);
    const xLo = b.x0 - 20 / z, xHi = b.x1 + 20 / z - W / z;
    const yLo = b.y0 - VIEW.top / z, yHi = b.y1 - VIEW.bottom / z;
    const mx = fit(xLo, xHi, cx - W / 2 / z), my = fit(yLo, yHi, cy - vcy / z);
    cam.scrollX = mx !== null ? mx : Phaser.Math.Clamp(cam.scrollX, xLo, xHi);
    cam.scrollY = my !== null ? my : Phaser.Math.Clamp(cam.scrollY, yLo, yHi);
    if (z <= this.zf * 1.001) { cam.scrollX = cx - W / 2 / z; cam.scrollY = cy - vcy / z; }
    if (this.btnFit) this.btnFit.setAlpha(z > this.zf * 1.05 ? 1 : 0);
  }

  startView(ms) {
    const b = ROOM_BOX;
    if (this.zs <= this.zf * 1.01) return;
    this.zoomTo(this.zs, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2 + (b.y1 - b.y0) * 0.08, ms);
  }
  fitView(ms) {
    const b = ROOM_BOX;
    if (!ms) return this.setZoomAt(this.zf, 0, 0, 0, 0);
    this.zoomTo(this.zf, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, ms);
  }

  // なめらかに拡大・縮小（wx, wy を画面の中心へ）
  zoomTo(z, wx, wy, ms, done) {
    const cam = this.cameras.main;
    const from = { z: this.z, x: cam.scrollX + (W / 2) / this.z, y: cam.scrollY + (H / 2) / this.z };
    const o = { t: 0 };
    this.tweens.add({ targets: o, t: 1, duration: ms, ease: 'Sine.inOut',
      onUpdate: () => {
        const zz = from.z + (z - from.z) * o.t;
        const cx = from.x + (wx - from.x) * o.t, cy = from.y + (wy - from.y) * o.t;
        this.setZoomAt(zz, cx, cy, W / 2 * DPR, H / 2 * DPR);
      },
      onComplete: () => { this.setZoomAt(z, wx, wy, W / 2 * DPR, H / 2 * DPR); if (done) done(); } });
  }

  // 物を持って画面の端に近づいたら、部屋を少しずつ動かす
  update() {
    if (!this.dragging || this.z <= this.zf * 1.01) return;
    // 画面の端から 90px 以内に持っていくと、その方向へ動く（端に近いほど速い。スマホケースで端が反応しにくくても届くように）
    const p = this.input.activePointer, cam = this.cameras.main, m = 90 * DPR, sp = 10 / this.z;
    const cw = W * DPR, ch = H * DPR;
    const f = (d) => Math.min(1, Math.max(0, (m - d) / m)) ** 1.4;
    let dx = 0, dy = 0;
    if (p.x < m) dx = -sp * f(p.x); else if (p.x > cw - m) dx = sp * f(cw - p.x);
    if (p.y < m) dy = -sp * f(p.y); else if (p.y > ch - m) dy = sp * f(ch - p.y);
    if (dx || dy) {
      cam.scrollX += dx; cam.scrollY += dy; this.clampView();
      const w = this.wp(p); this.dragging.setPosition(w.x, w.y - 34);
      this.setHover(this.furnitureAt(this.dragging.x, this.dragging.y, this.dragging.item.to), this.dragging.item);
      this.showHeld();
    }
  }

  say(text) {
    this.msg.setText(text).setAlpha(1);
    this.tweens.killTweensOf(this.msg);
    this.tweens.add({ targets: this.msg, alpha: 0, delay: 1400, duration: 600 });
  }

  updateLeft() { this.left.setText(`のこり ${this.remaining}`); }

  // 見つけにくい物のヒント：しばらく何も片付けないと、残っている物がふわっと光る（家具の陰でも見えるよう、光はいちばん上に描く）
  startHint() {
    this.lastAct = this.time.now;
    this.time.addEvent({ delay: 1000, loop: true, callback: () => {
      if (!this.started || this.dragging || this.remaining <= 0 || document.querySelector('.overlay.show')) { this.lastAct = Math.max(this.lastAct, this.time.now - HINT_IDLE + 3000); return; }
      if (this.time.now - this.lastAct < HINT_IDLE) return;
      this.lastAct = this.time.now - HINT_IDLE + HINT_AGAIN; // 続けて見つからないときは、少し間をあけてまた光る
      this.showHint();
    } });
  }
  // 持っている物のしまう場所を、ふわっと光らせる（家具の陰でも見えるよう、いちばん上に描く）
  pointTo(id) {
    const f = this.furniture.find((x) => x.id === id); if (!f) return;
    const r = Phaser.Geom.Polygon.GetAABB(f.poly), x = r.centerX, y = r.y + r.height * 0.45, rad = Math.max(30, Math.min(r.width, r.height) * 0.45);
    const g = this.add.circle(x, y, rad, 0xffe27a, 0.45).setDepth(5990).setScale(0.4);
    const ring = this.add.circle(x, y, rad).setStrokeStyle(3, 0xffffff, 0.95).setDepth(5991).setScale(0.4);
    this.tweens.add({ targets: [g, ring], scale: 1.15, alpha: 0, duration: 900, repeat: 2, ease: 'Sine.out', onComplete: () => { g.destroy(); ring.destroy(); } });
    this.sparkle(x, y);
  }

  showHint() {
    const left = this.items.filter((it) => !it.done && it.c.visible && !it.memory);
    if (!left.length) return;
    // 家具の陰にかくれている物を先に、多くても3つまで
    left.sort((a, b) => (this.hiddenAt(b.c.x, b.c.y) ? 1 : 0) - (this.hiddenAt(a.c.x, a.c.y) ? 1 : 0) || Math.random() - 0.5);
    left.slice(0, 3).forEach((it, i) => this.time.delayedCall(i * 250, () => {
      const x = it.c.x, y = it.c.y - 10;
      const g = this.add.circle(x, y, 30, 0xffe27a, 0.75).setDepth(5990).setScale(0.3);
      const ring = this.add.circle(x, y, 30).setStrokeStyle(3, 0xffffff, 0.95).setDepth(5991).setScale(0.3);
      this.tweens.add({ targets: [g, ring], scale: 1.3, alpha: 0, duration: 850, repeat: 2, ease: 'Sine.out', onComplete: () => { g.destroy(); ring.destroy(); } });
      this.sparkle(x, y);
      this.tweens.add({ targets: it.c, y: it.c.y - 6, duration: 160, yoyo: true, repeat: 1, ease: 'Quad.out' });
    }));
  }

  countDown() {
    this.lastAct = this.time.now;
    this.remaining--;
    if (this.restoring) return; // 元にもどしているあいだは、キラッや「おわり」を出さない
    if (this.rs) this.rs.remaining = this.remaining;
    this.updateLeft();
    if (this.tabs) this.refreshTabs();
    // そのしまう先に入る物が、ぜんぶ片付いたら「キラッ」（少しあとで、しまう音と重ならないように）
    const f = this.lastF;
    if (f && !f.allDone && this.items.filter((i) => i.to === f.id).every((i) => i.done)) {
      f.allDone = true;
      this.time.delayedCall(520, () => { const t = f.top; this.sparkle(t.x, t.y - 10, true); this.sparkle(t.x - 14, t.y + 4); });
    }
    if (this.remaining <= 0) {
      // 部屋が2つ以上あるとき：ほかに片付いていない部屋があれば、そちらへ移る
      const RS = window.__roomState && window.__roomState.rooms, nx = this.full.rooms ? this.full.rooms.findIndex((r, i) => i !== this.roomIdx && RS[i].remaining > 0) : -1;
      if (nx >= 0) {
        this.time.delayedCall(700, () => this.say(`${this.stage.name}が片付いた！ つぎは${this.full.rooms[nx].name}`));
        this.time.delayedCall(2600, () => this.switchRoom(nx));
        return;
      }
      this.time.delayedCall(900, () => this.finish());
    }
  }

  showIntro() {
    $('introChapter').textContent = this.stage.chapter;
    $('introTitle').textContent = this.stage.title;
    $('introStory').textContent = this.stage.intro;
    this.sceneImg('introImg', this.stage.introImg);
    const ov = $('intro');
    ov.classList.add('show');
    ov.onclick = () => {
      ov.onclick = null;
      Sound.unlock();
      Sound.play('page');
      Music.playEra(this.stage.era, this.stage.vo || null);
      Music.playAmb(this.stage.amb);
      ov.classList.remove('show');
      this.snapRoom((img) => { this.before = img.src; if (this.rs) this.rs.before = img.src; this.startView(600); setTimeout(() => this.roomTutorial(), 700); }); // 片付け前の写真は全体で撮ってから、遊ぶ倍率へ
      this.started = true;
      Save.set('started', true);
      this.startHint();
    };
  }

  // 部屋の部分だけを撮る（片付け前・後の比較写真用）
  snapRoom(cb) {
    const cam = this.cameras.main, b = ROOM_BOX, k = cam.zoom;
    const x0 = Math.max(0, Math.round((b.x0 - cam.scrollX) * k)), y0 = Math.max(0, Math.round((b.y0 - cam.scrollY) * k));
    const x1 = Math.min(W * DPR, Math.round((b.x1 - cam.scrollX) * k)), y1 = Math.min(H * DPR, Math.round((b.y1 - cam.scrollY) * k));
    this.game.renderer.snapshotArea(x0, y0, x1 - x0, y1 - y0, cb);
  }

  // 物語の1枚絵（あるときだけ出す）
  sceneImg(id, key) {
    const el = $(id);
    if (hasFile(key)) { el.src = 'assets/art/' + ART[key].file; el.style.display = 'block'; } else el.style.display = 'none';
  }

  finish() {
    this.started = false;
    if (this.seeThrough) this.setSeeThrough(false);
    this.fitView(0); // 比較写真は全体で撮る
    Sound.done();
    Music.fadeOut(2500);
    this.left.setText('');
    this.snapRoom((img) => {
      $('imgBefore').src = (this.rs && this.rs.before) || this.before || '';
      $('imgAfter').src = img.src;
      // endingIf: { flag, to, yes, no }：その物を to に置いたら yes、ちがえば no をエンディングの文に足す
      const ei = this.full.endingIf, fl = (window.__roomState && window.__roomState.flags) || {};
      $('endStory').textContent = this.stage.ending + (ei ? '\n\n' + (fl[ei.flag] === ei.to ? ei.yes : ei.no) : '');
      this.sceneImg('endImg', this.stage.endingImg);
      const next = Progress.clear(this.stage.id, img);
      // 次のステージがまだ無くても、期の節目のムービーがまだなら「ムービーを見る」を出す
      const mvKey = Object.keys(MOVIES).find((k) => MOVIES[k].after === this.stage.id && !Save.get('movie_' + k));
      $('btnNext').textContent = next ? 'つぎのお話へ' : (mvKey === 'final' ? 'エンディングを見る' : 'ムービーを見る');
      $('btnNext').style.display = next || mvKey ? '' : 'none';
      $('nextNote').textContent = next ? '' : (this.stage.id < STAGE_LIST.length ? `ステージ${this.stage.id + 1}を作成中です。\nできあがるまで、まっててね` : '');
      this.time.delayedCall(500, () => $('ending').classList.add('show'));
    });
  }
}

// 絵の家具の中の位置（透明でない範囲に対する割合 u, v）→ 部屋の中の位置。左右反転にも合わせる
function uvToWorld(f, u, v) {
  const m = f.artMap, b = m.b0;
  let px = b.l + u * (b.r - b.l);
  const py = b.t + v * (b.b - b.t);
  if (m.flip) px = m.tw - px;
  return { x: m.ox + px * m.k, y: m.oy + py * m.k };
}

// ---------- 効果音の選び方 ----------
// 物の素材：items の mat → ITEM_MAT（絵の名前ごと）→ しまう先から決める
function matOf(it) {
  if (it.mat) return it.mat;
  if (ITEM_MAT[it.img]) return ITEM_MAT[it.img];
  if (it.book) return 'book';
  return ({ tansu: 'cloth', hanger: 'cloth', basket: 'cloth', summercase: 'cloth', bed: 'soft', shelf: 'book' })[it.to] || 'hard';
}
// 持ち上げたときの音
function pickSnd(it) {
  const m = matOf(it);
  return ({ cloth: 'pick_cloth', soft: 'pick_soft', paper: 'pick_paper', book: 'pick_paper', bell: 'pick_bell' })[m] || 'pick_hard';
}
// 床に置いたときの音
function dropSnd(it) {
  const m = matOf(it);
  return (m === 'cloth' || m === 'soft') ? 'drop_soft' : m === 'paper' ? 'put_paper' : m === 'bell' ? 'bell_put' : 'drop_floor';
}
// しまったときの音（しまう先と素材で決める）
function putSnd(it, f) {
  const m = matOf(it), id = f.kind || f.id;
  if (f.id === 'trash') return m === 'paper' ? 'in_trash_paper' : 'in_trash';
  if (f.id === 'basket') return 'in_basket';
  if (f.id === 'toybox') return m === 'soft' ? 'toy_soft_in' : 'toy_in';
  if (f.hang || id === 'hanger') return it.hang ? 'hang_hanger' : (m === 'cloth' ? 'put_cloth' : 'place_wood');
  if (f.pegs) return it.img === 'it2_randoseru' ? 'hang_heavy' : 'hang_hook';
  if (f.pin) return 'pin_board';
  if (m === 'bell') return 'bell_put';
  if (f.id === 'summercase') return 'in_case';
  if (f.mode === 'drawer') return 'cloth_in';
  if (it.inDrawer) return 'in_drawer_small';
  if (it.book) return it.book === 'face' ? 'book_lean' : 'book_in';
  if (f.soft) return 'place_soft';
  return ({ cloth: 'put_cloth', soft: 'place_soft', paper: 'put_paper', glass: 'put_glass', ceramic: 'put_ceramic', metal: 'put_metal', bell: 'bell_put', book: 'book_in' })[m] || 'place_wood';
}
// ふたが閉まる音
function lidSnd(f) { return f.id === 'summercase' ? 'case_close' : 'lid_close'; }

// 物の名前（items の name → 絵の名前から ITEM_NAMES → 無ければ空）
function itemName(it) { return it.name || ITEM_NAMES[it.img] || ''; }

// 絵の家具の、部屋の中の位置 (wx, wy) が透明でないか
const ALPHA = {};
function artOpaqueAt(scene, f, wx, wy) {
  const m = f.artMap, key = 'art_' + f.art;
  let a = ALPHA[key];
  if (!a) {
    const im = scene.textures.get(key).getSourceImage();
    const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
    const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
    a = ALPHA[key] = { w: im.width, h: im.height, d: cx.getImageData(0, 0, im.width, im.height).data };
  }
  let px = (wx - m.ox) / m.k; const py = Math.round((wy - m.oy) / m.k);
  if (m.flip) px = m.tw - px;
  px = Math.round(px);
  if (px < 0 || py < 0 || px >= a.w || py >= a.h) return false;
  return a.d[(py * a.w + px) * 4 + 3] > 60;
}

// 掛けた服の絵を、ハンガーの向き（右下 dir=1／左下 dir=-1 へ下がる面）にゆがめた絵を作る（作った絵は覚えておく）
// 横は少し縮め、横に進むほど下がるようにする。えりの位置（u, v）も新しい絵の中の割合で返す
function skewHang(scene, key, dir, hasHang) {
  const nk = key + '_sk' + dir;
  const src = scene.textures.get(key).getSourceImage(), w = src.width, h = src.height;
  const cx = 0.78, sl = TH / TW, W2 = Math.round(w * cx), H2 = Math.round(h + W2 * sl);
  const n = hasHang ? neckX(scene, key) : { u: 0.5, v: 0.04 };
  const nx = n.u * w * cx, ny = n.v * h + (dir > 0 ? nx * sl : (W2 - nx) * sl);
  if (!scene.textures.exists(nk)) {
    const cv = document.createElement('canvas'); cv.width = W2; cv.height = H2;
    const g = cv.getContext('2d');
    if (dir > 0) g.setTransform(cx, sl * cx, 0, 1, 0, 0); else g.setTransform(cx, -sl * cx, 0, 1, 0, W2 * sl);
    g.drawImage(src, 0, 0);
    scene.textures.addCanvas(nk, cv);
  }
  return { key: nk, u: nx / W2, v: ny / H2, w0: w };
}

// 掛けた服の絵の「えり」の位置：透明でないいちばん上から少し下までの、横のまん中（割合 u, v）
// 生成した絵でえりが真ん中からずれていても、ハンガーの首に合うようにする
function neckX(scene, key) {
  const im = scene.textures.get(key).getSourceImage();
  const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
  const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
  const d = cx.getImageData(0, 0, im.width, im.height).data;
  let top = -1, sx = 0, n = 0;
  for (let y = 0; y < im.height; y++) {
    for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3] > 60) { if (top < 0) top = y; sx += x; n++; }
    if (top >= 0 && y > top + im.height * 0.04) break;
  }
  if (!n) return { u: 0.5, v: 0.02 };
  return { u: sx / n / im.width, v: top / im.height };
}

// 絵の透明でない範囲（ピクセル）を調べる（結果は覚えておく）
const BOUNDS = {};
function alphaBounds(scene, key) {
  if (BOUNDS[key]) return BOUNDS[key];
  const im = scene.textures.get(key).getSourceImage();
  const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
  const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
  const d = cx.getImageData(0, 0, im.width, im.height).data;
  let l = im.width, r = 0, t = im.height, b = 0;
  for (let y = 0; y < im.height; y += 2) for (let x = 0; x < im.width; x += 2) {
    if (d[(y * im.width + x) * 4 + 3] > 40) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
  }
  if (r <= l) { l = 0; r = im.width; t = 0; b = im.height; }
  return (BOUNDS[key] = { l, r, t, b });
}

// 物を散らかす位置を自動で決める（ステージごとに毎回同じ並び）
// 家具の下・すぐ前と、物どうしが近すぎる所、部屋の真ん中の家具のうしろ（隠れて見えない所）はさける
function autoScatter(stage, hidden, onFloor) {
  let seed = (stage.id * 2654435761) >>> 0; // ステージごとに決まった乱数（mulberry32）
  const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const F = stage.furniture.concat(stage.boxes || []), pts = [];
  const items = stage.items.map((it, i) => ({ it, i })).sort((a, b) => (b.it.memory ? 1 : 0) - (a.it.memory ? 1 : 0)); // 思い出の品を先に
  const ok = (x, y) => {
    for (const f of F) {
      if (f.kind === 'hook') continue;
      const fm = f.kind === 'case' || f.kind === 'cardboard' ? 0.65 : 0.45; // 箱の手前は少し広めにあけて、箱をタップしやすく
      if (x > f.x - 0.35 && x < f.x + f.w + fm && y > f.y - 0.35 && y < f.y + f.d + fm) return false;
      const mid = f.x > 0.5 && f.y > 0.5 && f.h > 18; // 部屋の真ん中にある家具
      if (mid && x < f.x + f.w && y < f.y + f.d && x > f.x - 1.4 && y > f.y - 1.4) return false;
    }
    if (hidden && hidden(x, y)) return false; // 家具の絵のうしろに隠れて見えない所
    return true;
  };
  // 置ける所の候補をいくつか出し、いちばん周りがあいている所を選ぶ（床全体にばらける）
  const out = [];
  items.forEach(({ it, i }) => {
    if (it.box) return; // 箱の中の物は、開けたときに置き場所を決める
    let best = null, bs = -1;
    for (let t = 0; t < 140; t++) {
      const ext = onFloor ? 1.35 : 1; // 絵の床が広いときは、その範囲まで
      const x = 0.7 + rnd() * (RW * ext - 1.1), y = 0.7 + rnd() * (RD * ext - 1.1);
      if (onFloor ? !onFloor(x, y) : (x > RW - 0.4 || y > RD - 0.4)) continue;
      if (!ok(x, y)) continue;
      let d = 9;
      pts.forEach((q) => { d = Math.min(d, Math.hypot(q[0] - x, q[1] - y) - (q[2] || 0) * 0.5); });
      d += rnd() * 0.15; // 少しだけゆらぎ（きれいに並びすぎないように）
      if (d > bs) { bs = d; best = [x, y]; }
    }
    const p = best || [RW / 2 + rnd() - 0.5, RD / 2 + rnd() - 0.5];
    pts.push([p[0], p[1], it.memory ? 1.45 : 0]); out[i] = p; // 思い出の品のまわりは広めにあけて、タップしやすく
  });
  return out;
}

// ステージを始める（読み込み直して、そのステージの部屋を作る）
// 遊ぶステージを選ぶ（進み具合の「いま」は変えない。つづきからは、いちばん先のステージのまま）
// まだ見ていない期の節目のムービー（そのステージより前にあって、前のステージはクリア済み）。見るまでは先のステージに進めない
function pendingMovie(id) {
  return Object.keys(MOVIES).find((k) => MOVIES[k].after < id && Progress.isCleared(MOVIES[k].after) && !Save.get('movie_' + k));
}
function goStage(id) {
  const mk = pendingMovie(id);
  if (mk && !MovieUI.playing) { MovieUI.play(mk, () => goStage(id)); return; } // 見てから進む
  sessionStorage.setItem('okatazuke_play', String(id)); sessionStorage.setItem('okatazuke_skip_title', '1'); location.reload();
}
let lastStage = 1;
$('btnRetry').onclick = () => goStage(lastStage);
$('btnNext').onclick = () => { // 期の節目のステージのあとは、goStage の中でムービーを見てから次へ
  const mk = Object.keys(MOVIES).find((k) => MOVIES[k].after === lastStage && !Save.get('movie_' + k));
  if (mk && !Progress.playable(lastStage + 1)) { // 次のステージが作成中：ムービーだけ見て、おわりの画面にもどる
    $('ending').classList.remove('show');
    MovieUI.play(mk, () => { $('btnNext').style.display = 'none'; if (mk === 'final') showFin(); else $('ending').classList.add('show'); });
    return;
  }
  goStage(Progress.current());
};
$('btnToTitle').onclick = () => location.reload();
// はじめの画面・タイトルのうしろの絵（クリア前は子猫のミケ、クリア後はアルバムのジャケット）
function setTitleArt() {
  const k = Save.get('movie_final') && hasFile('it18_jacket') ? 'it18_jacket' : 'sc_s1_intro';
  if (!hasFile(k)) return;
  const u = `url("assets/art/${ART[k].file}")`;
  $('splashArt').style.backgroundImage = u; $('titleArt').style.backgroundImage = u;
}
// さいごのエンディングロールのあと：「おしまい」の画面（エンディングの曲「あたらしい窓で」を流す）
function showFin() {
  if (hasFile('it18_jacket')) { $('finImg').src = 'assets/art/' + ART.it18_jacket.file; $('finImg').style.display = 'block'; }
  Music.playEra('ending', null);
  $('fin').classList.add('show');
}
$('finAlbum').onclick = () => { Sound.play('ui_tap'); $('fin').classList.remove('show'); MusicRoom.open(); };
$('finTitle').onclick = () => { Sound.play('ui_tap'); goTitle(); };

// ---------- セーブ（このブラウザの中だけ） ----------
const Save = (() => {
  const KEY = 'okatazuke_save';
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  return {
    get: (k) => d[k],
    set: (k, v) => { d[k] = v; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} },
    reset: () => { d = {}; try { localStorage.removeItem(KEY); localStorage.removeItem('okatazuke_kept'); } catch (e) {} },
    raw: () => d,
  };
})();

// ---------- 進み具合 ----------
// 開発モード：作成中のステージも遊べる（?dev=hidamari で入る、?dev=0 で出る。その端末に覚える）
const DEV = (() => {
  try {
    const q = new URLSearchParams(location.search).get('dev');
    if (q === 'hidamari') localStorage.setItem('okatazuke_dev', '1');
    if (q === '0') localStorage.removeItem('okatazuke_dev');
    return localStorage.getItem('okatazuke_dev') === '1';
  } catch (e) { return false; }
})();
// 公開されているか（作成中のステージは開発モードでだけ遊べる）
const isPublished = (id) => DEV || id <= PUBLISHED_UPTO;
// いま遊べるいちばん先のステージ
const maxPlayable = () => Math.max(1, ...STAGES.filter((x) => isPublished(x.id)).map((x) => x.id));

const Progress = {
  current: () => Math.min(Save.get('current') || 1, maxPlayable()), // 作成中のステージは「つづきから」にしない
  setCurrent: (id) => Save.set('current', id),
  cleared: () => Save.get('cleared') || [],
  isCleared: (id) => (Save.get('cleared') || []).includes(id),
  playable: (id) => STAGES.some((x) => x.id === id) && isPublished(id), // 中身ができていて、公開されているか
  unlocked: (id) => id === 1 || Progress.isCleared(id) || Progress.isCleared(id - 1),
  // クリアを記録し、つぎに遊べるステージがあれば「いま」をそこへ進める（返り値：つぎのステージ）
  clear(id, img) {
    const c = Progress.cleared();
    if (!c.includes(id)) { c.push(id); Save.set('cleared', c); }
    if (img) makeThumb(img, (url) => { const t = Save.get('thumbs') || {}; t[id] = url; Save.set('thumbs', t); });
    const next = id + 1;
    if (Progress.playable(next)) { Progress.setCurrent(next); return next; }
    return null;
  },
  keep(stageId, item) { // おもいで箱にしまう（同じステージの同じ物は1つだけ）
    const k = (Save.get('kept') || []).filter((m) => !(m.stage === stageId && m.name === item.name));
    k.push({ stage: stageId, name: item.name, text: item.text, img: item.img || '', e: item.e || '' });
    Save.set('kept', k);
  },
  kept: () => Save.get('kept') || [],
};

// 片付けたあとの写真を小さくして記録（ステージ選択に出す）
function makeThumb(img, cb) {
  const cv = document.createElement('canvas'), w = 240, h = Math.round(w * img.height / img.width);
  cv.width = w; cv.height = h;
  cv.getContext('2d').drawImage(img, 0, 0, w, h);
  try { cb(cv.toDataURL('image/jpeg', 0.72)); } catch (e) {}
}

// ---------- ステージをえらぶ ----------
const Album = {
  open() {
    const thumbs = Save.get('thumbs') || {}, cur = Progress.current();
    $('albumNote').textContent = `いまはステージ${maxPlayable()}まで遊べます` + (DEV ? '（開発モード）' : '');
    $('btnGoTitle2').style.display = $('title').classList.contains('show') ? 'none' : 'block';
    const movieRow = (k) => { // 期の節目のムービー（前のステージをクリアしたら見られる。何度でも見返せる）
      const m = MOVIES[k], ok = Progress.isCleared(m.after) || DEV, seen = Save.get('movie_' + k);
      return `<div class="srow mrow ${ok ? 'tap' : 'lock'}" data-movie="${k}" data-can="${ok ? 1 : 0}">
        <div class="no">🎬</div><div class="tx"><b>${ok ? (m.row || 'ムービー「' + m.name + 'のおわり」') : '？？？'}</b><small>${ok ? (seen ? 'もう一度みる' : 'まだ見ていません') : 'ステージ' + m.after + 'のあとに見られます'}</small></div>${ok && !seen ? '<div class="st">NEW</div>' : ''}</div>`;
    };
    $('albumList').innerHTML = STAGE_LIST.map((s) => {
      const mk = Object.keys(MOVIES).find((k) => MOVIES[k].after === s.id - 1);
      return (mk ? movieRow(mk) : '') + stageRow(s);
    }).join('') + Object.keys(MOVIES).filter((k) => MOVIES[k].after === STAGE_LIST[STAGE_LIST.length - 1].id).map(movieRow).join('');
    function stageRow(s) {
      const done = Progress.isCleared(s.id), open = Progress.unlocked(s.id), ready = Progress.playable(s.id);
      const can = open && ready;
      const st = done ? 'クリア' : !ready ? '作成中' : !open ? '🔒' : s.id === cur ? 'いまここ' : '';
      const th = thumbs[s.id] ? `style="background-image:url(${thumbs[s.id]})"` : '';
      const name = open ? `${s.title}　${s.room}` : '？？？';
      return `<div class="srow ${done ? 'done' : ''} ${can ? 'tap' : 'lock'}" data-id="${s.id}" data-can="${can ? 1 : 0}">
        <div class="no">${s.id}</div><div class="th" ${th}></div>
        <div class="tx"><b>${name}</b><small>${open ? s.age + '歳' : ''}</small></div>${st ? `<div class="st">${st}</div>` : ''}</div>`;
    }
    $('albumList').querySelectorAll('.srow').forEach((el) => {
      el.onclick = () => {
        if (el.dataset.can !== '1') return;
        Sound.play('ui_tap');
        if (el.dataset.movie) { // ムービーを見る（見おわったら、ステージ一覧にもどる）
          $('album').classList.remove('show');
          MovieUI.play(el.dataset.movie, () => { Music.playEra(window.__scene ? window.__scene.stage.era : 'title', window.__scene ? window.__scene.stage.vo || null : null); Album.open(); });
          return;
        }
        // 片付けの途中なら確かめる（途中の状態は残らない）
        const sc = window.__scene;
        if (sc && sc.started && sc.remaining > 0 && sc.remaining < sc.stage.items.length
          && !confirm('いまの部屋は片付けの途中です。\nステージを移ると、ここまでの片付けは残りません。よいですか？')) return;
        goStage(+el.dataset.id);
      };
    });
    $('album').classList.add('show');
  },
};
// ゲーム中から「タイトルへもどる」（片付けの途中なら確かめる。読み込み直して、タイトル画面から始める）
function goTitle() {
  Sound.play('ui_tap');
  const sc = window.__scene;
  if (sc && sc.started && sc.remaining > 0 && sc.remaining < sc.stage.items.length
    && !confirm('いまの部屋は片付けの途中です。\nタイトルへもどると、ここまでの片付けは残りません。よいですか？')) return;
  sessionStorage.setItem('okatazuke_to_title', '1');
  location.reload();
}
$('btnGoTitle').onclick = goTitle;
$('btnGoTitle2').onclick = goTitle;
// ゲーム中のステージ選択ボタン（閉じれば、そのまま続きを遊べる）
$('btnStageSel').onclick = () => { Sound.play('ui_tap'); Album.open(); };
// 家具を透かして、うしろに隠れた物を見る（もう一度押すと戻る）
$('btnSee').onclick = () => { Sound.play('ui_tap'); const sc = window.__scene; if (sc && sc.furniture) sc.setSeeThrough(!sc.seeThrough); };
$('albumClose').onclick = () => { Sound.play('ui_tap'); $('album').classList.remove('show'); };

// ---------- おもいで箱 ----------
const Box = {
  open() {
    const k = Progress.kept();
    $('boxNote').textContent = k.length ? `しまった思い出 ${k.length}こ` : '';
    const icon = (m) => (hasFile(m.img) ? `<img src="assets/art/${ART[m.img].file}" alt="">` : (m.e || '🎁'));
    $('boxGrid').innerHTML = k.length
      ? k.map((m, i) => `<div class="mcard" data-i="${i}"><div class="im">${icon(m)}</div><div class="nm">${m.name}</div><div class="sg">${(STAGE_LIST.find((s) => s.id === m.stage) || {}).title || ''}</div></div>`).join('')
      : '<div class="empty">まだ何も入っていません。<br>片付けの途中で見つけた思い出の品を<br>「残す」と、ここにしまわれます。</div>';
    $('boxGrid').querySelectorAll('.mcard').forEach((el) => {
      el.onclick = () => {
        const m = k[+el.dataset.i];
        Sound.play('memory_open');
        $('bdIcon').innerHTML = icon(m);
        const s = STAGE_LIST.find((x) => x.id === m.stage) || {};
        $('bdStage').textContent = `${s.title || ''}　${s.room || ''}`;
        $('bdName').textContent = m.name;
        $('bdText').textContent = m.text || '';
        $('boxDetail').classList.add('show');
      };
    });
    $('box').classList.add('show');
  },
};
// ---------- 期の節目のムービー ----------
// ゲームの中で1枚絵をゆっくり動かして見せる（C案：見せたいカットだけ Kling の動画 assets/movie/<clip>.mp4 に差しかえ。無ければ絵）
const MOVIES = {
  era1: { after: 5, name: '幼少期', song: 'bgm_child_vo', songAt: 66, title: '12歳', sub: '思春期',
    shots: [
      { img: 'sc_s1_intro', clip: 'mv_era1_kitten', cap: '7歳の春\nミケがやってきた', dur: 5000, kb: 'in' },
      { img: 'sc_s2_ending', cap: '8歳の秋', dur: 4000, kb: 'left' },
      { img: 'sc_s3_intro', cap: '9歳の夏\nにぎやかな日曜日', dur: 4000, kb: 'right' },
      { img: 'sc_s4_ending', cap: '10歳の冬\nはじめてのシャッター', dur: 4500, kb: 'in' },
      { img: 'sc_s5_ending', cap: '11歳の夏\nおばあちゃんの家', dur: 4500, kb: 'left' },
      { items: ['it_towel', 'it3_photo', 'it4_camera'], cap: 'ずっと、大切なもの', dur: 7000 },
      { img: 'sc_era1_end', clip: 'mv_era1_end', cap: '', dur: 6500, kb: 'out' },
    ] },
  era2: { after: 9, name: '思春期', song: 'bgm_teen_vo', songAt: 72, title: '16歳', sub: '青春期',
    shots: [
      { img: 'sc_s6_ending', clip: 'mv_era2_uniform', cap: '12歳の春\nあたらしい制服', dur: 5000, kb: 'in' },
      { img: 'sc_s7_ending', cap: '13歳の秋\nはじめての演奏会', dur: 4500, kb: 'left' },
      { img: 'sc_s8_ending', cap: '14歳の冬\nドアの向こう', dur: 4500, kb: 'right' },
      { img: 'sc_s9_ending', cap: '15歳の早春\nおばあちゃんの家', dur: 5000, kb: 'in' },
      { items: ['it6_yosegaki', 'it7_flute', 'it9_omamori'], cap: 'ずっと、大切なもの', dur: 7000 },
      { img: 'sc_era2_end', clip: 'mv_era2_end', cap: '', dur: 6500, kb: 'out' },
    ] },
  era3: { after: 14, name: '青春期', song: 'bgm_s12_vo', songAt: 158, title: '21歳', sub: '青年期',
    shots: [
      { img: 'sc_s10_ending', cap: '16歳の夏\nはじめてのギター', dur: 4500, kb: 'in' },
      { img: 'sc_s11_ending', cap: '17歳の秋\n白紙のままで', dur: 4500, kb: 'left' },
      { img: 'sc_s12_ending', cap: '18歳の春\nいってきます', dur: 4500, kb: 'right' },
      { img: 'sc_s13_ending', cap: '19歳の夏\n東京の夜', dur: 4500, kb: 'in' },
      { img: 'sc_s14_ending', cap: '20歳の冬\nとなりにいてくれた人', dur: 5000, kb: 'left' },
      { items: ['it11_lyricnote', 'it14_rejection', 'it10_guitar'], cap: 'くやしさも、ぜんぶ', dur: 7000 },
      { img: 'sc_era3_end', clip: 'mv_era3_end', cap: '', dur: 6500, kb: 'out' },
    ] },
  // エンディングロール：タイトル曲「ひだまりの部屋で」に合わせて、歌う場面（Kling＋リップシンク）と、ステージ1〜18のエンディングの絵を流す
  final: { after: 18, name: 'ひだまりの部屋で', row: 'エンディング「ひだまりの部屋で」', song: 'bgm_hidamari_vo', songAt: 0, sync: true, end: 253, title: 'ひだまりの部屋で', sub: 'ミケとわたしの、18年のおかたづけ',
    shots: [
      { at: 0, img: 'sc_s1_intro', cap: '', dur: 5000, kb: 'in' },
      { at: 5, img: 'sc_s1_ending', cap: '7歳の春', dur: 9200, kb: 'in' },
      { at: 14.2, img: 'sc_s2_ending', cap: '8歳の秋', dur: 9200, kb: 'left' },
      { at: 23.4, img: 'sc_s3_ending', cap: '9歳の夏', dur: 9200, kb: 'right' },
      { at: 32.6, img: 'sc_s4_ending', cap: '10歳の冬', dur: 9200, kb: 'in' },
      { at: 41.8, img: 'sc_s5_ending', cap: '11歳の夏', dur: 9200, kb: 'left' },
      { at: 51, img: 'sc_s6_ending', cap: '12歳の春', dur: 9000, kb: 'right' },
      { at: 60, img: 'mv_sing1', clip: 'mv_end1', cap: '', dur: 10000, kb: 'in' },
      { at: 70, img: 'sc_s7_ending', cap: '13歳の秋', dur: 8300, kb: 'left' },
      { at: 78.3, img: 'sc_s8_ending', cap: '14歳の冬', dur: 8300, kb: 'in' },
      { at: 86.6, img: 'sc_s9_ending', cap: '15歳の早春', dur: 8400, kb: 'right' },
      { at: 95, img: 'mv_sing2', clip: 'mv_end2', cap: '', dur: 10000, kb: 'in' },
      { at: 105, img: 'sc_s10_ending', cap: '16歳の夏', dur: 8500, kb: 'left' },
      { at: 113.5, img: 'sc_s11_ending', cap: '17歳の秋', dur: 8500, kb: 'in' },
      { at: 122, img: 'mv_sing3', clip: 'mv_end3', cap: '', dur: 10000, kb: 'in' },
      { at: 132, img: 'sc_s12_ending', cap: '18歳の春', dur: 7500, kb: 'right' },
      { at: 139.5, img: 'sc_s13_ending', cap: '19歳の夏', dur: 7500, kb: 'left' },
      { at: 147, img: 'mv_sing4', clip: 'mv_end4', cap: '', dur: 10000, kb: 'in' },
      { at: 157, img: 'sc_s14_ending', cap: '20歳の冬', dur: 10000, kb: 'in' },
      { at: 167, img: 'sc_s15_ending', cap: '21歳の春', dur: 10000, kb: 'left' },
      { at: 177, img: 'sc_s16_ending', cap: '22歳の秋', dur: 10000, kb: 'right' },
      { at: 187, img: 'sc_s17_ending', cap: '23歳の冬', dur: 10000, kb: 'in' },
      { at: 197, items: ['it_towel', 'it4_camera', 'it11_lyricnote', 'it18_albumcd'], cap: 'たいせつなもの', dur: 10000 },
      { at: 207, img: 'mv_live1', clip: 'mv_end5', cap: '', dur: 10000, kb: 'in' },
      { at: 217, img: 'sc_s18_ending', cap: '24歳の春', dur: 7500, kb: 'out' },
      { at: 224.5, img: 'sc_s18_intro', cap: 'わたし　ミケ\nおばあちゃん\nそして、いくつもの部屋', dur: 7500, kb: 'in' },
      { at: 232, img: 'mv_live2', clip: 'mv_end6', cap: '', dur: 10000, kb: 'in' },
      { at: 242, img: 'it18_jacket', cap: 'アルバム「ひだまりの部屋で」\n作詞・作曲：わたし', dur: 5500, kb: 'out' },
      { at: 247.5, img: 'sc_era1_end', cap: '企画・制作　クソゲー開発部\n絵　OpenAI　歌　Suno　動画　Kling', dur: 5500, kb: 'out' },
    ] },
};
const MovieUI = {
  playing: false,
  async play(key, done) {
    const mv = MOVIES[key]; if (!mv) { done && done(); return; }
    this.playing = true; let stop = false;
    const shots = mv.shots.filter((sh) => (sh.items ? sh.items.some(hasFile) : hasFile(sh.img)));
    $('movie').classList.add('show');
    $('mvTitle').classList.remove('on'); $('mvCap').classList.remove('on');
    // ムービーの曲は、ふだんのBGMとは別に持つ（再生中にタイトルなどのBGMが頼まれても、上書きされないように）
    Music.stop(); window.__movieOn = true;
    const au = new Audio(`assets/bgm/${mv.song}.mp3`); au.volume = Settings.get('bgmVol'); au.play().catch(() => {});
    this.au = au; // さびのあたりから流す（読み込みが終わってから位置を合わせる）
    if (au && mv.songAt) { const seek = () => { try { au.currentTime = mv.songAt; } catch (e) { /* まだ */ } }; if (au.readyState >= 1) seek(); else au.addEventListener('loadedmetadata', seek, { once: true }); }
    const wait = (ms) => new Promise((r) => { const t = setTimeout(r, ms); this._skip = () => { clearTimeout(t); r(); }; });
    $('mvSkip').onclick = () => { stop = true; this._skip && this._skip(); };
    const layers = [$('mvA'), $('mvB')]; let li = 0;
    // sync：各ショットに at（曲の何秒から）を書き、曲の再生位置に合わせて切りかえる（長いエンディングロールでずれないように）
    // 曲の位置。曲が止まったまま（読みこみ待ちなど）なら時計で進める（場面が止まらないように）
    let songT = 0, wallAt = performance.now(), lastSeen = -1;
    const songClock = () => {
      const now = performance.now(), t = au.currentTime;
      if (t !== lastSeen) { lastSeen = t; wallAt = now; songT = Math.max(songT, t); }
      else if (now - wallAt > 1500) { songT += (now - wallAt) / 1000; wallAt = now; }
      return songT;
    };
    const untilSong = (sec) => new Promise((r) => {
      const iv = setInterval(() => { const t = songClock(); if (stop || t >= sec || (au.ended && t >= sec - 1)) { clearInterval(iv); r(); } }, 80);
      this._skip = () => { clearInterval(iv); r(); };
    });
    // 動画は先に順番に読みこんでおく（その場で読むと、通信が遅いと前の絵のまま止まって見える）
    const pre = {};
    shots.forEach((sh) => { if (sh.clip && !pre[sh.clip]) pre[sh.clip] = { url: null, done: false, wait: [] }; });
    (async () => {
      for (const clip of Object.keys(pre)) {
        const st = pre[clip], sh = { clip };
        try { const r = await fetch(`assets/movie/${sh.clip}.mp4`); if (r.ok) st.url = URL.createObjectURL(await r.blob()); } catch (e) { /* なければ静止画 */ }
        st.done = true; st.wait.forEach((f) => f());
        if (stop) break;
      }
    })();
    const showVideo = (L, url, offset) => {
      L.innerHTML = `<video src="${url}" muted playsinline autoplay></video>`;
      const v = L.firstChild;
      if (offset > 0.3) v.addEventListener('loadedmetadata', () => { try { v.currentTime = Math.min(offset, (v.duration || 10) - 0.5); } catch (e) { /* */ } }, { once: true });
    };
    const songNow = () => songClock();
    for (let si = 0; si < shots.length; si++) {
      const sh = shots[si];
      if (stop) break;
      const L = layers[li]; li ^= 1;
      L.innerHTML = '';
      if (sh.items) {
        L.innerHTML = '<div class="mvitems">' + sh.items.filter(hasFile).map((k) => `<div class="it"><img src="assets/art/${ART[k].file}" alt=""><div>${ITEM_NAMES[k] || ''}</div></div>`).join('') + '</div>';
        L.querySelectorAll('.it').forEach((el, i) => setTimeout(() => el.classList.add('on'), 700 + i * 1300));
      } else {
        const st = sh.clip ? pre[sh.clip] : null;
        if (st && st.done && st.url) {
          showVideo(L, st.url, 0);
        } else {
          // まだ読みこみ中なら、まず静止画を出し、読めたらその場で動画に切りかえる（曲の位置に合わせて途中から）
          if (st && !st.done) { const t0 = songNow(); st.wait.push(() => { if (!stop && st.url && L.classList.contains('on')) showVideo(L, st.url, songNow() - t0); }); }
          L.innerHTML = `<img src="assets/art/${ART[sh.img].file}" alt="">`;
          const im = L.firstChild, kb = { in: ['scale(1.0)', 'scale(1.12)'], out: ['scale(1.14)', 'scale(1.0)'], left: ['scale(1.12) translateX(4%)', 'scale(1.12) translateX(-4%)'], right: ['scale(1.12) translateX(-4%)', 'scale(1.12) translateX(4%)'] }[sh.kb || 'in'];
          im.animate([{ transform: kb[0] }, { transform: kb[1] }], { duration: (sh.dur || 8000) + 1500, easing: 'ease-in-out', fill: 'forwards' });
        }
      }
      layers.forEach((x) => x.classList.toggle('on', x === L));
      $('mvCap').classList.remove('on');
      setTimeout(() => { $('mvCap').textContent = sh.cap || ''; if (sh.cap) $('mvCap').classList.add('on'); }, 500);
      if (mv.sync) await untilSong(si + 1 < shots.length ? shots[si + 1].at : mv.end);
      else await wait(sh.dur);
    }
    if (!stop) { // 最後に次の期の題字
      layers.forEach((x) => x.classList.remove('on')); $('mvCap').classList.remove('on');
      $('mvT1').textContent = mv.title; $('mvT2').textContent = mv.sub; $('mvTitle').classList.add('on');
      await wait(4500);
    }
    $('movie').classList.remove('show'); this.playing = false; au.pause(); window.__movieOn = false; Music.stop();
    Save.set('movie_' + key, true);
    done && done();
  },
};
// BGM鑑賞（タイトルの「おんがく」）。まだ着いていないステージの曲は「？？？」で、聞けるステージを出す
const MUSIC_LIST = [
  { f: 'bgm_title', name: 'ひだまりの部屋', sc: 'タイトル画面', from: 0 },
  { f: 'bgm_child', name: 'ミケと春のまどべ', sc: 'ステージ1〜4（幼少期）', from: 1 },
  { f: 'bgm_child_vo', name: 'ちいさなしっぽ', sc: 'ステージ1（幼少期）', from: 1, vo: true },
  { f: 'bgm_s2_vo', name: 'ランドセルの上で', sc: 'ステージ2（8歳の秋）', from: 2, vo: true },
  { f: 'bgm_s3_vo', name: 'さいごの日曜日', sc: 'ステージ3（9歳の夏）', from: 3, vo: true },
  { f: 'bgm_s4_vo', name: 'はじめてのシャッター', sc: 'ステージ4（10歳の冬）', from: 4, vo: true },
  { f: 'bgm_s5_vo', name: '縁側の約束', sc: 'ステージ5（11歳の夏）', from: 5, vo: true },
  { f: 'bgm_s6_vo', name: 'さくらの制服', sc: 'ステージ6（12歳の春）', from: 6, vo: true },
  { f: 'bgm_s7_vo', name: '放課後の音色', sc: 'ステージ7（13歳の秋）', from: 7, vo: true },
  { f: 'bgm_s8_vo', name: 'ドアの向こう', sc: 'ステージ8（14歳の冬）', from: 8, vo: true },
  { f: 'bgm_s9_vo', name: '梅のころ', sc: 'ステージ9（15歳の早春）', from: 9, vo: true },
  { f: 'bgm_s10_vo', name: '夏のコード', sc: 'ステージ10（16歳の夏）', from: 10, vo: true },
  { f: 'bgm_s11_vo', name: '白紙のままで', sc: 'ステージ11（17歳の秋）', from: 11, vo: true },
  { f: 'bgm_s12_vo', name: 'いってきます', sc: 'ステージ12（18歳の春）', from: 12, vo: true },
  { f: 'bgm_s13_vo', name: 'ベランダの星', sc: 'ステージ13（19歳の夏）', from: 13, vo: true },
  { f: 'bgm_s14_vo', name: 'ふたりぶんの鍋', sc: 'ステージ14（20歳の冬）', from: 14, vo: true },
  { f: 'bgm_s15_vo', name: 'ふたつめの鍵', sc: 'ステージ15（21歳の春）', from: 15, vo: true },
  { f: 'bgm_s16_vo', name: '一日一行', sc: 'ステージ16（22歳の秋）', from: 16, vo: true },
  { f: 'bgm_s17_vo', name: '片がわのスタンド', sc: 'ステージ17（23歳の冬）', from: 17, vo: true },
  { f: 'bgm_s18_vo', name: 'たいせつなもの', sc: 'ステージ18（24歳の春）', from: 18, vo: true },
  { f: 'bgm_grandma', name: 'おばあちゃんの縁側', sc: 'ステージ5・9（おばあちゃんの家）', from: 5 },
  { f: 'bgm_teen', name: '放課後のまどあかり', sc: 'ステージ6〜（思春期）', from: 6 },
  { f: 'bgm_teen_vo', name: 'まどあかりの帰り道', sc: 'ステージ7〜12（中学・高校）', from: 7, vo: true },
  { f: 'bgm_adult', name: 'ふたりだけのワンルーム', sc: 'ステージ13〜17（一人暮らし）', from: 13 },
  { f: 'bgm_adult_vo', name: 'ふたりぶんの灯り', sc: 'ステージ13〜17（一人暮らし）', from: 13, vo: true },
  { f: 'bgm_ending', name: 'あたらしい窓', sc: 'ステージ18・エンディング', from: 18 },
  { f: 'bgm_ending_vo', name: 'あたらしい窓で', sc: 'ステージ18・エンディング', from: 18, vo: true },
  { f: 'bgm_hidamari_vo', name: 'ひだまりの部屋で', sc: 'エンディングロール', from: 18, vo: true },
];
const MusicRoom = {
  cur: -1,
  reached() { // いままでに着いたステージ（クリアしたステージ・つづきのステージ）。開発モードはぜんぶ
    if (DEV) return 99;
    return Math.max(Progress.current(), ...Progress.cleared(), 1);
  },
  list() { const r = this.reached(); return MUSIC_LIST.map((m) => ({ ...m, ok: m.from <= r })); },
  open() {
    const L = this.list(), n = L.filter((m) => m.ok).length;
    // エンディングを見たら「おんがく」が、主人公のアルバム「ひだまりの部屋で」になる（うたの曲は、わたしが作った曲）
    const alb = !!Save.get('movie_final');
    $('music').classList.toggle('albmode', alb);
    $('music').querySelector('.phead .title').textContent = alb ? 'アルバム' : 'おんがく';
    if (alb) {
      const jk = ART.it18_jacket ? `<img src="assets/art/${ART.it18_jacket.file}" alt="">` : '';
      $('musicNote').innerHTML = `<div class="albhead">${jk}<div><b>ひだまりの部屋で</b><small>作詞・作曲：わたし</small><small>聞ける曲 ${n} / ${L.length}</small></div></div>`;
    } else $('musicNote').textContent = `聞ける曲 ${n} / ${L.length}　（ステージを進めると増えます）`;
    let tr = 0;
    $('musicList').innerHTML = L.map((m, i) => m.ok
      ? `<div class="murow${i === this.cur ? ' on' : ''}" data-i="${i}"><div class="pl">${i === this.cur ? '♪' : '▶'}</div><div class="tx"><div class="nm">${alb && m.vo ? 'Tr.' + (++tr) + '　' : ''}${m.name}</div><div class="sc">${m.sc}</div></div>${m.vo ? `<div class="tg">${alb ? 'わたしの歌' : 'うた'}</div>` : ''}</div>`
      : `<div class="murow lock"><div class="pl">🔒</div><div class="tx"><div class="nm">？？？</div><div class="sc">ステージ${m.from}で聞けます</div></div></div>`).join('');
    $('musicList').querySelectorAll('.murow[data-i]').forEach((el) => { el.onclick = () => this.play(+el.dataset.i); });
    this.bar();
    $('music').classList.add('show');
  },
  play(i) {
    const L = this.list(); if (!L[i] || !L[i].ok) return;
    this.cur = i;
    Music.listen(`assets/bgm/${L[i].f}.mp3`, () => { // 終わったら次の聞ける曲へ
      const ok = L.map((m, k) => k).filter((k) => L[k].ok);
      this.play(ok[(ok.indexOf(i) + 1) % ok.length]);
    });
    this.open();
  },
  bar() {
    const m = MUSIC_LIST[this.cur];
    $('muNow').textContent = m ? `♪ ${m.name}` : '曲をえらんでください';
    $('muStop').style.visibility = m ? 'visible' : 'hidden';
  },
  close() { // とじたら、タイトルの曲にもどす
    $('music').classList.remove('show');
    this.cur = -1; Music.stop(); Music.playEra(Save.get('movie_final') ? 'ending' : 'title', null); // クリアしたあとはエンディングの曲
  },
};
$('muStop').onclick = () => { Sound.play('ui_tap'); MusicRoom.cur = -1; Music.stop(); MusicRoom.open(); };
$('musicClose').onclick = () => { Sound.play('ui_tap'); MusicRoom.close(); };
$('boxClose').onclick = () => { Sound.play('ui_tap'); $('box').classList.remove('show'); };
$('bdClose').onclick = () => { Sound.play('ui_tap'); $('boxDetail').classList.remove('show'); };

// ---------- タイトル画面 ----------
const Title = (() => {
  let readyNow = false;
  let scene = null;
  const dust = () => document.querySelectorAll('.dust').forEach((el) => {
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = 9 + Math.random() * 10 + 's';
      p.style.animationDelay = -Math.random() * 18 + 's';
      const sz = 2 + Math.random() * 4; p.style.width = p.style.height = sz + 'px';
      el.appendChild(p);
    }
  });
  function showTitle() {
    setTitleArt();
    // タイトルがふわっと出きってから、はじめの画面を消す（同時に消すと、そのすきにゲーム画面が一瞬見える）
    $('title').classList.add('show');
    setTimeout(() => $('splash').classList.remove('show'), 700);
    $('btnContinue').disabled = !Save.get('started');
    $('btnSettings').style.display = 'none';
    $('btnStageSel').style.display = 'none';
    $('btnSee').style.display = 'none';
    Music.playEra(Save.get('movie_final') ? 'ending' : 'title', null); // クリアしたあとは、タイトルでエンディングの曲
  }
  function start() {
    Sound.unlock(); // 「タイトルへもどる」から来たときは、ここが最初のタップになる
    Sound.play('ui_tap');
    $('btnSettings').style.display = '';
    $('btnStageSel').style.display = '';
    $('btnSee').style.display = '';
    Music.fadeOut(1200);
    // お話の画面が出きってから、タイトルを消す（先に消すと、そのすきにゲーム画面が見える）
    scene.showIntro();
    // お話の画面（タイトルの下）が出きってから、タイトルをふわっと消す
    const t = $('title');
    setTimeout(() => { t.style.transition = 'opacity .6s ease'; t.style.opacity = '0'; }, 650);
    setTimeout(() => { t.classList.remove('show'); t.style.opacity = ''; t.style.transition = ''; }, 1300);
  }
  return {
    isReady: () => readyNow,
    ready(sc) {
      scene = sc;
      dust();
      $('verText').textContent = 'ver. ' + VERSION + (DEV ? '　開発モード' : '');
      $('availNote').textContent = `いまはステージ${maxPlayable()}まで遊べます`;
      // クソゲーパーティ（汚部屋おかたづけの「ひとりでプレイ」）から来たときは、もどるボタンを出す
      // ?back=<もどる先>。night-lab の https のページだけ受け付ける（ほかのサイトへは飛ばさない）
      try {
        const q = new URLSearchParams(location.search).get('back') || sessionStorage.getItem('okatazuke_back');
        if (q) {
          const u = new URL(q);
          if (u.protocol === 'https:' && /(^|\.)night-lab\.workers\.dev$/.test(u.hostname)) {
            sessionStorage.setItem('okatazuke_back', u.href);
            $('btnBack').href = u.href; $('btnBack').style.display = 'inline-block';
          }
        }
      } catch (e) { /* もどる先がおかしいときは出さない */ }
      if (sessionStorage.getItem('okatazuke_to_title')) { // ゲーム中の「タイトルへもどる」：はじめの画面を飛ばしてタイトルへ
        sessionStorage.removeItem('okatazuke_to_title');
        readyNow = true;
        $('splash').onclick = null;
        showTitle();
      } else if (sessionStorage.getItem('okatazuke_skip_title')) { // 「もう一度あそぶ」はタイトルを飛ばす
        sessionStorage.removeItem('okatazuke_skip_title');
        scene.showIntro(); // お話の画面を出してから、読みこみ画面を消す
        setTimeout(() => $('splash').classList.remove('show'), 50);
        return;
      }
      readyNow = true; setTitleArt();
      $('splashTap').textContent = 'タップしてはじめる';
      $('splash').onclick = () => { Sound.unlock(); Sound.play('page'); showTitle(); };
      if (window.__wantStart) { Sound.play('page'); showTitle(); } // 読み込み中にタップしていたら、そのまま進む
      $('btnContinue').onclick = () => { // まだ見ていない期の節目のムービーがあれば、先に見る
        const mk = pendingMovie(scene.stage.id);
        if (mk) { $('title').classList.remove('show'); MovieUI.play(mk, start); } else start();
      };
      $('btnNew').onclick = () => {
        if (Save.get('started') && !confirm('はじめからにすると、今までの記録（おもいで箱の中身も）が消えます。よいですか？')) return;
        Save.reset();
        if (scene.stage.id !== 1) return goStage(1); // 別のステージの部屋になっていたら作り直す
        start();
      };
      $('btnTitleSettings').onclick = () => $('btnSettings').onclick();
      $('btnMusic').onclick = () => { Sound.play('ui_tap'); MusicRoom.open(); };
      $('btnAlbum').onclick = () => { Sound.play('ui_tap'); Album.open(); };
      $('btnBox').onclick = () => { Sound.play('ui_tap'); Box.open(); };
    },
  };
})();

// 画面上の表示だけを持つシーン（部屋の拡大・移動の影響を受けない）
class UIScene extends Phaser.Scene {
  constructor() { super('ui'); }
  create() {
    this.cameras.main.setOrigin(0, 0).setZoom(DPR);
    this.scene.get('room').makeHud(this);
  }
}

function startGame() {
  new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W * DPR,
  height: H * DPR,
  backgroundColor: '#efe6da',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true },
  input: { activePointers: 2 },
  scene: [RoomScene, UIScene],
  });
}

// ---------- 設定画面 ----------
function setupSettings() {
  const ov = $('settings');
  const sync = () => {
    document.querySelectorAll('[name=bgmMode]').forEach((r) => { r.checked = r.value === Settings.get('bgmMode'); });
    $('bgmVol').value = Settings.get('bgmVol'); $('seVol').value = Settings.get('seVol');
  };
  $('btnSettings').onclick = () => { Sound.play('ui_tap'); sync(); $('btnGoTitle').style.display = $('title').classList.contains('show') ? 'none' : ''; ov.classList.add('show'); };
  $('btnSettingsClose').onclick = () => { Sound.play('ui_tap'); ov.classList.remove('show'); };
  document.querySelectorAll('[name=bgmMode]').forEach((r) => { r.onchange = () => { Settings.set('bgmMode', r.value); Music.restart(); }; });
  $('bgmVol').oninput = (e) => { Settings.set('bgmVol', +e.target.value); Music.volume(); };
  $('seVol').oninput = (e) => { Settings.set('seVol', +e.target.value); Music.volume(); };
  $('seVol').onchange = () => Sound.play('place_wood');
}
setupSettings();
Sound.load();

// 生成した絵の一覧を読んでから始める（無ければ仮の絵）
fetch('assets/art/art.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : {}))
  .catch(() => ({}))
  .then((j) => { ART = j || {}; startGame(); });

// はじめの画面の絵は、読み込みを待たずにすぐ出す（あとから絵が出ると、画面が1枚多く見える）
(() => {
  if (sessionStorage.getItem('okatazuke_skip_title')) { // 読み直してステージへ行くとき：タイトルは出さない
    $('splash').classList.add('quick');
    const n = +(sessionStorage.getItem('okatazuke_play') || 0);
    $('splashHint').textContent = n ? `ステージ ${n}` : '';
    return;
  }
  const f = Save.get('movie_final') ? 'it18_jacket.webp' : 'sc_s1_intro.webp';
  $('splashArt').style.backgroundImage = `url("assets/art/${f}")`;
})();

// 読み込みが終わる前にタップしたとき：音を使えるようにしておき、読み込みが終わったらそのまま始める
$('splash').onclick = () => {
  if (Title.isReady()) return;
  window.__wantStart = true;
  try { Sound.unlock(); } catch (e) { /* 音の準備ができなくても進める */ }
  $('splashTap').textContent = 'よみこみ中…　もうすぐ始まります';
};

// 開発モード：?movie=era1 でムービーをすぐ見る（テスト用。タイトルの上に出す）
if (DEV && new URLSearchParams(location.search).get('movie')) {
  const mk = new URLSearchParams(location.search).get('movie');
  window.addEventListener('load', () => setTimeout(() => MovieUI.play(mk, () => location.replace(location.pathname + '?dev=hidamari')), 1500));
}
