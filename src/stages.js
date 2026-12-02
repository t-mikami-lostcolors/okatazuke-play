// ステージデータ（試作はステージ1のみ）
// 座標はアイソメのタイル座標（room.w × room.d）。h は床からの高さ（px）
// scatter（散らかす位置）を書かなければ自動で決まる。kind で家具の見た目が決まる（無ければ id）
// 公開：みんなが遊べるのは、このステージまで（OKを出したら数字を上げる）。
// 作成中のステージは、URL に ?dev=hidamari を付けて開くと遊べる（その端末で開発モードになる。?dev=0 で戻る）
const PUBLISHED_UPTO = 2;

const STAGES = [
  {
    id: 1,
    chapter: 'ステージ 1',
    title: '7歳の春　子ども部屋',
    intro: 'その日、うちに\n小さな三毛猫がやってきた。\n\nちょうど衣替えの日。\n春の服を出して、\n部屋をかたづけよう。',
    ending: '名前は「ミケ」にした。\n\nミケは自分のベッドで\nまるくなって眠った。',
    era: 'child',      // BGM：assets/bgm/bgm_child.mp3（ボーカルは bgm_child_vo.mp3）
    amb: 'amb_spring', // 環境音
    introImg: 'sc_s1_intro',
    endingImg: 'sc_s1_ending',
    // bg：部屋の背景の絵（A奥・B右・C手前・D左の角の位置は、絵が届いてから合わせる）
    room: { w: 8, d: 8, floor: 0xe9d3b4, floorLine: 0xdcc29e, wallL: 0xf3e6d3, wallR: 0xf8eddf, trim: 0xd8c1a3,
      bg: { key: 'room_s1', A: [763, 390], B: [1316, 618], C: [773, 846], D: [220, 618], top: 54,
        floor: [[763, 392], [1362, 648], [768, 922], [173, 645]] }, // floor：絵の床の外周（奥・右・手前・左）。壁より手前に広く描かれている
      windows: [{ x0: 2.0, x1: 3.7, view: 'sakura' }], pictures: [{ y0: 6.5, y1: 7.5 }], rugs: [{ x0: 2.0, y0: 2.0, x1: 5.6, y1: 5.8 }] },
    catStart: [4.6, 3.4],
    furniture: [
      // 左の壁ぞい（flip：右の壁向きの絵を左右反転して使う）
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.218, 0.345], [0.436, 0.385], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        // hang：絵の中のハンガーの首の位置（服を掛ける）。uv：下の棚（ぼうし・ポシェット）
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34], [0.4, 5.5, 34], [0.4, 5.8, 34]] },
      { id: 'toybox', name: 'おもちゃ箱', art: 'f_toybox', flip: true, x: 0.15, y: 6.5, w: 1.1, d: 1.1, h: 30, color: 0xf0c75e, mode: 'pile' },
      // 右の壁ぞい
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.0, y: 0.15, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'desk', name: '学習机', kind: 'desk', art: 'f_desk', x: 1.7, y: 0, w: 2.1, d: 0.9, h: 46, color: 0xd2ae84, mode: 'on', placeScale: 0.62,
        uv: [[0.196, 0.354], [0.343, 0.397], [0.490, 0.440], [0.637, 0.489], [0.425, 0.322], [0.572, 0.369]],
        slots: [[2.1, 0.4, 46], [2.6, 0.45, 46], [3.1, 0.4, 46], [2.3, 0.65, 46], [2.85, 0.65, 46], [3.45, 0.6, 46]] },
      { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
        slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
      { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xf2b8c0, mode: 'on',
        uv: [[0.637, 0.286], [0.754, 0.334], [0.503, 0.401], [0.637, 0.458]],
        slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
      // 床
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      { id: 'catbed', name: 'ねこベッド', soft: true, catRest: true, art: 'f_catbed', x: 6.6, y: 6.5, w: 1.1, d: 1.1, h: 8, color: 0x9cc3d5, mode: 'on',
        slots: [[7.15, 7.05, 10], [6.95, 6.85, 10]] },
    ],
    // 箱：タップで開けると中の物（items の box が同じもの）が出てくる
    boxes: [
      { id: 'case', name: '衣装ケース', kind: 'case', art: 'box_case', x: 4.4, y: 4.6, w: 1.3, d: 0.8, h: 26 },
      { id: 'cardboard', name: 'おさがりの段ボール', kind: 'cardboard', art: 'box_cardboard', x: 2.4, y: 6.3, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_plant', x: 4.75, y: 0.4, z: 0, w: 32 },
      { key: 'd_clock', x: 0.02, y: 3.45, z: 114, w: 24, wall: true, flip: true },
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
      { key: 'd_poster', x: 0.02, y: 7.05, z: 62, w: 46, wall: true, flip: true },
    ],
    items: [
      // 本棚（6）
      { e: '📕', img: 'it_book_red', to: 'shelf', book: 'face', color: 0xd9534f }, { e: '📘', img: 'it_book_blue', to: 'shelf', book: 'face', color: 0x3b7dd8 },
      { e: '📗', img: 'it_book_green', to: 'shelf', book: 'face', color: 0x5cb85c }, { e: '📒', img: 'it1_book_yellow', to: 'shelf', book: 'face', color: 0xe8c040 },
      { e: '📔', img: 'it1_book_pink', to: 'shelf', book: 'face', color: 0xe890a8 }, { e: '📓', img: 'it1_book_purple', to: 'shelf', book: 'face', color: 0x8a6ab0 },
      // ベッド（4）
      { e: '🧸', img: 'it_teddy', to: 'bed', size: 46 }, { e: '🐰', img: 'it_bunny', to: 'bed', size: 46 },
      { e: '🐼', img: 'it1_panda', to: 'bed', size: 44, box: 'cardboard' }, { e: '🐶', img: 'it1_dog', to: 'bed', size: 44 },
      // おもちゃ箱（8）
      { e: '🧱', img: 'it_blocks', to: 'toybox' }, { e: '⚽', img: 'it_ball', to: 'toybox', size: 34 }, { e: '🚗', img: 'it_car', to: 'toybox', size: 40 },
      { e: '🎹', img: 'it1_xylophone', to: 'toybox', size: 44, box: 'cardboard' }, { e: '🚂', img: 'it1_train', to: 'toybox', size: 42, box: 'cardboard' },
      { e: '🧩', img: 'it1_puzzle', to: 'toybox', size: 40, box: 'cardboard' }, { e: '🦕', img: 'it1_dino', to: 'toybox', size: 42, box: 'cardboard' },
      { e: '🪀', img: 'it1_stacker', to: 'toybox', size: 38 },
      // 学習机（6）
      { e: '🖍️', img: 'it_crayons', to: 'desk', inDrawer: true }, { e: '✏️', img: 'it_pencil', to: 'desk', inDrawer: true, size: 40 }, { e: '🟥', img: 'it1_origami', to: 'desk', spot: 0, size: 38 },
      { e: '✂️', img: 'it1_scissors', to: 'desk', inDrawer: true, size: 36 }, { e: '🧴', img: 'it1_glue', to: 'desk', inDrawer: true, size: 32 }, { e: '📒', img: 'it1_sketchbook', to: 'desk', spot: 0, size: 42 },
      // ハンガーラック（5・衣装ケースの中）
      { e: '👗', img: 'it_dress', to: 'tansu', box: 'case' }, { e: '🧥', img: 'it1_coat', to: 'hanger', hang: true, size: 48, box: 'case' },
      { e: '🧶', img: 'it1_cardigan', to: 'hanger', hang: true, size: 46, box: 'case' }, { e: '👒', img: 'it1_hat', to: 'hanger', size: 40, box: 'case' },
      { e: '👜', img: 'it1_pochette', to: 'hanger', size: 36, box: 'case' },
      // タンス（7）
      { e: '👕', img: 'it_tshirt', to: 'tansu', color: 0x8fd3f4, slot: 2 }, { e: '🧦', img: 'it_socks', to: 'tansu', color: 0xeeeeee, slot: 0 },
      { e: '🩳', img: 'it1_shorts', to: 'tansu', color: 0xe8b070, slot: 1, box: 'case' }, { e: '👚', img: 'it1_blouse', to: 'tansu', color: 0xf4e0e8, slot: 2, box: 'case' },
      { e: '🩱', img: 'it1_pajamas', to: 'tansu', color: 0xc8d8f0, slot: 1 }, { e: '🧣', img: 'it1_hanky', to: 'tansu', color: 0xf0c0c8, slot: 0 },
      { e: '🧦', img: 'it1_tights', to: 'tansu', color: 0xe8e0f0, slot: 0 },
      // 洗濯かご（3）
      { e: '🛁', img: 'it1_bathtowel', to: 'basket', size: 44 }, { e: '👕', img: 'it1_dirtyshirt', to: 'basket', size: 40 }, { e: '🧤', img: 'it1_handtowel', to: 'basket', size: 34 },
      // ごみ箱（3）
      { e: '📄', img: 'it1_paperball', to: 'trash', size: 28 }, { e: '🍬', img: 'it1_candy', to: 'trash', size: 28 }, { e: '🧻', img: 'it1_tissuebox', to: 'trash', size: 34 }, { e: '🧦', img: 'it1_holesocks', to: 'trash', size: 30 },
      // 壁の棚（3）
      { e: '🎵', img: 'it1_musicbox', to: 'wallshelf', size: 34 }, { e: '🐷', img: 'it1_piggybank', to: 'wallshelf', size: 34 }, { e: '🔮', img: 'it1_snowglobe', to: 'wallshelf', size: 32 },
      // ねこベッド（2）
      { e: '🧶', img: 'it_yarn', to: 'catbed', size: 34 }, { e: '🔔', img: 'it1_bellball', to: 'catbed', size: 28 },
      // 思い出の品
      { e: '🧣', img: 'it_towel', memory: true, name: 'ぼろぼろのタオル',
        text: '子猫がくるまれていたタオル。\nまだ少し、あの日のにおいがする。' },
    ],
  },
  {
    id: 2,
    chapter: 'ステージ 2',
    title: '8歳の秋　子ども部屋',
    intro: 'ミケはすこし大きくなって、\nわたしのランドセルが\nお気に入りの場所になった。\n\n夏の服をしまって、\n秋の服を出そう。',
    ending: 'ランドセルの上で、\nミケがまるくなっている。\n\nあしたの準備は、\nミケが起きてからにしよう。',
    era: 'child', vo: 's2', amb: 'amb_autumn', cat: 'mike_young', // ボーカル曲はステージ専用の bgm_s2_vo.mp3（無ければ bgm_child_vo）
    introImg: 'sc_s2_intro', endingImg: 'sc_s2_ending',
    // ステージ1と同じ部屋（窓の外が秋）。絵が少しずれているので四隅は合わせ直してある
    room: { w: 8, d: 8, floor: 0xe9d3b4, floorLine: 0xdcc29e, wallL: 0xf3e6d3, wallR: 0xf8eddf, trim: 0xd8c1a3,
      bg: { key: 'room_s2', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
        floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'autumn' }], rugs: [] },
    catStart: [4.6, 3.4],
    furniture: [
      // 左の壁ぞい
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        // 背表紙の本は上の段にすきまなく1列、絵本は真ん中の段に表紙を前に
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        uvFace: [[0.218, 0.562], [0.436, 0.602]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34]] },
      { id: 'toybox', name: 'おもちゃ箱', art: 'f_toybox', flip: true, x: 0.15, y: 6.5, w: 1.1, d: 1.1, h: 30, color: 0xf0c75e, mode: 'pile' },
      // ランドセル掛けのフック（左の壁、おもちゃ箱の上）。pegs：絵の中のフックの位置。物はフックからつるす
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_hook', flip: true, x: 0.02, y: 6.55, w: 0.25, d: 1.4, h: 120, z0: 100, color: 0xd9a066, mode: 'on', placeScale: 0.6,
        uv: [[0.044, 0.38], [0.265, 0.515], [0.469, 0.64], [0.690, 0.785]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // 右の壁ぞい
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.0, y: 0.15, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'desk', name: '学習机', kind: 'desk', art: 'f_desk', x: 1.7, y: 0, w: 2.1, d: 0.9, h: 46, color: 0xd2ae84, mode: 'on', placeScale: 0.62,
        uv: [[0.196, 0.354], [0.343, 0.397], [0.490, 0.440], [0.637, 0.489], [0.425, 0.322], [0.572, 0.369]],
        slots: [[2.1, 0.4, 46], [2.6, 0.45, 46], [3.1, 0.4, 46], [2.3, 0.65, 46], [2.85, 0.65, 46], [3.45, 0.6, 46]] },
      { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
        slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
      // コルクボード（左の壁、タンスの上）：図工でかいた絵を貼る
      { id: 'board', name: 'コルクボード', kind: 'board', art: 'f_corkboard', artScale: 1.15, flip: true, side: 'L', wall: true, x: 0.02, y: 2.9, w: 0.15, d: 1.1, h: 40, z0: 116, uv: [[0.5, 0.5]], mode: 'on', pin: true, pinW: 30,
        slots: [[0.02, 3.45, 136]] },
      { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xf2b8c0, mode: 'on',
        uv: [[0.637, 0.286], [0.754, 0.334], [0.503, 0.401], [0.637, 0.458]],
        slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
      // 床
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
        uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
        slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
      // 夏服をしまう衣装ケース（ふたが開いたまま置いてある）。入れると「半分」→ 全部でふたが閉まる
      { id: 'summercase', name: '衣装ケース（夏服）', art: 'box_case_open', x: 2.3, y: 4.3, w: 1.3, d: 0.8, h: 26, color: 0xdfe7ea, mode: 'pile',
        fillArt: { half: 'box_case_half', full: 'box_case_half', closed: 'box_case' } },
    ],
    boxes: [
      { id: 'cardboard', name: '秋服と学校の物の段ボール', kind: 'cardboard', art: 'box_cardboard', x: 2.4, y: 6.3, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_clock', x: 6.55, y: 0.02, z: 150, w: 24, wall: true }, // ステージ2：タンスの上はコルクボードにしたので、右の壁へ
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
    ],
    items: [
      // 本棚（7）：教科書・ドリルは背表紙を前に、絵本は表紙を前に
      { e: '📗', img: 'it2_textbook_jp', to: 'shelf', book: 'spine', color: 0x6aa86a }, { e: '📘', img: 'it2_textbook_math', to: 'shelf', book: 'spine', color: 0x4a86c8 },
      { e: '📒', img: 'it2_textbook_sci', to: 'shelf', book: 'spine', color: 0xe8d070, box: 'cardboard' }, { e: '📕', img: 'it2_drill', to: 'shelf', book: 'spine', color: 0xe8a0b0, box: 'cardboard' },
      { e: '📙', img: 'it2_zukan', to: 'shelf', book: 'spine', color: 0xe39a3c },
      { e: '📕', img: 'it_book_red', to: 'shelf', book: 'face', color: 0xd9534f }, { e: '📒', img: 'it1_book_yellow', to: 'shelf', book: 'face', color: 0xf0c040 },
      // 学習机：引き出し（4）・机の上に重ねる（2）
      { e: '✏️', img: 'it2_pencilcase', to: 'desk', inDrawer: true, size: 40 }, { e: '🖍️', img: 'it2_colorpencils', to: 'desk', inDrawer: true },
      { e: '📗', img: 'it2_renrakucho', to: 'desk', inDrawer: true, size: 32, box: 'cardboard' }, { e: '⬜', img: 'it2_eraser', to: 'desk', inDrawer: true, size: 24, box: 'cardboard' },
      { e: '📓', img: 'it2_notebook', to: 'desk', spot: 0, size: 40 }, { e: '🖼️', img: 'it2_drawing', to: 'board', size: 42 },
      // フック（4）
      { e: '🎒', img: 'it2_randoseru', to: 'hook', size: 52 }, { e: '🧢', img: 'it2_hat', to: 'hook', size: 40 },
      { e: '👝', img: 'it2_lunchbag', to: 'hook', size: 36, box: 'cardboard' }, { e: '🎽', img: 'it2_gymbag', to: 'hook', size: 42 },
      // 衣装ケース＝夏服をしまう（6）
      { e: '👕', img: 'it2_summer_tee', to: 'summercase', size: 38 }, { e: '👗', img: 'it2_summer_dress', to: 'summercase', size: 42 },
      { e: '👒', img: 'it2_strawhat', to: 'summercase', size: 44 }, { e: '🩱', img: 'it2_swimsuit', to: 'summercase', size: 34 },
      { e: '🩳', img: 'it2_summer_shorts', to: 'summercase', size: 36 }, { e: '👘', img: 'it2_yukata', to: 'summercase', size: 44 },
      // タンス（6）
      { e: '👕', img: 'it2_pajamas', to: 'tansu', color: 0xf2c4d0, slot: 2 }, { e: '👗', img: 'it2_skirt', to: 'tansu', color: 0x9a6fb0, slot: 1 },
      { e: '👕', img: 'it2_longtee', to: 'tansu', color: 0xc8c8c8, slot: 1, box: 'cardboard' }, { e: '🧦', img: 'it_socks', to: 'tansu', color: 0xeeeeee, slot: 0 },
      { e: '🧦', img: 'it1_tights', to: 'tansu', color: 0xe8e0f0, slot: 0 }, { e: '🧣', img: 'it1_hanky', to: 'tansu', color: 0xf0c0c8, slot: 0 },
      // ハンガー（2）：上着
      { e: '🧥', img: 'it2_cardigan', to: 'hanger', hang: true, size: 46 }, { e: '🧥', img: 'it2_jacket', to: 'hanger', hang: true, size: 48, box: 'cardboard' },
      // 洗濯かご（3）
      { e: '👕', img: 'it2_gym_used', to: 'basket', size: 42 }, { e: '🧦', img: 'it2_dirtysocks', to: 'basket', size: 30 }, { e: '🛁', img: 'it1_bathtowel', to: 'basket', size: 44 },
      // ごみ箱（4）
      { e: '📄', img: 'it2_printball', to: 'trash', size: 28 }, { e: '🍬', img: 'it2_snackbag', to: 'trash', size: 30 },
      { e: '✏️', img: 'it2_brokenpencil', to: 'trash', size: 26 }, { e: '🧻', img: 'it1_tissuebox', to: 'trash', size: 34 },
      // おもちゃ箱（6）
      { e: '🪢', img: 'it2_jumprope', to: 'toybox', size: 40 }, { e: '🪀', img: 'it2_yoyo', to: 'toybox', size: 34 }, { e: '🪆', img: 'it2_doll', to: 'toybox', size: 42 },
      { e: '🃏', img: 'it2_cards', to: 'toybox', size: 36 }, { e: '🎯', img: 'it2_kendama', to: 'toybox', size: 38, box: 'cardboard' }, { e: '🧱', img: 'it_blocks', to: 'toybox' },
      // ベッド（2）
      { e: '🧸', img: 'it_teddy', to: 'bed', size: 46 }, { e: '🐰', img: 'it_bunny', to: 'bed', size: 46 },
      // キャットタワー（3）：ミケのおもちゃ
      { e: '🐭', img: 'it2_mousetoy', to: 'tower', size: 34 }, { e: '🪶', img: 'it2_cattoy', to: 'tower', size: 40 }, { e: '🔔', img: 'it1_bellball', to: 'tower', size: 28 },
      // 壁の棚（3）
      { e: '🌰', img: 'it2_acorns', to: 'wallshelf', size: 34 }, { e: '🎵', img: 'it1_musicbox', to: 'wallshelf', size: 34 }, { e: '🐷', img: 'it1_piggybank', to: 'wallshelf', size: 34 },
      // 思い出の品
      { e: '🎁', img: 'it2_whisker', memory: true, name: 'ミケのひげ',
        text: 'ミケのひげが一本、落ちていた。\nなんだかもったいなくて、\n小さな箱にしまっておいた。' },
    ],
  },
  {
    id: 3,
    chapter: 'ステージ 3',
    title: '9歳の夏　リビング',
    intro: '夏休み最後の日曜日。\n家族みんなで\nにぎやかに過ごした。\n\nみんなが散らかした\nリビングをかたづけよう。',
    ending: '夕方のリビングに、\nさっきまでの笑い声が\nまだ残っている。\n\nミケはキャットタワーのてっぺんで、\n大きなあくびをした。',
    era: 'child', amb: 'amb_living', cat: 'mike_young',
    introImg: 'sc_s3_intro', endingImg: 'sc_s3_ending',
    room: { w: 8, d: 7, floor: 0xdcc3a0, floorLine: 0xcbb08a, wallL: 0xf0e6d6, wallR: 0xf5ecdf, trim: 0xcdb595, paper: 'none',
      windows: [{ x0: 4.2, x1: 6.2, view: 'summer', curtain: 0xe7dcc4 }], pictures: [{ y0: 1.4, y1: 2.6, z0: 84, z1: 130, kind: 'family' }],
      rugs: [{ x0: 1.4, y0: 1.5, x1: 4.6, y1: 4.6, color: 0xe9e0cf, border: 0xb9a88a }] },
    furniture: [
      { id: 'sofa', name: 'ソファ', kind: 'sofa', soft: true, x: 0, y: 1.2, w: 1.0, d: 3.0, h: 20, color: 0x8fae9b, mode: 'on',
        slots: [[0.65, 1.7, 22], [0.65, 2.7, 22], [0.65, 3.6, 22]] },
      { id: 'table', name: 'テーブル', kind: 'table', x: 2.2, y: 2.3, w: 1.6, d: 1.2, h: 22, color: 0xc99d6e, mode: 'on',
        slots: [[2.6, 2.7, 22], [3.2, 2.7, 22], [2.9, 3.1, 22], [3.4, 3.2, 22]] },
      { id: 'tvboard', name: 'テレビ台', kind: 'tvboard', x: 1.4, y: 0, w: 2.4, d: 0.75, h: 30, color: 0x9b7656, mode: 'on',
        slots: [[1.75, 0.5, 30], [3.45, 0.5, 30], [2.6, 0.6, 30]] },
      { id: 'hook', name: 'コート掛け', kind: 'hook', x: 6.6, y: 0, w: 1.2, d: 0.35, h: 76, z0: 66, color: 0xb08a64, mode: 'on',
        slots: [[6.85, 0.22, 38], [7.25, 0.22, 38], [7.6, 0.22, 38]] },
      { id: 'shelf', name: '本棚', x: 0, y: 4.6, w: 0.7, d: 2.0, h: 100, color: 0xa47b58, mode: 'books', open: true },
      { id: 'rack', name: 'マガジンラック', x: 0.15, y: 6.65, w: 0.7, d: 0.3, h: 26, color: 0xb59670, mode: 'pile' },
      { id: 'toybox', name: 'おもちゃ箱', x: 6.8, y: 5.8, w: 1.0, d: 1.0, h: 30, color: 0xe7c06a, mode: 'pile' },
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, x: 7.0, y: 2.0, w: 0.9, d: 0.9, h: 84, color: 0xc9b08a, mode: 'on',
        slots: [[7.45, 2.45, 84]] },
    ],
    items: [
      { e: '🟠', img: 'it3_cushion_orange', to: 'sofa', size: 42 }, { e: '🟢', img: 'it3_cushion_green', to: 'sofa', size: 42 }, { e: '🧣', img: 'it3_blanket', to: 'sofa', size: 46 },
      { e: '☕', img: 'it3_mug_papa', to: 'table', size: 34 }, { e: '🍵', img: 'it3_mug_mama', to: 'table', size: 34 }, { e: '🍪', img: 'it3_snack', to: 'table', size: 38 },
      { e: '🎮', img: 'it3_controller', to: 'tvboard', size: 38 }, { e: '📟', img: 'it3_remote', to: 'tvboard', size: 34 },
      { e: '📔', img: 'it3_album', to: 'shelf', book: 'spine', color: 0x8a5a44 }, { e: '📙', img: 'it3_cookbook', to: 'shelf', book: 'spine', color: 0xe0a040 }, { e: '📗', img: 'it3_zukan', to: 'shelf', book: 'spine', color: 0x5a9a6a },
      { e: '📰', img: 'it3_newspaper', to: 'rack', size: 42 }, { e: '📖', img: 'it3_magazine', to: 'rack', size: 40 },
      { e: '🎲', img: 'it3_boardgame', to: 'toybox', size: 44 }, { e: '⚽', img: 'it_ball', to: 'toybox', size: 34 }, { e: '🏸', img: 'it3_badminton', to: 'toybox', size: 44 },
      { e: '👒', img: 'it3_strawhat', to: 'hook', size: 44 }, { e: '👜', img: 'it3_ecobag', to: 'hook', size: 42 }, { e: '🧥', img: 'it3_jacket', to: 'hook', size: 48 },
      { e: '🪶', img: 'it3_cattoy', to: 'tower', size: 36 },
      { e: '🖼️', img: 'it3_photo', memory: true, name: '家族の写真',
        text: 'ピクニックの日の写真。\nみんなで笑っているその端に、\nこっそりミケも写っていた。' },
    ],
  },
];

// 全18ステージの一覧（ステージ選択の画面で使う）。中身があるものは STAGES に入れる
const STAGE_LIST = [
  { id: 1, age: 7, title: '7歳の春', room: '子ども部屋' },
  { id: 2, age: 8, title: '8歳の秋', room: '子ども部屋' },
  { id: 3, age: 9, title: '9歳', room: 'リビング' },
  { id: 4, age: 10, title: '10歳', room: '子ども部屋' },
  { id: 5, age: 11, title: '11歳の夏', room: '祖母の家' },
  { id: 6, age: 12, title: '12歳', room: '子ども部屋' },
  { id: 7, age: 13, title: '13歳', room: '自分の部屋' },
  { id: 8, age: 14, title: '14歳', room: '自分の部屋' },
  { id: 9, age: 15, title: '15歳', room: '自分の部屋' },
  { id: 10, age: 16, title: '16歳', room: '自分の部屋' },
  { id: 11, age: 17, title: '17歳', room: '自分の部屋' },
  { id: 12, age: 18, title: '18歳', room: '自分の部屋' },
  { id: 13, age: 19, title: '19歳', room: 'ワンルーム' },
  { id: 14, age: 20, title: '20歳', room: 'ワンルーム' },
  { id: 15, age: 21, title: '21歳', room: '祖母の家' },
  { id: 16, age: 22, title: '22歳', room: 'ワンルーム' },
  { id: 17, age: 23, title: '23歳', room: 'ワンルーム' },
  { id: 18, age: 24, title: '24歳', room: 'あたらしい部屋' },
];

// 物の名前（持っているときに表示する）。絵の名前 → 名前。items に name があればそちらを使う
const ITEM_NAMES = {
  it2_textbook_sci: '理科の教科書', it2_drill: '漢字ドリル', it2_renrakucho: '連絡帳', it2_eraser: '消しゴム', it2_drawing: '図工でかいた絵', it2_lunchbag: '給食袋', it2_summer_tee: '半そでTシャツ', it2_summer_dress: '夏のワンピース', it2_strawhat: '麦わら帽子', it2_swimsuit: '水着', it2_summer_shorts: '短パン', it2_yukata: 'ゆかた', it2_longtee: '長そでシャツ', it2_jacket: '秋のジャンパー', it2_gym_used: '着た体操服', it2_dirtysocks: 'よごれたくつ下', it2_printball: 'くしゃくしゃのプリント', it2_snackbag: 'お菓子の袋', it2_brokenpencil: '折れた色えんぴつ', it2_kendama: 'けん玉', it2_cattoy: 'ねこじゃらし', it2_acorns: 'どんぐりのびん',
  it1_bathtowel: 'バスタオル', it1_bellball: 'すずのボール', it1_blouse: 'ブラウス', it1_book_pink: 'ピンクの絵本',
  it1_book_purple: 'むらさきの絵本', it1_book_yellow: '黄色い絵本', it1_candy: 'おかしの袋', it1_cardigan: 'カーディガン',
  it1_coat: '春のコート', it1_dino: 'きょうりゅう', it1_dirtyshirt: '着たシャツ', it1_dog: 'いぬのぬいぐるみ',
  it1_glue: 'のり', it1_handtowel: '手ぬぐい', it1_hanky: 'ハンカチ', it1_hat: 'ぼうし',
  it1_musicbox: 'オルゴール', it1_origami: 'おりがみ', it1_pajamas: 'パジャマ', it1_panda: 'パンダのぬいぐるみ',
  it1_paperball: '丸めた紙', it1_piggybank: 'ぶたの貯金箱', it1_pochette: 'ポシェット', it1_puzzle: 'パズル',
  it1_scissors: '子ども用はさみ', it1_shorts: '半ズボン', it1_sketchbook: 'らくがき帳', it1_snowglobe: 'スノードーム',
  it1_stacker: 'わなげのおもちゃ', it1_tights: 'タイツ', it1_tissuebox: 'からのティッシュ箱', it1_train: 'きしゃのおもちゃ',
  it1_xylophone: 'もっきん', it2_cardigan: 'カーディガン', it2_cards: 'トランプ', it2_colorpencils: '色えんぴつ',
  it2_doll: 'お人形', it2_gymbag: '体操服袋', it2_hat: '黄色い通学帽', it2_jumprope: 'なわとび',
  it2_mousetoy: 'ねずみのおもちゃ', it2_notebook: '自由帳', it2_pajamas: 'パジャマ', it2_pencilcase: 'ふでばこ',
  it2_randoseru: 'ランドセル', it2_skirt: 'スカート', it2_textbook_jp: '国語の教科書', it2_textbook_math: '算数の教科書',
  it2_yoyo: 'ヨーヨー', it2_zukan: '図鑑', it3_album: 'アルバム', it3_badminton: 'バドミントンのラケット',
  it3_blanket: 'ひざかけ', it3_boardgame: 'ボードゲーム', it3_cattoy: 'ねこじゃらし', it3_controller: 'ゲームのコントローラー',
  it3_cookbook: '料理の本', it3_cushion_green: '緑のクッション', it3_cushion_orange: 'オレンジのクッション', it3_ecobag: 'エコバッグ',
  it3_jacket: 'パパの上着', it3_magazine: '雑誌', it3_mug_mama: 'ママのマグカップ', it3_mug_papa: 'パパのマグカップ',
  it3_newspaper: '新聞', it3_remote: 'テレビのリモコン', it3_snack: 'お菓子の箱', it3_strawhat: '麦わら帽子',
  it3_zukan: '魚の図鑑', it_ball: 'ボール', it_blocks: '積み木', it_book_blue: '青い絵本',
  it_book_green: '緑の絵本', it_book_red: '赤い絵本', it_bunny: 'うさぎのぬいぐるみ', it_car: 'おもちゃの車',
  it_crayons: 'クレヨン', it_dress: 'ワンピース', it1_holesocks: '穴のあいたくつ下', it_pencil: 'えんぴつ', it_socks: 'くつ下',
  it_teddy: 'くまのぬいぐるみ', it_tshirt: 'Tシャツ', it_yarn: '毛糸玉',
};

// 物の素材（効果音を選ぶのに使う）。ここに無い物は、しまう先から決める（タンス・ハンガー・洗濯かご→布、ベッド→やわらかい、本棚→本、ほか→かたい物）
// cloth 布／soft ぬいぐるみ・やわらかい物／paper 紙／book 本／hard プラ・木のかたい物／glass ガラス／ceramic 陶器／metal 金属／bell 鈴
const ITEM_MAT = {
  it1_hat: 'cloth', it1_pochette: 'cloth', it2_hat: 'cloth', it2_lunchbag: 'cloth', it2_gymbag: 'cloth', it2_strawhat: 'cloth',
  it_teddy: 'soft', it_bunny: 'soft', it1_panda: 'soft', it1_dog: 'soft', it1_dino: 'soft', it2_doll: 'soft', it2_mousetoy: 'soft', it2_cattoy: 'soft', it_yarn: 'soft',
  it_towel: 'cloth', it1_holesocks: 'cloth',
  it1_paperball: 'paper', it2_printball: 'paper', it1_candy: 'paper', it2_snackbag: 'paper', it1_tissuebox: 'paper',
  it1_origami: 'paper', it1_sketchbook: 'paper', it2_drawing: 'paper', it2_renrakucho: 'paper', it2_notebook: 'paper', it2_cards: 'paper',
  it1_snowglobe: 'glass', it2_acorns: 'glass', it1_piggybank: 'ceramic', it1_scissors: 'metal', it1_xylophone: 'metal', it1_bellball: 'bell',
};
