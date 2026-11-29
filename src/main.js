// おかたづけゲーム 試作（仮の絵・ステージ1）
const W = 390, H = 760;
const TW = 62, TH = 31, OX = W / 2, OY = 300, WALL_H = 168, ROOM = 6;

function iso(x, y) { return { x: OX + (x - y) * TW / 2, y: OY + (x + y) * TH / 2 }; }
function up(p, h) { return { x: p.x, y: p.y - h }; }
function shade(color, f) {
  const r = Math.min(255, ((color >> 16) & 255) * f), g = Math.min(255, ((color >> 8) & 255) * f), b = Math.min(255, (color & 255) * f);
  return (r << 16) | (g << 8) | b;
}
const $ = (id) => document.getElementById(id);

class RoomScene extends Phaser.Scene {
  constructor() { super('room'); }

  create() {
    this.stage = STAGES[0];
    window.__scene = this; // 動作確認用
    this.started = false;
    this.remaining = this.stage.items.length;
    this.drawRoom();
    this.furniture = this.stage.furniture.map((f) => this.makeFurniture(f));
    this.items = this.stage.items.map((it, i) => this.makeItem(it, this.stage.scatter[i]));
    this.makeCat();
    this.makeHud();
    this.setupDrag();
    $('loading').style.display = 'none';
    this.showIntro();
  }

  // ---------- 部屋 ----------
  drawRoom() {
    const r = this.stage.room, g = this.add.graphics().setDepth(-10);
    const A = iso(0, 0), B = iso(ROOM, 0), C = iso(ROOM, ROOM), D = iso(0, ROOM);
    g.fillStyle(r.wallL).fillPoints([D, A, up(A, WALL_H), up(D, WALL_H)], true);
    g.fillStyle(r.wallR).fillPoints([A, B, up(B, WALL_H), up(A, WALL_H)], true);
    // 窓（右の壁）
    const w1 = iso(1.3, 0), w2 = iso(2.9, 0);
    g.fillStyle(0xcfe6f2).fillPoints([up(w1, 140), up(w2, 140), up(w2, 78), up(w1, 78)], true);
    g.lineStyle(4, 0xffffff).strokePoints([up(w1, 140), up(w2, 140), up(w2, 78), up(w1, 78)], true);
    const wm1 = iso(2.1, 0);
    g.lineStyle(3, 0xffffff).lineBetween(wm1.x, wm1.y - 140, wm1.x, wm1.y - 78);
    // 床
    g.fillStyle(r.floor).fillPoints([A, B, C, D], true);
    g.lineStyle(1, r.floorLine, 0.6);
    for (let i = 1; i < ROOM; i++) {
      const p = iso(i, 0), q = iso(i, ROOM); g.lineBetween(p.x, p.y, q.x, q.y);
    }
    // ラグ
    const R = [iso(1.4, 1.4), iso(4.2, 1.4), iso(4.2, 4.6), iso(1.4, 4.6)];
    g.fillStyle(0xf6e7d6).fillPoints(R, true);
    g.lineStyle(3, 0xe8c9a8).strokePoints(R, true);
    // 巾木
    g.lineStyle(4, r.trim).lineBetween(D.x, D.y, A.x, A.y).lineBetween(A.x, A.y, B.x, B.y);
    this.floorPoly = new Phaser.Geom.Polygon([A, B, C, D]);
  }

  makeFurniture(f) {
    const g = this.add.graphics();
    const A = iso(f.x, f.y), B = iso(f.x + f.w, f.y), C = iso(f.x + f.w, f.y + f.d), D = iso(f.x, f.y + f.d);
    const prism = (a, b, c, d, h, col) => {
      g.fillStyle(shade(col, 0.86)).fillPoints([d, c, up(c, h), up(d, h)], true);
      g.fillStyle(shade(col, 0.72)).fillPoints([b, c, up(c, h), up(b, h)], true);
      g.fillStyle(shade(col, 1.08)).fillPoints([up(a, h), up(b, h), up(c, h), up(d, h)], true);
    };
    prism(A, B, C, D, f.h, f.color);
    g.lineStyle(1.5, shade(f.color, 0.55), 0.5);
    if (f.open) { // 本棚の開いた面
      const ins = (t) => ({ x: B.x + (C.x - B.x) * t, y: B.y + (C.y - B.y) * t });
      const a = ins(0.06), b = ins(0.94);
      g.fillStyle(shade(f.color, 0.45)).fillPoints([up(a, 6), up(b, 6), up(b, f.h - 6), up(a, f.h - 6)], true);
      g.lineStyle(4, shade(f.color, 0.8));
      [f.h * 0.36, f.h * 0.7].forEach((hh) => g.lineBetween(a.x, a.y - hh, b.x, b.y - hh));
    }
    if (f.id === 'tansu') {
      [0.25, 0.5, 0.75].forEach((t) => g.lineBetween(B.x, B.y - f.h * t, C.x, C.y - f.h * t));
      g.fillStyle(0x8a6648);
      [0.13, 0.38, 0.63].forEach((t) => { const m = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 - f.h * t - 4 }; g.fillCircle(m.x, m.y, 2.5); });
    }
    if (f.id === 'desk') {
      g.lineBetween(D.x, D.y - f.h * 0.55, C.x, C.y - f.h * 0.55);
    }
    if (f.id === 'bed') { // 枕と掛け布団
      const pa = iso(f.x + 0.2, f.y + 0.15), pb = iso(f.x + f.w - 0.2, f.y + 0.15), pc = iso(f.x + f.w - 0.2, f.y + 0.75), pd = iso(f.x + 0.2, f.y + 0.75);
      [pa, pb, pc, pd].forEach((p) => { p.y -= f.h; });
      prism(pa, pb, pc, pd, 8, 0xffffff);
      const ba = iso(f.x, f.y + 1.0), bb = iso(f.x + f.w, f.y + 1.0);
      g.fillStyle(0xe59aa6).fillPoints([up(ba, f.h + 2), up(bb, f.h + 2), up(C, f.h + 2), up(D, f.h + 2)], true);
    }
    if (f.id === 'toybox') {
      g.lineStyle(2, 0xffffff, 0.8).lineBetween(D.x, D.y - f.h * 0.6, C.x, C.y - f.h * 0.6).lineBetween(B.x, B.y - f.h * 0.6, C.x, C.y - f.h * 0.6);
    }
    if (f.id === 'catbed') {
      const m = iso(f.x + f.w / 2, f.y + f.d / 2);
      g.fillStyle(0xf7f1e6).fillEllipse(m.x, m.y - f.h - 1, TW * 0.7, TH * 0.6);
    }
    const c = this.add.container(0, 0, [g]).setDepth(C.y);
    const pad = 14;
    const outline = [up(A, f.h), up(B, f.h), B, C, D, up(D, f.h)];
    const cx = outline.reduce((s, p) => s + p.x, 0) / 6, cy = outline.reduce((s, p) => s + p.y, 0) / 6;
    const big = outline.map((p) => { const dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy) || 1; return { x: p.x + dx / l * pad, y: p.y + dy / l * pad }; });
    const glow = this.add.graphics().setDepth(4000).setVisible(false);
    glow.lineStyle(3, 0xffffff, 0.9).strokePoints(outline, true);
    return { ...f, c, outline, poly: new Phaser.Geom.Polygon(big), glow, top: { x: cx, y: up(iso(f.x + f.w / 2, f.y + f.d / 2), f.h).y }, used: 0 };
  }

  furnitureAt(x, y, prefer) {
    // 重なっているときは、正解の家具→手前の家具の順で優先（取り違えでイライラさせない）
    const hits = this.furniture.filter((f) => Phaser.Geom.Polygon.Contains(f.poly, x, y));
    if (prefer && hits.some((f) => f.id === prefer)) return hits.find((f) => f.id === prefer);
    hits.sort((a, b) => b.c.depth - a.c.depth);
    return hits[0] || null;
  }

  // ---------- 物 ----------
  makeItem(it, pos) {
    const p = iso(pos[0] + (Math.random() - 0.5) * 0.2, pos[1] + (Math.random() - 0.5) * 0.2);
    const shadow = this.add.ellipse(0, 2, 30, 10, 0x6b5440, 0.18);
    const t = this.add.text(0, 0, it.e, { fontSize: '30px', padding: { top: 6, bottom: 2 } }).setOrigin(0.5, 0.9);
    t.setAngle(Phaser.Math.Between(-25, 25));
    const c = this.add.container(p.x, p.y, [shadow, t]).setDepth(p.y + 1);
    c.setSize(46, 46);
    c.setInteractive(new Phaser.Geom.Rectangle(0, -15, 46, 46), Phaser.Geom.Rectangle.Contains);
    const item = { ...it, c, t, shadow, done: false };
    c.item = item;
    if (it.memory) {
      // 思い出の品は少し光らせる
      this.tweens.add({ targets: t, scale: 1.08, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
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
      this.wasDrag = true;
      c.from = { x: c.x, y: c.y };
      c.setDepth(5000);
      c.item.t.setAngle(0);
      this.tweens.add({ targets: c, scale: 1.15, duration: 120 });
      c.item.shadow.setPosition(0, LIFT * 0.4).setAlpha(0.6);
      Sound.pick();
      this.hint.setAlpha(0);
    });
    this.input.on('drag', (p, c) => {
      if (!this.started || c.item.done) return;
      c.setPosition(p.x, p.y - LIFT);
      this.setHover(this.furnitureAt(c.x, c.y, c.item.to));
    });
    this.input.on('dragend', (p, c) => {
      if (!this.started || c.item.done) return;
      this.setHover(null);
      c.item.shadow.setPosition(0, 2).setAlpha(1);
      const f = this.furnitureAt(c.x, c.y, c.item.to);
      if (f && f.id === c.item.to) return this.place(c.item, f);
      this.tweens.add({ targets: c, scale: 1, duration: 120 });
      if (f) { // 違う場所
        Sound.wrong();
        this.tweens.add({ targets: f.c, x: { from: -4, to: 4 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => f.c.setX(0) });
        this.tweens.add({ targets: c, x: c.from.x, y: c.from.y, duration: 380, ease: 'Back.out', onComplete: () => c.setDepth(c.y + 1) });
        this.say(`${f.name}じゃないみたい`);
      } else if (Phaser.Geom.Polygon.Contains(this.floorPoly, c.x, c.y)) {
        Sound.drop(); c.setDepth(c.y + 1);
      } else {
        this.tweens.add({ targets: c, x: c.from.x, y: c.from.y, duration: 300, ease: 'Quad.out', onComplete: () => c.setDepth(c.y + 1) });
      }
    });
  }

  setHover(f) {
    if (this.hover === f) return;
    if (this.hover) this.hover.glow.setVisible(false);
    this.hover = f;
    if (f) { f.glow.setVisible(true); this.label.setText(f.name).setPosition(f.top.x, f.top.y - 18).setAlpha(1); }
    else this.label.setAlpha(0);
  }

  place(item, f) {
    item.done = true;
    const c = item.c;
    c.disableInteractive();
    item.shadow.setVisible(false);
    if (f.mode === 'inside') {
      this.tweens.add({ targets: c, x: f.top.x, y: f.top.y, scale: 0.2, alpha: 0, duration: 260, ease: 'Quad.in',
        onComplete: () => { this.bounce(f); this.sparkle(f.top.x, f.top.y); Sound.place(); } });
    } else {
      const s = f.slots[Math.min(f.used, f.slots.length - 1)];
      const extra = Math.max(0, f.used - f.slots.length + 1) * 6;
      f.used++;
      const p = up(iso(s[0], s[1]), s[2] + extra);
      c.setDepth(f.c.depth + 1 + f.used * 0.01);
      this.tweens.add({ targets: c, x: p.x, y: p.y, scale: 0.72, duration: 260, ease: 'Back.out',
        onComplete: () => { this.sparkle(p.x, p.y - 12); Sound.place(); } });
      if (f.id === 'catbed') this.catTo(p, true);
    }
    this.countDown();
  }

  bounce(f) { this.tweens.add({ targets: f.c, y: -5, duration: 90, yoyo: true, ease: 'Quad.out' }); }

  sparkle(x, y) {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      const s = this.add.text(x, y, '✦', { fontSize: '12px', color: '#fff6c8' }).setOrigin(0.5).setDepth(6000);
      this.tweens.add({ targets: s, x: x + Math.cos(a) * 26, y: y + Math.sin(a) * 20 - 8, alpha: 0, scale: 0.4, duration: 520, ease: 'Quad.out', onComplete: () => s.destroy() });
    }
  }

  // ---------- 思い出の品 ----------
  openMemory(item) {
    Sound.pick();
    $('memIcon').textContent = item.e;
    $('memName').textContent = item.name;
    $('memText').textContent = item.text;
    $('memory').classList.add('show');
    const close = (keep) => {
      $('memory').classList.remove('show');
      $('memKeep').onclick = $('memLet').onclick = null;
      item.done = true;
      item.c.disableInteractive();
      this.tweens.killTweensOf(item.t);
      item.shadow.setVisible(false);
      if (keep) {
        try { const k = JSON.parse(localStorage.getItem('okatazuke_kept') || '[]'); k.push(item.name); localStorage.setItem('okatazuke_kept', JSON.stringify(k)); } catch (e) {}
        const b = this.memBox;
        c2(this, item.c, b.x, b.y);
        this.say('おもいで箱にしまった');
      } else {
        this.tweens.add({ targets: item.c, y: item.c.y - 40, alpha: 0, duration: 1200, ease: 'Sine.out' });
        this.sparkle(item.c.x, item.c.y - 20);
        this.say('ありがとう、またね');
      }
      Sound.place();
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
    const p = iso(3.6, 3.9);
    this.cat = this.add.container(p.x, p.y, [g]).setDepth(p.y);
    this.catBody = g;
    // 猫はドラッグのじゃまをしないよう当たり判定を持たせず、タップだけ拾う
    this.input.on('pointerup', (p) => {
      if (!this.started || this.wasDrag) { this.wasDrag = false; return; }
      if (Phaser.Math.Distance.Between(p.x, p.y, this.cat.x + 4 * this.cat.scaleX, this.cat.y - 16) > 24) return;
      Sound.meow();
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
      p = iso(Phaser.Math.FloatBetween(1.4, 4.2), Phaser.Math.FloatBetween(1.5, 5.4));
      if (!this.furnitureAt(p.x, p.y)) break;
    }
    this.catTo(p, false);
  }

  catTo(p, rest) {
    const cat = this.cat;
    this.tweens.killTweensOf(cat);
    cat.scaleX = p.x < cat.x ? -1 : 1;
    const dist = Phaser.Math.Distance.Between(cat.x, cat.y, p.x, p.y);
    this.tweens.add({ targets: cat, x: p.x, y: p.y, duration: Math.max(400, dist * 9), ease: 'Sine.inOut',
      onUpdate: () => cat.setDepth(rest ? 4500 : cat.y),
      onComplete: () => { if (rest) { this.catRest = this.time.now + 9000; Sound.meow(); } } });
    this.tweens.add({ targets: this.catBody, y: -3, duration: 140, yoyo: true, repeat: Math.floor(dist / 30) });
  }

  // ---------- 画面表示 ----------
  makeHud() {
    const st = { fontFamily: 'sans-serif', color: '#8a7462' };
    this.add.text(18, 26, this.stage.title, { ...st, fontSize: '14px' }).setDepth(7000);
    this.left = this.add.text(W - 18, 26, '', { ...st, fontSize: '14px' }).setOrigin(1, 0).setDepth(7000);
    this.hint = this.add.text(W / 2, 580, '床に散らかった物を\nしまう場所へ運ぼう', { ...st, fontSize: '15px', align: 'center', lineSpacing: 8 }).setOrigin(0.5).setDepth(7000);
    this.msg = this.add.text(W / 2, 640, '', { ...st, fontSize: '14px' }).setOrigin(0.5).setDepth(7000).setAlpha(0);
    this.label = this.add.text(0, 0, '', { ...st, fontSize: '12px', color: '#ffffff', backgroundColor: '#a88b70', padding: { x: 6, y: 3 } }).setOrigin(0.5).setDepth(7000).setAlpha(0);
    this.memBox = this.add.text(W - 40, H - 50, '📦', { fontSize: '30px', padding: { top: 6 } }).setOrigin(0.5).setDepth(7000);
    this.add.text(W - 40, H - 22, 'おもいで箱', { ...st, fontSize: '10px' }).setOrigin(0.5).setDepth(7000);
    this.updateLeft();
  }

  say(text) {
    this.msg.setText(text).setAlpha(1);
    this.tweens.killTweensOf(this.msg);
    this.tweens.add({ targets: this.msg, alpha: 0, delay: 1400, duration: 600 });
  }

  updateLeft() { this.left.setText(`のこり ${this.remaining}`); }

  countDown() {
    this.remaining--;
    this.updateLeft();
    if (this.remaining <= 0) this.time.delayedCall(900, () => this.finish());
  }

  showIntro() {
    $('introChapter').textContent = this.stage.chapter;
    $('introTitle').textContent = this.stage.title;
    $('introStory').textContent = this.stage.intro;
    const ov = $('intro');
    ov.classList.add('show');
    ov.onclick = () => {
      ov.onclick = null;
      Sound.unlock();
      ov.classList.remove('show');
      this.snapRoom((img) => { this.before = img.src; });
      this.started = true;
    };
  }

  // 部屋の部分だけを撮る（片付け前・後の比較写真用）
  snapRoom(cb) {
    const top = OY - WALL_H - 14, h = ROOM * TH + WALL_H + 28;
    this.game.renderer.snapshotArea(0, top, W, h, cb);
  }

  finish() {
    this.started = false;
    Sound.done();
    this.left.setText('');
    this.snapRoom((img) => {
      $('imgBefore').src = this.before || '';
      $('imgAfter').src = img.src;
      $('endStory').textContent = this.stage.ending;
      this.time.delayedCall(500, () => $('ending').classList.add('show'));
    });
  }
}

$('btnRetry').onclick = () => location.reload();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#efe6da',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true },
  input: { activePointers: 1 },
  scene: RoomScene,
});
