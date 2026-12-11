// ステージデータ（試作はステージ1のみ）
// 座標はアイソメのタイル座標（room.w × room.d）。h は床からの高さ（px）
// scatter（散らかす位置）を書かなければ自動で決まる。kind で家具の見た目が決まる（無ければ id）
// 公開：みんなが遊べるのは、このステージまで（OKを出したら数字を上げる）。
// 作成中のステージは、URL に ?dev=hidamari を付けて開くと遊べる（その端末で開発モードになる。?dev=0 で戻る）
const PUBLISHED_UPTO = 17;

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
      { e: '🧣', img: 'it_towel', memory: true, unique: 'towel', name: 'ぼろぼろのタオル', // 捨てられない思い出の物（このあとのステージにもずっとある）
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
      { e: '🧣', img: 'it_towel', to: 'bed', size: 40, unique: 'towel' }, // ステージ1のタオル（ユニーク品）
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
    era: 'child', vo: 's3', amb: 'amb_living', cat: 'mike_young', // ボーカル曲はステージ専用の bgm_s3_vo.mp3（無ければ bgm_child_vo）
    introImg: 'sc_s3_intro', endingImg: 'sc_s3_ending',
    // リビング（ステージ1の部屋の絵を見本に作ったので、四隅はステージ1と同じ）
    room: { w: 8, d: 8, floor: 0xd9a66a, floorLine: 0xc89058, wallL: 0xf6ead2, wallR: 0xf3e4cc, trim: 0xe8d8c0,
      bg: { key: 'room_s3', A: [763, 390], B: [1316, 618], C: [773, 846], D: [220, 618], top: 54,
        floor: [[763, 392], [1362, 648], [768, 922], [173, 645]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'summer' }], rugs: [] },
    catStart: [4.4, 4.4],
    furniture: [
      // 右の壁ぞい（窓の下にソファ）
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 5.25, y: 0.2, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'sofa', name: 'ソファ', kind: 'sofa', soft: true, art: 'f_sofa', x: 1.7, y: 0.05, w: 3.0, d: 1.2, h: 30, color: 0x9fb08a, mode: 'on', placeScale: 0.6,
        uv: [[0.21, 0.45], [0.39, 0.53], [0.57, 0.62], [0.47, 0.44]],
        slots: [[2.3, 0.6, 30], [3.1, 0.6, 30], [3.9, 0.6, 30], [3.3, 0.4, 40]] },
      // コート掛け（右の壁のフック）。pegs：絵の中のフックの位置。物はフックからつるす
      { id: 'hook', name: 'コート掛け', kind: 'hook', wall: true, art: 'f_coatstand', artScale: 1.3, x: 5.2, y: 0.02, w: 1.6, d: 0.25, h: 40, z0: 100, color: 0xb07a50, mode: 'on', placeScale: 0.5,
        uv: [[0.18, 0.53], [0.37, 0.58], [0.54, 0.63], [0.71, 0.69]], pegs: true,
        slots: [[5.5, 0.2, 100], [5.9, 0.2, 100], [6.3, 0.2, 100], [6.7, 0.2, 100]] },
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 0.3, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
        uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
        slots: [[7.4, 0.8, 100], [7.2, 0.6, 60], [7.4, 0.9, 10]] },
      // 左の壁ぞい（flip：右の壁向きの絵を左右反転して使う）
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        uvFace: [[0.218, 0.562], [0.436, 0.602]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tvboard', name: 'テレビ台', art: 'f_tvboard', flip: true, x: 0, y: 2.9, w: 0.8, d: 2.4, h: 34, color: 0x9b7656, mode: 'drawer' },
      { id: 'rack', name: 'マガジンラック', art: 'f_magrack', flip: true, x: 0.1, y: 5.7, w: 0.6, d: 0.8, h: 30, color: 0xd8b888, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_magrack_half', full: 'f_magrack_full', closed: 'f_magrack_full' } },
      // 床
      { id: 'table', name: 'ローテーブル', kind: 'table', art: 'f_lowtable', x: 2.3, y: 2.3, w: 1.8, d: 1.0, h: 20, color: 0xd89a5a, mode: 'on', placeScale: 0.55,
        uv: [[0.17, 0.33], [0.39, 0.40], [0.61, 0.47], [0.83, 0.54]],
        slots: [[2.7, 2.6, 20], [3.2, 2.8, 20], [3.7, 3.0, 20], [3.2, 2.5, 20]] },
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.4, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      { id: 'toybox', name: 'おもちゃ箱', art: 'f_toybox', x: 6.6, y: 6.4, w: 1.1, d: 1.1, h: 30, color: 0xf0c75e, mode: 'pile' },
      // ランドセル（ふたを開けて床に置いてある）。宿題を入れると「入った」→ 全部でふたが閉まる
      { id: 'randoseru', name: 'ランドセル', art: 'f_randoseru', x: 3.6, y: 6.6, w: 0.7, d: 0.6, h: 34, color: 0xc83a3a, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_randoseru_half', full: 'f_randoseru_half', closed: 'f_randoseru_closed' } },
    ],
    boxes: [
      { id: 'cardboard', name: '外遊びの道具の段ボール', kind: 'cardboard', art: 'box_cardboard', x: 4.9, y: 4.6, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_clock', x: 4.75, y: 0.02, z: 150, w: 24, wall: true },
      { key: 'd_plant', x: 0.3, y: 7.4, z: 0, w: 34 },
      { key: 'd_rug_s3', rug: true, x0: 1.5, y0: 1.5, x1: 5.1, y1: 4.7 }, // テーブルの下のラグ（絵が届くまでは出ない）
    ],
    items: [
      // ソファ（4）
      { e: '🟠', img: 'it3_cushion_orange', to: 'sofa', size: 42 }, { e: '🟢', img: 'it3_cushion_green', to: 'sofa', size: 42 },
      { e: '🧣', img: 'it3_blanket', to: 'sofa', size: 46 }, { e: '🐬', img: 'it3_dolphin', to: 'sofa', size: 42 },
      // ローテーブル（4）
      { e: '☕', img: 'it3_mug_papa', to: 'table', size: 32 }, { e: '🍵', img: 'it3_mug_mama', to: 'table', size: 32 },
      { e: '🧻', img: 'it3_tissue', to: 'table', size: 36 }, { e: '🌻', img: 'it3_vase', to: 'table', size: 40 },
      // テレビ台の引き出し（5）
      { e: '🎮', img: 'it3_controller', to: 'tvboard', color: 0xeeeeee, slot: 0, size: 36 }, { e: '📟', img: 'it3_remote', to: 'tvboard', color: 0x333333, slot: 0, size: 32 },
      { e: '💿', img: 'it3_gamesoft', to: 'tvboard', color: 0x9a7ad0, slot: 1, size: 30 }, { e: '📀', img: 'it3_dvd', to: 'tvboard', color: 0x4a86c8, slot: 1, size: 34 },
      { e: '🔋', img: 'it3_battery', to: 'tvboard', color: 0x6a9a4a, slot: 0, size: 26 },
      // 本棚（5）：ふつうの本は背表紙を前に、絵本は表紙を前に
      { e: '📔', img: 'it3_album', to: 'shelf', book: 'spine', color: 0x8a5a44 }, { e: '📙', img: 'it3_cookbook', to: 'shelf', book: 'spine', color: 0xe0a040 },
      { e: '📗', img: 'it3_zukan', to: 'shelf', book: 'spine', color: 0x5a9a6a }, { e: '📘', img: 'it3_guidebook', to: 'shelf', book: 'spine', color: 0x6a9ac8 },
      { e: '📕', img: 'it3_picturebook', to: 'shelf', book: 'face', color: 0x3ab0b0 },
      // マガジンラック（4）
      { e: '📰', img: 'it3_newspaper', to: 'rack', size: 40 }, { e: '📖', img: 'it3_magazine', to: 'rack', size: 38 },
      { e: '🗞️', img: 'it3_flyer', to: 'rack', size: 36 }, { e: '🎆', img: 'it3_pamphlet', to: 'rack', size: 34 },
      // コート掛け（4）
      { e: '👒', img: 'it3_strawhat', to: 'hook', size: 42 }, { e: '👜', img: 'it3_ecobag', to: 'hook', size: 40 },
      { e: '🧥', img: 'it3_jacket', to: 'hook', size: 48 }, { e: '🦗', img: 'it3_insectcage', to: 'hook', size: 38, box: 'cardboard' },
      // おもちゃ箱（6）
      { e: '🎲', img: 'it3_boardgame', to: 'toybox', size: 44 }, { e: '⚽', img: 'it_ball', to: 'toybox', size: 32 },
      { e: '🏸', img: 'it3_badminton', to: 'toybox', size: 44, box: 'cardboard' }, { e: '🔫', img: 'it3_watergun', to: 'toybox', size: 38, box: 'cardboard' },
      { e: '🫧', img: 'it3_bubbles', to: 'toybox', size: 32, box: 'cardboard' }, { e: '🥏', img: 'it3_frisbee', to: 'toybox', size: 38, box: 'cardboard' },
      // キャットタワー（2）：ミケのおもちゃ
      { e: '🪶', img: 'it3_cattoy', to: 'tower', size: 38 }, { e: '🔔', img: 'it1_bellball', to: 'tower', size: 28 },
      { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, // ステージ1のタオル（ユニーク品）
      // ランドセル（5）：あしたの準備
      { e: '📒', img: 'it3_diary', to: 'randoseru', size: 36 }, { e: '📘', img: 'it3_drill', to: 'randoseru', size: 34 },
      { e: '📜', img: 'it3_research', to: 'randoseru', size: 38 }, { e: '📗', img: 'it3_asagao', to: 'randoseru', size: 34 },
      { e: '✏️', img: 'it2_pencilcase', to: 'randoseru', size: 36 },
      // ごみ箱（5）
      { e: '🍬', img: 'it2_snackbag', to: 'trash', size: 30 }, { e: '🥫', img: 'it3_can', to: 'trash', size: 28 },
      { e: '🍦', img: 'it3_icestick', to: 'trash', size: 24 }, { e: '🎇', img: 'it3_fireworks', to: 'trash', size: 30 },
      { e: '🧻', img: 'it3_tissueball', to: 'trash', size: 24 },
      // 洗濯かご（3）
      { e: '🛁', img: 'it3_bathtowel', to: 'basket', size: 44 }, { e: '🩱', img: 'it3_swimsuit', to: 'basket', size: 34 }, { e: '🧦', img: 'it3_socks', to: 'basket', size: 30 },
      // 思い出の品
      { e: '🖼️', img: 'it3_photo', memory: true, unique: 'family_photo', name: '家族の写真', // 捨てられない思い出の物（思春期のけんかのステージで、ごみ箱が正解になる）
        text: 'ピクニックの日の写真。\nみんなで笑っているその端に、\nこっそりミケも写っていた。' },
    ],
  },
  {
    id: 4,
    chapter: 'ステージ 4',
    title: '10歳の冬　子ども部屋',
    intro: 'クリスマスの朝、\nまくらもとにカメラがあった。\n\nきのうのパーティーで\n散らかった部屋を\nかたづけよう。',
    ending: '窓の外は、まっしろな雪。\n\nはじめてのシャッターで、\nまどべのミケを撮った。\nすこしぶれたけど、\nいちばんの一枚になった。',
    era: 'child', vo: 's4', amb: 'amb_winter', cat: 'mike_adult', // ここからミケは大人の猫
    introImg: 'sc_s4_intro', endingImg: 'sc_s4_ending',
    // ステージ2の部屋を見本にした冬の部屋（四隅はステージ2と同じ。壁にクリスマスの飾り）
    room: { w: 8, d: 8, floor: 0xe9d3b4, floorLine: 0xdcc29e, wallL: 0xf3e6d3, wallR: 0xf8eddf, trim: 0xd8c1a3,
      bg: { key: 'room_s4', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
        floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'winter' }], rugs: [] },
    catStart: [4.6, 3.4],
    furniture: [
      // 左の壁ぞい
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34]] },
      { id: 'toybox', name: 'おもちゃ箱', art: 'f_toybox', flip: true, x: 0.15, y: 6.5, w: 1.1, d: 1.1, h: 30, color: 0xf0c75e, mode: 'pile' },
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_hook', flip: true, x: 0.02, y: 6.55, w: 0.25, d: 1.4, h: 120, z0: 100, color: 0xd9a066, mode: 'on', placeScale: 0.6,
        uv: [[0.044, 0.38], [0.265, 0.515], [0.469, 0.64], [0.690, 0.785]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // コルクボード（左の壁、タンスの上）：クリスマスカードなどを4まい貼る
      { id: 'board', name: 'コルクボード', kind: 'board', art: 'f_corkboard', artScale: 1.15, flip: true, side: 'L', wall: true, x: 0.02, y: 2.9, w: 0.15, d: 1.1, h: 40, z0: 116,
        uv: [[0.30, 0.34], [0.70, 0.34], [0.30, 0.70], [0.70, 0.70]], mode: 'on', pin: true, pinW: 22,
        slots: [[0.02, 3.2, 140], [0.02, 3.7, 140], [0.02, 3.2, 128], [0.02, 3.7, 128]] },
      // 右の壁ぞい
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.0, y: 0.15, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'desk', name: '学習机', kind: 'desk', art: 'f_desk', x: 1.7, y: 0, w: 2.1, d: 0.9, h: 46, color: 0xd2ae84, mode: 'on', placeScale: 0.62,
        uv: [[0.196, 0.354], [0.343, 0.397], [0.490, 0.440], [0.637, 0.489], [0.425, 0.322], [0.572, 0.369]],
        slots: [[2.1, 0.4, 46], [2.6, 0.45, 46], [3.1, 0.4, 46], [2.3, 0.65, 46], [2.85, 0.65, 46], [3.45, 0.6, 46]] },
      { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 4.45, y: 0, w: 1.35, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on', // 壁のリースにかからないよう、窓とベッドのあいだへ
        slots: [[4.7, 0.22, 91], [5.1, 0.22, 91], [5.5, 0.22, 91]] },
      { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xf2b8c0, mode: 'on',
        uv: [[0.637, 0.286], [0.754, 0.334], [0.503, 0.401], [0.637, 0.458]],
        slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
      // 床
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
        uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
        slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
    ],
    boxes: [
      { id: 'cardboard', name: 'プレゼントの箱', kind: 'cardboard', art: 'box_cardboard', x: 2.4, y: 6.3, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_rug_s4', rug: true, x0: 2.0, y0: 4.3, x1: 6.3, y1: 7.8 }, // 手前の床に冬のラグ
      { key: 'd_xmastree', x: 7.35, y: 5.1, z: 0, w: 64 }, // 小さなツリー（右の手前、洗濯かごとキャットタワーのあいだ）
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
    ],
    items: [
      // 本棚（5）：ぜんぶ背表紙を前に
      { e: '📗', img: 'it4_book_gift', to: 'shelf', book: 'spine', color: 0x2f6a44, box: 'cardboard' }, { e: '📕', img: 'it4_manga1', to: 'shelf', book: 'spine', color: 0xf08aa8 },
      { e: '📘', img: 'it4_manga2', to: 'shelf', book: 'spine', color: 0x8cc0e8 }, { e: '📘', img: 'it4_zukan', to: 'shelf', book: 'spine', color: 0x2a3a6a },
      { e: '📒', img: 'it4_novel', to: 'shelf', book: 'spine', color: 0xf0e4c8 },
      // 学習机：引き出し（5）・机の上（2）
      { e: '🖍️', img: 'it4_colorpencils', to: 'desk', inDrawer: true, box: 'cardboard' }, { e: '⭐', img: 'it4_stickerbook', to: 'desk', inDrawer: true, size: 34 },
      { e: '📗', img: 'it4_diary', to: 'desk', inDrawer: true, size: 34 }, { e: '🎀', img: 'it4_hairtie', to: 'desk', inDrawer: true, size: 26 },
      { e: '✏️', img: 'it4_pencase', to: 'desk', inDrawer: true, size: 38 },
      { e: '📷', img: 'it4_camera', to: 'desk', size: 38, unique: 'camera' }, // 捨てられない思い出の物（ここから最後の引っ越しまで）
      { e: '🖼️', img: 'it3_photo', to: 'desk', size: 36, unique: 'family_photo' }, // ステージ3の家族の写真（ユニーク品）
      // 壁の棚（3）
      { e: '🎵', img: 'it4_musicbox', to: 'wallshelf', size: 34, box: 'cardboard' }, { e: '🎅', img: 'it4_santa', to: 'wallshelf', size: 34 }, { e: '⛄', img: 'it4_snowman', to: 'wallshelf', size: 32 },
      // コルクボード（4）
      { e: '💌', img: 'it4_xmascard1', to: 'board', size: 34 }, { e: '💌', img: 'it4_xmascard2', to: 'board', size: 34 },
      { e: '✉️', img: 'it4_santaletter', to: 'board', size: 34 }, { e: '📅', img: 'it4_schedule', to: 'board', size: 34 },
      // タンス（4）
      { e: '🧶', img: 'it4_sweater', to: 'tansu', color: 0xf2e8d8, slot: 1 }, { e: '👕', img: 'it4_pajama', to: 'tansu', color: 0xf2c4d0, slot: 2 },
      { e: '🧦', img: 'it4_socks', to: 'tansu', color: 0xe05050, slot: 0 }, { e: '🧦', img: 'it4_tights', to: 'tansu', color: 0x2a3a6a, slot: 0 },
      // ハンガー（2）
      { e: '🧥', img: 'it4_coat', to: 'hanger', hang: true, size: 50 }, { e: '👗', img: 'it4_dress', to: 'hanger', hang: true, size: 48 },
      // フック（4）
      { e: '🧣', img: 'it4_scarf', to: 'hook', size: 42 }, { e: '🧢', img: 'it4_knitcap', to: 'hook', size: 36 },
      { e: '🎅', img: 'it4_santahat', to: 'hook', size: 38 }, { e: '👜', img: 'it4_totebag', to: 'hook', size: 40 },
      // ベッド（2）
      { e: '🧸', img: 'it4_bear', to: 'bed', size: 52, box: 'cardboard' }, { e: '🛏️', img: 'it4_blanket', to: 'bed', size: 48 },
      { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, // ステージ1のタオル（ユニーク品）：ミケの場所に
      // おもちゃ箱（4）
      { e: '🃏', img: 'it4_cardgame', to: 'toybox', size: 36, box: 'cardboard' }, { e: '🧩', img: 'it4_puzzle', to: 'toybox', size: 40, box: 'cardboard' },
      { e: '🪀', img: 'it4_yoyo', to: 'toybox', size: 30 }, { e: '🟥', img: 'it4_cube', to: 'toybox', size: 30 },
      // キャットタワー（2）
      { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 32 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 32 },
      // 洗濯かご（3）
      { e: '🍰', img: 'it4_apron', to: 'basket', size: 40 }, { e: '👕', img: 'it4_tshirt', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 },
      // ごみ箱（5）
      { e: '🎁', img: 'it4_wrap1', to: 'trash', size: 32 }, { e: '🎁', img: 'it4_wrap2', to: 'trash', size: 32 },
      { e: '🎉', img: 'it4_cracker', to: 'trash', size: 30 }, { e: '🍽️', img: 'it4_plate', to: 'trash', size: 32 }, { e: '🕯️', img: 'it4_candle', to: 'trash', size: 26 },
      // 思い出の品
      { e: '📸', img: 'it4_photo', memory: true, name: 'ミケの写真',
        text: 'サンタさんのカメラで、\nはじめて撮った一枚。\nすこしぶれているけど、\nまどべのミケが笑って見えた。' },
    ],
  },
  {
    id: 5,
    chapter: 'ステージ 5',
    title: '11歳の夏　おばあちゃんの家',
    intro: '夏休みの終わり。\nきょうは、おばあちゃんの家から\n帰る日。\n\n何日も泊まって散らかした\n和室をかたづけて、\n荷造りをしよう。',
    ending: '縁側で、おばあちゃんと\nならんですわった。\n\n「またおいでね」\n風鈴が、ちりんと鳴った。',
    era: 'grandma', vo: 's5', amb: 'amb_engawa', cat: 'mike_adult',
    introImg: 'sc_s5_intro', endingImg: 'sc_s5_ending',
    // おばあちゃんの家の和室（ステージ1の部屋を見本にしたので、四隅はステージ1と同じ）
    room: { w: 8, d: 8, floor: 0xd8cf8a, floorLine: 0xbfb36c, wallL: 0xe8cfa2, wallR: 0xefdcb8, trim: 0xa86a3c,
      bg: { key: 'room_s5', A: [763, 390], B: [1316, 618], C: [773, 846], D: [220, 618], top: 54,
        floor: [[763, 392], [1362, 648], [768, 922], [173, 645]] },
      windows: [{ x0: 2.3, x1: 5.4, view: 'summer' }], rugs: [] },
    catStart: [5.9, 3.4],
    furniture: [
      // 左の壁ぞい
      { id: 'oshiire', name: '押し入れ', art: 'f_oshiire', flip: true, x: 0, y: 0.3, w: 0.95, d: 2.4, h: 100, color: 0xd8b88a, mode: 'drawer' },
      { id: 'wadansu', name: '和だんす', art: 'f_wadansu', flip: true, x: 0, y: 3.0, w: 0.8, d: 1.2, h: 80, color: 0xdcb88c, mode: 'drawer' },
      { id: 'kazari', name: '床の間の飾り棚', art: 'f_kazaridana', artScale: 1.3, flip: true, x: 0.05, y: 4.75, w: 0.7, d: 1.6, h: 40, color: 0x6a3c24, mode: 'on', placeScale: 0.55,
        uv: [[0.30, 0.30], [0.42, 0.36], [0.62, 0.50], [0.76, 0.57]],
        slots: [[0.3, 4.9, 36], [0.3, 5.2, 36], [0.3, 5.5, 24], [0.3, 5.8, 24]] },
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_coatstand', flip: true, x: 0.02, y: 6.2, w: 0.25, d: 1.5, h: 40, z0: 100, color: 0xb07a50, mode: 'on', placeScale: 0.5,
        uv: [[0.18, 0.53], [0.37, 0.58], [0.54, 0.63], [0.71, 0.69]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // 右の壁ぞい（まんなかは縁側に開いた窓）
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.15, y: 0.15, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'shelf', name: '本棚', art: 'f_shelf', x: 5.8, y: 0, w: 2.0, d: 0.65, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363]],
        slots: [[6.2, 0.3, 70], [6.6, 0.3, 70], [7.0, 0.3, 70], [7.4, 0.3, 70]] },
      // 床
      { id: 'chabudai', name: 'ちゃぶ台', kind: 'table', art: 'f_chabudai', x: 2.8, y: 2.8, w: 1.5, d: 1.5, h: 22, color: 0x8a4a2c, mode: 'on', placeScale: 0.55,
        uv: [[0.32, 0.30], [0.50, 0.24], [0.68, 0.30], [0.50, 0.38]],
        slots: [[3.2, 3.2, 22], [3.6, 3.0, 22], [3.9, 3.4, 22], [3.5, 3.6, 22]] },
      // ミケの座布団：ミケが寝ているだけ（片付け先ではない）
      { id: 'zabuton', name: 'ミケの座布団', kind: 'catbed', catRest: true, soft: true, art: 'f_zabuton_cat', x: 5.4, y: 2.9, w: 1.1, d: 1.1, h: 8, color: 0x2a3a6a, mode: 'on' },
      // ミケのキャリーバッグ：ミケの物を入れると「入った」→ 全部でふたが閉まる（ミケもいっしょに帰る）
      { id: 'carrier', name: 'ミケのキャリーバッグ', art: 'f_carrier', artScale: 1.2, x: 3.7, y: 6.4, w: 0.8, d: 0.6, h: 30, color: 0xf2c4b4, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_carrier_half', full: 'f_carrier_half', closed: 'f_carrier_closed' } },
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 4.2, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      // 旅行かばん：荷物を入れると「入った」→ 全部でファスナーが閉まる
      { id: 'bag', name: '旅行かばん', art: 'f_tabibag', x: 2.2, y: 6.3, w: 1.0, d: 0.6, h: 30, color: 0x2a3a6a, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_tabibag_half', full: 'f_tabibag_half', closed: 'f_tabibag_closed' } },
    ],
    boxes: [],
    decor: [
      { key: 'd_furin', x: 3.9, y: 0.02, z: 112, w: 24, wall: true }, // 縁側の窓の上につるす
      { key: 'd_senpuki', x: 7.2, y: 6.8, z: 0, w: 44 },
    ],
    items: [
      // ちゃぶ台（4）
      { e: '🪭', img: 'it5_uchiwa', to: 'chabudai', size: 40 }, { e: '🐷', img: 'it5_katori', to: 'chabudai', size: 36 },
      { e: '🫖', img: 'it5_mugicha', to: 'chabudai', size: 36 }, { e: '🍵', img: 'it5_yunomi', to: 'chabudai', size: 28 },
      // 和だんす（4）
      { e: '👘', img: 'it5_yukata', to: 'wadansu', color: 0x2a3a6a, slot: 1 }, { e: '🧣', img: 'it5_tenugui', to: 'wadansu', color: 0x9ac0e8, slot: 0 },
      { e: '👕', img: 'it5_tshirt', to: 'wadansu', color: 0xf08a5a, slot: 2 }, { e: '🩳', img: 'it5_shorts', to: 'wadansu', color: 0x6a8ac0, slot: 2 },
      // 押し入れ（3）
      { e: '🛏️', img: 'it5_towelket', to: 'oshiire', color: 0xf8e08a, slot: 0 }, { e: '💤', img: 'it5_makura', to: 'oshiire', color: 0x9ab0d8, slot: 0 },
      { e: '🟥', img: 'it5_zabuton', to: 'oshiire', color: 0x8a2a2a, slot: 1 },
      // 床の間の飾り棚（4）
      { e: '🔴', img: 'it5_daruma', to: 'kazari', size: 30 }, { e: '🎎', img: 'it5_kokeshi', to: 'kazari', size: 30 },
      { e: '🧶', img: 'it5_otedama', to: 'kazari', size: 28 }, { e: '🐱', img: 'it5_maneki', to: 'kazari', size: 30 },
      // フック（3）
      { e: '👒', img: 'it3_strawhat', to: 'hook', size: 40 }, { e: '🦗', img: 'it3_insectcage', to: 'hook', size: 36 }, { e: '👜', img: 'it5_pochette', to: 'hook', size: 34 },
      // 本棚（3）：背表紙を前に
      { e: '📙', img: 'it5_book', to: 'shelf', book: 'spine', color: 0xe8803a },
      { e: '📗', img: 'it5_zukan', to: 'shelf', book: 'spine', color: 0x4a7a3a }, { e: '📒', img: 'it5_oekaki', to: 'shelf', book: 'spine', color: 0xf0d040 },
      // 旅行かばん（7）
      { e: '📗', img: 'it5_drill', to: 'bag', size: 34 }, // 夏休みのドリルは持って帰る
      { e: '🎒', img: 'it5_clothesbag', to: 'bag', size: 36 }, { e: '🪥', img: 'it5_toothbrush', to: 'bag', size: 30 },
      { e: '📷', img: 'it4_camera', to: 'bag', size: 34, unique: 'camera' }, // ユニーク品：サンタのカメラ
      { e: '📒', img: 'it3_diary', to: 'bag', size: 34 }, { e: '🎇', img: 'it5_hanabi', to: 'bag', size: 36 }, { e: '🍘', img: 'it5_senbei', to: 'bag', size: 36 },
      // 洗濯かご（3）
      { e: '👕', img: 'it5_sweattee', to: 'basket', size: 40 }, { e: '🩱', img: 'it3_swimsuit', to: 'basket', size: 34 }, { e: '🛁', img: 'it3_bathtowel', to: 'basket', size: 42 },
      // ごみ箱（5）
      { e: '🍉', img: 'it5_suika', to: 'trash', size: 32 }, { e: '🍦', img: 'it5_icebag', to: 'trash', size: 26 },
      { e: '🎇', img: 'it3_fireworks', to: 'trash', size: 30 }, { e: '🌽', img: 'it5_corn', to: 'trash', size: 30 }, { e: '📄', img: 'it5_flyer', to: 'trash', size: 26 },
      // ミケのキャリーバッグ（3）
      { e: '🧣', img: 'it_towel', to: 'carrier', size: 38, unique: 'towel' }, // ユニーク品：ステージ1のタオル
      { e: '🪶', img: 'it3_cattoy', to: 'carrier', size: 34 }, { e: '🔔', img: 'it1_bellball', to: 'carrier', size: 26 },
      // 思い出の品（残す／手放すを選ぶ。ステージ9の遺品整理で、おばあちゃんの「もう片方」が見つかる）
      { e: '🧿', img: 'it5_omamori', memory: true, name: 'おそろいのお守り',
        text: 'おばあちゃんが縫ってくれたお守り。\nミケの顔が刺しゅうしてある。\n「おばあちゃんとおそろいよ」' },
    ],
  },
  {
    id: 6,
    chapter: 'ステージ 6',
    title: '12歳の春　子ども部屋',
    intro: '小学校の卒業式の、次の日。\n\n6年分の思い出を\n箱にしまって、\n中学校の準備をしよう。',
    ending: '新しい制服に、そでを通した。\n\n鏡の中のわたしは、\nすこしだけ大人に見えた。\nミケが「にゃあ」と鳴いた。',
    era: 'teen', vo: 's6', amb: 'amb_spring', cat: 'mike_adult', // ここから思春期（インストは bgm_teen）
    introImg: 'sc_s6_intro', endingImg: 'sc_s6_ending',
    // ステージ2の部屋を見本にした春の部屋（四隅はステージ2と同じ）
    room: { w: 8, d: 8, floor: 0xe0a868, floorLine: 0xcf9658, wallL: 0xf3e9d6, wallR: 0xf6eedf, trim: 0xd8c1a3,
      bg: { key: 'room_s6', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
        floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'spring' }], rugs: [] },
    catStart: [4.6, 3.4],
    furniture: [
      // 左の壁ぞい
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34]] },
      // 思い出の箱：小学校の物とランドセルをしまうと、ふたが閉まる（子ども時代をしまう）
      { id: 'mbox', name: '思い出の箱', art: 'f_memorybox', artScale: 1.15, flip: true, x: 0.15, y: 6.4, w: 1.2, d: 1.1, h: 34, color: 0xf3e3c8, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_memorybox_half', full: 'f_memorybox_half', closed: 'f_memorybox_closed' } },
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_hook', flip: true, x: 0.02, y: 6.55, w: 0.25, d: 1.4, h: 120, z0: 100, color: 0xd9a066, mode: 'on', placeScale: 0.6,
        uv: [[0.044, 0.38], [0.265, 0.515], [0.469, 0.64], [0.690, 0.785]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // コルクボード（左の壁、タンスの上）：卒業式の写真などを4まい貼る
      { id: 'board', name: 'コルクボード', kind: 'board', art: 'f_corkboard', artScale: 1.15, flip: true, side: 'L', wall: true, x: 0.02, y: 2.9, w: 0.15, d: 1.1, h: 40, z0: 116,
        uv: [[0.30, 0.34], [0.70, 0.34], [0.30, 0.70], [0.70, 0.70]], mode: 'on', pin: true, pinW: 22,
        slots: [[0.02, 3.2, 140], [0.02, 3.7, 140], [0.02, 3.2, 128], [0.02, 3.7, 128]] },
      // 右の壁ぞい
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 4.6, y: 1.35, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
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
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
        uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
        slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
    ],
    boxes: [
      { id: 'cardboard', name: '中学の入学準備', kind: 'cardboard', art: 'box_cardboard', x: 2.6, y: 4.6, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
      { key: 'd_clock', x: 4.75, y: 0.02, z: 150, w: 24, wall: true },
    ],
    items: [
      // 思い出の箱（7）：小学校の物と卒業証書
      { e: '🎒', img: 'it2_randoseru', to: 'mbox', size: 44 }, { e: '📗', img: 'it6_report', to: 'mbox', size: 34 },
      { e: '🖌️', img: 'it6_shodo', to: 'mbox', size: 38 }, { e: '🐱', img: 'it6_clay', to: 'mbox', size: 32 },
      { e: '📘', img: 'it6_renraku', to: 'mbox', size: 32 }, { e: '🪈', img: 'it6_recorder', to: 'mbox', size: 40 },
      // 本棚（5）：背表紙を前に
      { e: '📘', img: 'it6_album', to: 'shelf', book: 'spine', color: 0x2a3a6a }, { e: '📕', img: 'it6_novel1', to: 'shelf', book: 'spine', color: 0xf0a0b8 },
      { e: '📗', img: 'it6_novel2', to: 'shelf', book: 'spine', color: 0x8cc8a8 }, { e: '📒', img: 'it6_manga', to: 'shelf', book: 'spine', color: 0xc0a8e0 },
      { e: '📕', img: 'it6_dict', to: 'shelf', book: 'spine', color: 0xc83a3a, box: 'cardboard' },
      // 学習机：引き出し（5）・机の上（ユニーク品2）
      { e: '✏️', img: 'it6_pencil', to: 'desk', inDrawer: true, size: 30, box: 'cardboard' }, { e: '🧽', img: 'it6_eraser', to: 'desk', inDrawer: true, size: 28 },
      { e: '🏷️', img: 'it6_nameplate', to: 'desk', inDrawer: true, size: 28, box: 'cardboard' }, { e: '⌚', img: 'it6_watch', to: 'desk', inDrawer: true, size: 30 },
      { e: '📍', img: 'it6_hairpin', to: 'desk', inDrawer: true, size: 26 },
      { e: '📷', img: 'it4_camera', to: 'desk', size: 34, unique: 'camera' }, { e: '🖼️', img: 'it3_photo', to: 'desk', size: 34, unique: 'family_photo' },
      // 壁の棚（2）
      { e: '📜', img: 'it6_diploma', to: 'mbox', size: 36 }, { e: '💐', img: 'it6_bouquet', to: 'wallshelf', size: 34 }, { e: '🎵', img: 'it4_musicbox', to: 'wallshelf', size: 30 },
      // コルクボード（4）
      { e: '📸', img: 'it6_groupphoto', to: 'board', size: 34 }, { e: '📄', img: 'it6_print', to: 'board', size: 32 },
      { e: '🗓️', img: 'it6_timetable', to: 'board', size: 32 }, { e: '💛', img: 'it6_memo', to: 'board', size: 28 },
      // タンス（4）
      { e: '👚', img: 'it6_blouse', to: 'tansu', color: 0xffffff, slot: 1 }, { e: '🧶', img: 'it6_cardigan', to: 'tansu', color: 0xe8d8b8, slot: 2 },
      { e: '🧦', img: 'it6_socks', to: 'tansu', color: 0x2a3a6a, slot: 0 }, { e: '🌸', img: 'it6_hanky', to: 'tansu', color: 0xf8d8e0, slot: 0 },
      // ハンガー（2）：中学の制服
      { e: '🧥', img: 'it6_blazer', to: 'hanger', hang: true, size: 50, box: 'cardboard' }, { e: '👗', img: 'it6_skirt', to: 'hanger', hang: true, size: 44, box: 'cardboard' },
      // フック（3）
      { e: '💼', img: 'it6_schoolbag', to: 'hook', size: 42, box: 'cardboard' }, { e: '🎽', img: 'it6_gymbag', to: 'hook', size: 36 }, { e: '👜', img: 'it4_totebag', to: 'hook', size: 36 },
      // ベッド（2）
      { e: '🧸', img: 'it4_bear', to: 'bed', size: 50 }, { e: '🛏️', img: 'it6_blanket', to: 'bed', size: 46 },
      // キャットタワー（3）
      { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
      // 洗濯かご（3）
      { e: '👕', img: 'it6_gymwear', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 }, { e: '👕', img: 'it4_tshirt', to: 'basket', size: 40 },
      // ごみ箱（5）
      { e: '📄', img: 'it6_paperball', to: 'trash', size: 28 }, { e: '🍪', img: 'it6_snackbox', to: 'trash', size: 32 },
      { e: '🖍️', img: 'it6_crayon', to: 'trash', size: 26 }, { e: '📃', img: 'it6_oldprint', to: 'trash', size: 30 }, { e: '🎀', img: 'it6_corsage', to: 'trash', size: 28 },
      // 思い出の品（思春期のユニーク品1つ目）
      { e: '💌', img: 'it6_yosegaki', memory: true, unique: 'yosegaki', name: '友だちの寄せ書き', // 捨てられない思い出の物（このあとのステージにもずっとある）
        text: 'クラスのみんなが書いてくれた色紙。\n「中学でもよろしくね」\nすみっこに、ミケの絵もあった。' },
    ],
  },
  {
    id: 7,
    chapter: 'ステージ 7',
    title: '13歳の秋　自分の部屋',
    intro: '文化祭の、次の日。\n\nはじめての演奏会は、\nあっという間だった。\n散らかった部屋を、片付けよう。',
    ending: '夕焼けの部屋で、\nフルートを吹いてみた。\n\nミケは目を細めて、\nさいごまで聴いてくれた。',
    era: 'teen', vo: 's7', amb: 'amb_autumn', cat: 'mike_adult',
    introImg: 'sc_s7_intro', endingImg: 'sc_s7_ending',
    // 子ども部屋を模様替えした「自分の部屋」（四隅はステージ2・6と同じ）
    room: { w: 8, d: 8, floor: 0xe0a868, floorLine: 0xcf9658, wallL: 0xe9e4dc, wallR: 0xeeeae2, trim: 0xd8c1a3,
      bg: { key: 'room_s7', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
        floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'autumn' }], rugs: [] },
    catStart: [4.6, 3.4],
    furniture: [
      // 左の壁ぞい
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34]] },
      // 譜面台（思い出の箱の位置）：楽譜を3つのせる
      { id: 'stand', name: '譜面台', art: 'f_musicstand', artScale: 1.2, x: 2.0, y: 7.3, w: 0.7, d: 0.7, h: 80, color: 0x333333, mode: 'on', placeScale: 0.5,
        uv: [[0.38, 0.22], [0.55, 0.20], [0.47, 0.30]],
        slots: [[2.2, 7.5, 70], [2.4, 7.5, 70], [2.3, 7.6, 64]] },
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_hook', flip: true, x: 0.02, y: 6.55, w: 0.25, d: 1.4, h: 120, z0: 100, color: 0xd9a066, mode: 'on', placeScale: 0.6,
        uv: [[0.044, 0.38], [0.265, 0.515], [0.469, 0.64], [0.690, 0.785]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // コルクボード（左の壁、タンスの上）：文化祭のプログラムなどを4まい貼る
      { id: 'board', name: 'コルクボード', kind: 'board', art: 'f_corkboard', artScale: 1.15, flip: true, side: 'L', wall: true, x: 0.02, y: 2.9, w: 0.15, d: 1.1, h: 40, z0: 116,
        uv: [[0.30, 0.34], [0.70, 0.34], [0.30, 0.70], [0.70, 0.70]], mode: 'on', pin: true, pinW: 22,
        slots: [[0.02, 3.2, 140], [0.02, 3.7, 140], [0.02, 3.2, 128], [0.02, 3.7, 128]] },
      // 右の壁ぞい
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 4.6, y: 1.35, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'desk', name: '学習机', kind: 'desk', art: 'f_desk', x: 1.7, y: 0, w: 2.1, d: 0.9, h: 46, color: 0xd2ae84, mode: 'on', placeScale: 0.62,
        uv: [[0.196, 0.354], [0.343, 0.397], [0.490, 0.440], [0.637, 0.489], [0.425, 0.322], [0.572, 0.369]],
        slots: [[2.1, 0.4, 46], [2.6, 0.45, 46], [3.1, 0.4, 46], [2.3, 0.65, 46], [2.85, 0.65, 46], [3.45, 0.6, 46]] },
      { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
        slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
      { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed_s7', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xb8c4d6, mode: 'on',
        uv: [[0.637, 0.286], [0.754, 0.334], [0.503, 0.401], [0.637, 0.458]],
        slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
      // 床
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
        uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
        slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
    ],
    boxes: [
      { id: 'cardboard', name: '文化祭の持ち帰り', kind: 'cardboard', art: 'box_cardboard', x: 2.6, y: 4.6, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_rug_s7', rug: true, x0: 2.0, y0: 4.3, x1: 6.3, y1: 7.8 }, // 手前の床に秋のラグ
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
      { key: 'd_clock', x: 4.75, y: 0.02, z: 150, w: 24, wall: true },
      { key: 'd_poster_s7', x: 0.02, y: 5.3, z: 112, w: 34, wall: true, flip: true },
    ],
    items: [
      // 譜面台（3）
      { e: '🎼', img: 'it7_score1', to: 'stand', size: 32 }, { e: '🎼', img: 'it7_score2', to: 'stand', size: 32 }, { e: '🎼', img: 'it7_score3', to: 'stand', size: 32 },
      // 本棚（5）：背表紙を前に
      { e: '📗', img: 'it7_textbook', to: 'shelf', book: 'spine', color: 0x9cc48a }, { e: '📙', img: 'it7_workbook', to: 'shelf', book: 'spine', color: 0xe8743a },
      { e: '📒', img: 'it7_bandbook', to: 'shelf', book: 'spine', color: 0xf0e6cc }, { e: '📕', img: 'it7_magazine', to: 'shelf', book: 'spine', color: 0xf0a0b8 },
      { e: '📘', img: 'it6_album', to: 'shelf', book: 'spine', color: 0x2a3a6a },
      // 学習机：引き出し（6）・机の上（ユニーク品2）
      { e: '🎛️', img: 'it7_tuner', to: 'desk', inDrawer: true, size: 28 }, { e: '🪄', img: 'it7_rod', to: 'desk', inDrawer: true, size: 30 },
      { e: '✏️', img: 'it7_pencilcase', to: 'desk', inDrawer: true, size: 30 }, { e: '💄', img: 'it7_lipbalm', to: 'desk', inDrawer: true, size: 24 },
      { e: '⌚', img: 'it6_watch', to: 'desk', inDrawer: true, size: 28 }, { e: '📍', img: 'it6_hairpin', to: 'desk', inDrawer: true, size: 24 },
      { e: '📷', img: 'it4_camera', to: 'desk', size: 34, unique: 'camera' }, { e: '🖼️', img: 'it3_photo', to: 'desk', size: 34, unique: 'family_photo' },
      // 壁の棚（3）
      { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki' }, { e: '🎵', img: 'it4_musicbox', to: 'wallshelf', size: 30 },
      { e: '⏱️', img: 'it7_metronome', to: 'wallshelf', size: 32 },
      // コルクボード（4）
      { e: '🎶', img: 'it7_program', to: 'board', size: 32, box: 'cardboard' }, { e: '🎟️', img: 'it7_ticket', to: 'board', size: 30, box: 'cardboard' },
      { e: '📸', img: 'it7_bandphoto', to: 'board', size: 34, box: 'cardboard' }, { e: '🗓️', img: 'it7_schedule', to: 'board', size: 32 },
      // タンス（4）
      { e: '🧶', img: 'it7_sweater', to: 'tansu', color: 0xd8b040, slot: 2 }, { e: '🧥', img: 'it7_hoodie', to: 'tansu', color: 0xb0b0b0, slot: 1 },
      { e: '🧦', img: 'it7_tights', to: 'tansu', color: 0x222222, slot: 0 }, { e: '🌸', img: 'it6_hanky', to: 'tansu', color: 0xf8d8e0, slot: 0 },
      // ハンガー（2）：制服は掛けたまま（休日）
      { e: '🧥', img: 'it6_blazer', to: 'hanger', hang: true, size: 50 }, { e: '👗', img: 'it6_skirt', to: 'hanger', hang: true, size: 44 },
      // フック（3）
      { e: '💼', img: 'it6_schoolbag', to: 'hook', size: 42 }, { e: '🎼', img: 'it7_scorebag', to: 'hook', size: 38 }, { e: '🎽', img: 'it6_gymbag', to: 'hook', size: 36 },
      // ベッド（2）
      { e: '🧸', img: 'it4_bear', to: 'bed', size: 50 }, { e: '🛋️', img: 'it7_cushion', to: 'bed', size: 42 },
      // キャットタワー（3）
      { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
      // 洗濯かご（3）
      { e: '👕', img: 'it7_classtee', to: 'basket', size: 40, box: 'cardboard' }, { e: '👕', img: 'it6_gymwear', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 },
      // ごみ箱（4）
      { e: '🎈', img: 'it7_balloon', to: 'trash', size: 30, box: 'cardboard' }, { e: '🌺', img: 'it7_paperflower', to: 'trash', size: 30, box: 'cardboard' },
      { e: '🥡', img: 'it7_foodpack', to: 'trash', size: 30 }, { e: '📄', img: 'it6_paperball', to: 'trash', size: 28 },
      // 思い出の品（思春期のユニーク品2つ目）
      { e: '🎶', img: 'it7_flute', memory: true, unique: 'flute', name: '自分のフルート', // 捨てられない思い出の物（このあとのステージにもずっとある）
        text: '部活のために、家族が買ってくれたフルート。\nケースには、ミケのチャーム。\nはじめての演奏会で、ちゃんと鳴ってくれた。' },
    ],
  },
  {
    id: 8,
    chapter: 'ステージ 8',
    title: '14歳の冬　自分の部屋',
    intro: '期末テストが、おわった日。\n\n「部活ばっかりで、帰りが遅い」\nって言われて、言い返した。\nドアを閉めて、ひとりの部屋。',
    ending: 'ヘッドホンの音を、大きくした。\n\nミケだけが、\n背中にくっついて\nいっしょにいてくれた。',
    era: 'teen', vo: 's8', amb: 'amb_winter', cat: 'mike_adult',
    introImg: 'sc_s8_intro', endingImg: 'sc_s8_ending',
    // ステージ7の部屋の窓の外を冬に（四隅は同じ）
    room: { w: 8, d: 8, floor: 0xe0a868, floorLine: 0xcf9658, wallL: 0xe9e4dc, wallR: 0xeeeae2, trim: 0xd8c1a3,
      bg: { key: 'room_s8', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
        floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'winter' }], rugs: [] },
    catStart: [4.6, 3.4],
    furniture: [
      // 左の壁ぞい
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34]] },
      // 譜面台（思い出の箱の位置）：楽譜を3つのせる
      { id: 'stand', name: '譜面台', art: 'f_musicstand', artScale: 1.2, x: 2.0, y: 7.3, w: 0.7, d: 0.7, h: 80, color: 0x333333, mode: 'on', placeScale: 0.5,
        uv: [[0.38, 0.22], [0.55, 0.20], [0.47, 0.30]],
        slots: [[2.2, 7.5, 70], [2.4, 7.5, 70], [2.3, 7.6, 64]] },
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_hook', flip: true, x: 0.02, y: 6.55, w: 0.25, d: 1.4, h: 120, z0: 100, color: 0xd9a066, mode: 'on', placeScale: 0.6,
        uv: [[0.044, 0.38], [0.265, 0.515], [0.469, 0.64], [0.690, 0.785]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // コルクボード（左の壁、タンスの上）：期末テストの答案などを4まい貼る
      { id: 'board', name: 'コルクボード', kind: 'board', art: 'f_corkboard', artScale: 1.15, flip: true, side: 'L', wall: true, x: 0.02, y: 2.9, w: 0.15, d: 1.1, h: 40, z0: 116,
        uv: [[0.30, 0.34], [0.70, 0.34], [0.30, 0.70], [0.70, 0.70]], mode: 'on', pin: true, pinW: 22,
        slots: [[0.02, 3.2, 140], [0.02, 3.7, 140], [0.02, 3.2, 128], [0.02, 3.7, 128]] },
      // 右の壁ぞい
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 4.6, y: 1.35, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'desk', name: '学習机', kind: 'desk', art: 'f_desk', x: 1.7, y: 0, w: 2.1, d: 0.9, h: 46, color: 0xd2ae84, mode: 'on', placeScale: 0.62,
        uv: [[0.196, 0.354], [0.343, 0.397], [0.490, 0.440], [0.637, 0.489], [0.425, 0.322], [0.572, 0.369]],
        slots: [[2.1, 0.4, 46], [2.6, 0.45, 46], [3.1, 0.4, 46], [2.3, 0.65, 46], [2.85, 0.65, 46], [3.45, 0.6, 46]] },
      { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
        slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
      { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed_s7', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xb8c4d6, mode: 'on',
        uv: [[0.637, 0.286], [0.754, 0.334], [0.503, 0.401], [0.637, 0.458]],
        slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
      // 床
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
        uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
        slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
    ],
    boxes: [
      { id: 'cardboard', name: '学校から持ち帰り', kind: 'cardboard', art: 'box_cardboard', x: 2.6, y: 4.6, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_rug_s4', rug: true, x0: 2.0, y0: 4.3, x1: 6.3, y1: 7.8 }, // 冬のラグ（ステージ4の使い回し）
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
      { key: 'd_clock', x: 4.75, y: 0.02, z: 150, w: 24, wall: true },
      { key: 'd_poster_s8', x: 0.02, y: 5.3, z: 112, w: 34, wall: true, flip: true }, // 好きなバンドのポスター（演奏会のポスターから貼りかえ）
    ],
    items: [
      // 譜面台（3）
      { e: '🎼', img: 'it7_score1', to: 'stand', size: 32 }, { e: '🎼', img: 'it7_score2', to: 'stand', size: 32 }, { e: '🎼', img: 'it8_score', to: 'stand', size: 32, box: 'cardboard' },
      // 本棚（5）
      { e: '📗', img: 'it7_textbook', to: 'shelf', book: 'spine', color: 0x9cc48a }, { e: '📘', img: 'it8_workbook', to: 'shelf', book: 'spine', color: 0x2a3a6a, box: 'cardboard' },
      { e: '📒', img: 'it7_bandbook', to: 'shelf', book: 'spine', color: 0xf0e6cc }, { e: '📕', img: 'it7_magazine', to: 'shelf', book: 'spine', color: 0xf0a0b8 },
      { e: '📘', img: 'it6_album', to: 'shelf', book: 'spine', color: 0x2a3a6a },
      // 学習机：引き出し（5）・机の上（3）
      { e: '🎛️', img: 'it7_tuner', to: 'desk', inDrawer: true, size: 28 }, { e: '🪄', img: 'it7_rod', to: 'desk', inDrawer: true, size: 30 },
      { e: '🎧', img: 'it8_earphones', to: 'desk', inDrawer: true, size: 28 }, { e: '💇', img: 'it8_hairiron', to: 'desk', inDrawer: true, size: 30 },
      { e: '⌚', img: 'it6_watch', to: 'desk', inDrawer: true, size: 28 },
      { e: '📷', img: 'it4_camera', to: 'desk', size: 34, unique: 'camera' }, { e: '🎶', img: 'it7_flute', to: 'desk', size: 42, unique: 'flute' },
      { e: '📱', img: 'it8_phone', to: 'desk', size: 28 },
      // 壁の棚（3）
      { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki' }, { e: '🎵', img: 'it4_musicbox', to: 'wallshelf', size: 30 },
      { e: '💿', img: 'it8_cd', to: 'wallshelf', size: 30 },
      // コルクボード（4）
      { e: '💯', img: 'it8_testpaper', to: 'board', size: 32, box: 'cardboard' }, { e: '🗓️', img: 'it8_winterplan', to: 'board', size: 32 },
      { e: '🎫', img: 'it8_liveticket', to: 'board', size: 30 }, { e: '📸', img: 'it7_bandphoto', to: 'board', size: 34 },
      // タンス（4）
      { e: '🧶', img: 'it8_turtleneck', to: 'tansu', color: 0x8a2a3a, slot: 2 }, { e: '🧥', img: 'it7_hoodie', to: 'tansu', color: 0xb0b0b0, slot: 1 },
      { e: '🧦', img: 'it7_tights', to: 'tansu', color: 0x222222, slot: 0 }, { e: '🌸', img: 'it6_hanky', to: 'tansu', color: 0xf8d8e0, slot: 0 },
      // ハンガー（3）
      { e: '🧥', img: 'it6_blazer', to: 'hanger', hang: true, size: 50 }, { e: '👗', img: 'it6_skirt', to: 'hanger', hang: true, size: 44 },
      { e: '🧥', img: 'it8_coat', to: 'hanger', hang: true, size: 52 },
      // フック（3）
      { e: '💼', img: 'it6_schoolbag', to: 'hook', size: 42 }, { e: '🎼', img: 'it7_scorebag', to: 'hook', size: 38 }, { e: '🧣', img: 'it8_scarf', to: 'hook', size: 36 },
      // ベッド（2）
      { e: '🧸', img: 'it4_bear', to: 'bed', size: 50 }, { e: '🛋️', img: 'it7_cushion', to: 'bed', size: 42 },
      // キャットタワー（3）
      { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
      // 洗濯かご（3）
      { e: '🧥', img: 'it8_jersey', to: 'basket', size: 40, box: 'cardboard' }, { e: '👕', img: 'it6_gymwear', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 },
      // ごみ箱（4）：家族の写真は、このステージだけごみ箱にしか入らない（けんか）
      { e: '🖼️', img: 'it3_photo', to: 'trash', size: 34, unique: 'family_photo', line: 'もう子どもじゃないし。' },
      { e: '🍟', img: 'it8_snackbag', to: 'trash', size: 30 }, { e: '🤧', img: 'it8_tissue', to: 'trash', size: 26 }, { e: '📄', img: 'it6_paperball', to: 'trash', size: 28 },
      // 思い出の品
      { e: '📝', img: 'it8_memo', memory: true, name: '家族からのメモ',
        text: 'ドアのすきまに、はさまっていた。\n「冷蔵庫に プリンあるよ」\n…いまは、まだ食べない。' },
    ],
  },
  {
    id: 9,
    chapter: 'ステージ 9',
    title: '15歳の早春　おばあちゃんの家',
    intro: '受験がおわった、週末。\n\nこの冬、おばあちゃんが\n遠くへ行ってしまった。\n\nおばあちゃんの家を、\nみんなで片付けにきた。',
    ending: '縁側で、梅の花を見上げた。\n\n「またおいでね」\nあの夏の声が、\nまだ聞こえる気がした。',
    era: 'grandma', vo: 's9', amb: 'amb_spring', cat: 'mike_adult',
    introImg: 'sc_s9_intro', endingImg: 'sc_s9_ending',
    // ステージ5と同じ和室（人がいなくなって静か・窓の外は早春の梅）
    room: { w: 8, d: 8, floor: 0xd8cf8a, floorLine: 0xbfb36c, wallL: 0xe8cfa2, wallR: 0xefdcb8, trim: 0xa86a3c,
      bg: { key: 'room_s9', A: [763, 390], B: [1316, 618], C: [773, 846], D: [220, 618], top: 54,
        floor: [[763, 392], [1362, 648], [768, 922], [173, 645]] },
      windows: [{ x0: 2.3, x1: 5.4, view: 'spring' }], rugs: [] },
    catStart: [5.0, 1.4],
    furniture: [
      { id: 'oshiire', name: '押し入れ', art: 'f_oshiire', flip: true, x: 0, y: 0.3, w: 0.95, d: 2.4, h: 100, color: 0xd8b88a, mode: 'drawer' },
      { id: 'wadansu', name: '和だんす', art: 'f_wadansu', flip: true, x: 0, y: 3.0, w: 0.8, d: 1.2, h: 80, color: 0xdcb88c, mode: 'drawer' },
      { id: 'kazari', name: '床の間の飾り棚', art: 'f_kazaridana', artScale: 1.3, flip: true, x: 0.05, y: 4.75, w: 0.7, d: 1.6, h: 40, color: 0x6a3c24, mode: 'on', placeScale: 0.55,
        uv: [[0.30, 0.30], [0.42, 0.36], [0.62, 0.50], [0.76, 0.57]],
        slots: [[0.3, 4.9, 36], [0.3, 5.2, 36], [0.3, 5.5, 24], [0.3, 5.8, 24]] },
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_coatstand', flip: true, x: 0.02, y: 6.2, w: 0.25, d: 1.5, h: 40, z0: 100, color: 0xb07a50, mode: 'on', placeScale: 0.5,
        uv: [[0.18, 0.53], [0.37, 0.58], [0.54, 0.63], [0.71, 0.69]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      { id: 'shelf', name: '本棚', art: 'f_shelf', x: 5.8, y: 0, w: 2.0, d: 0.65, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363]],
        slots: [[6.2, 0.3, 70], [6.6, 0.3, 70], [7.0, 0.3, 70], [7.4, 0.3, 70]] },
      { id: 'chabudai', name: 'ちゃぶ台', kind: 'table', art: 'f_chabudai', x: 2.8, y: 2.8, w: 1.5, d: 1.5, h: 22, color: 0x8a4a2c, mode: 'on', placeScale: 0.55,
        uv: [[0.32, 0.30], [0.50, 0.24], [0.68, 0.30], [0.50, 0.38]],
        slots: [[3.2, 3.2, 22], [3.6, 3.0, 22], [3.9, 3.4, 22], [3.5, 3.6, 22]] },
      { id: 'zabuton', name: 'ミケの座布団', kind: 'catbed', catRest: true, soft: true, art: 'f_zabuton_cat', x: 4.7, y: 1.0, w: 1.1, d: 1.1, h: 8, color: 0x2a3a6a, mode: 'on' },
      { id: 'carrier', name: 'ミケのキャリーバッグ', art: 'f_carrier', artScale: 1.2, x: 3.7, y: 6.4, w: 0.8, d: 0.6, h: 30, color: 0xf2c4b4, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_carrier_half', full: 'f_carrier_half', closed: 'f_carrier_closed' } },
      { id: 'bag', name: '旅行かばん', art: 'f_tabibag', x: 2.2, y: 6.3, w: 1.0, d: 0.6, h: 30, color: 0x2a3a6a, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_tabibag_half', full: 'f_tabibag_half', closed: 'f_tabibag_closed' } },
      // 遺品整理の段ボール3つ（右の壁ぎわ〜手前）
      { id: 'keep', name: '持って帰る（形見）', art: 'f_box_keep', x: 7.0, y: 2.0, w: 0.9, d: 0.9, h: 30, color: 0xd8b088, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_box_keep_half', full: 'f_box_keep_half', closed: 'f_box_keep_closed' } },
      { id: 'give', name: '親戚にゆずる', art: 'f_box_give', x: 7.0, y: 3.6, w: 0.9, d: 0.9, h: 30, color: 0xd8b088, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_box_give_half', full: 'f_box_give_half', closed: 'f_box_give_closed' } },
      { id: 'dispose', name: '処分', art: 'f_box_dispose', x: 7.0, y: 5.2, w: 0.9, d: 0.9, h: 30, color: 0xd8b088, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_box_dispose_half', full: 'f_box_dispose_half', closed: 'f_box_dispose_closed' } },
    ],
    boxes: [],
    decor: [],
    items: [
      // 持って帰る（形見・7、写真立てはここ）
      { e: '🍵', img: 'it5_yunomi', to: 'keep', size: 28, name: 'おばあちゃんの湯のみ' }, { e: '📗', img: 'it9_recipe', to: 'keep', size: 34 },
      { e: '📕', img: 'it9_album', to: 'keep', size: 36 }, { e: '👓', img: 'it9_glasses', to: 'keep', size: 30 },
      { e: '💌', img: 'it9_letters', to: 'keep', size: 32 }, { e: '🐱', img: 'it5_maneki', to: 'keep', size: 30 },
      // 親戚にゆずる（5）
      { e: '👘', img: 'it9_kimono', to: 'give', size: 40 }, { e: '🫖', img: 'it9_kyusu', to: 'give', size: 32 },
      { e: '🧵', img: 'it9_sewingbox', to: 'give', size: 36 }, { e: '🎎', img: 'it5_kokeshi', to: 'give', size: 30 }, { e: '🔴', img: 'it5_daruma', to: 'give', size: 30 },
      // 処分（5）
      { e: '📰', img: 'it9_newspaper', to: 'dispose', size: 34 }, { e: '📅', img: 'it9_calendar', to: 'dispose', size: 32 },
      { e: '✉️', img: 'it9_dm', to: 'dispose', size: 30 }, { e: '🥫', img: 'it9_tin', to: 'dispose', size: 32 }, { e: '🩴', img: 'it9_slippers', to: 'dispose', size: 32 },
      // 押し入れ（3）・和だんす（2）
      { e: '🛏️', img: 'it5_towelket', to: 'oshiire', color: 0xf8e08a, slot: 0 }, { e: '💤', img: 'it5_makura', to: 'oshiire', color: 0x9ab0d8, slot: 0 },
      { e: '🟥', img: 'it5_zabuton', to: 'oshiire', color: 0x8a2a2a, slot: 1 },
      { e: '🧣', img: 'it5_tenugui', to: 'wadansu', color: 0x9ac0e8, slot: 0 }, { e: '🟦', img: 'it9_furoshiki', to: 'wadansu', color: 0x2a3a6a, slot: 1 },
      // 床の間（2）
      { e: '🌸', img: 'it9_ume', to: 'kazari', size: 30 }, { e: '🖼️', img: 'it9_grandmaphoto', to: 'keep', size: 32 }, { e: '🧶', img: 'it5_otedama', to: 'kazari', size: 28 },
      // フック（2）
      { e: '🧥', img: 'it8_coat', to: 'hook', size: 44 }, { e: '🧣', img: 'it8_scarf', to: 'hook', size: 36 },
      // 本棚（3）
      { e: '📒', img: 'it9_cookbook', to: 'shelf', book: 'spine', color: 0xf0e6cc }, { e: '📙', img: 'it5_book', to: 'shelf', book: 'spine', color: 0xe8803a },
      { e: '📗', img: 'it5_zukan', to: 'shelf', book: 'spine', color: 0x4a7a3a },
      // ちゃぶ台（3）
      { e: '🍵', img: 'it9_hojicha', to: 'chabudai', size: 28 }, { e: '🍊', img: 'it9_mikan', to: 'chabudai', size: 32 }, { e: '🧻', img: 'it9_tissuebox', to: 'chabudai', size: 30 },
      // 旅行かばん（4）
      { e: '📱', img: 'it8_phone', to: 'bag', size: 28 }, { e: '🎧', img: 'it8_earphones', to: 'bag', size: 28 }, { e: '🔌', img: 'it9_charger', to: 'bag', size: 28 },
      { e: '📷', img: 'it4_camera', to: 'bag', size: 34, unique: 'camera' },
      // ミケのキャリーバッグ（3）
      { e: '🧣', img: 'it_towel', to: 'carrier', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'carrier', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'carrier', size: 30 },
      // 思い出の品：おばあちゃんのお守り（もう片方）。ステージ5で自分のお守りを残したかどうかで文章が変わる
      { e: '🧿', img: 'it9_omamori', memory: true, unique: 'omamori', name: 'おばあちゃんのお守り',
        textIf: { img: 'it5_omamori',
          yes: '裁縫箱の奥に、しまってあった。\nミケの顔の、おそろいのお守り。\n\nわたしのと、ならべてみた。\n「ふたつ、そろったね」',
          no: '裁縫箱の奥に、しまってあった。\nミケの顔の、おそろいのお守り。\n\nわたしのは、もう手もとにない。\nおばあちゃんは、ずっと持っていてくれた。' },
        text: '' },
    ],
  },
  {
    id: 10,
    chapter: 'ステージ 10',
    title: '16歳の夏　自分の部屋',
    intro: '夏祭りの、次の日。\n\n浴衣は、ひさしぶりに\nお母さんが着せてくれた。\n\n部屋には、ゆうべの\nたのしさが散らかっている。',
    ending: 'ギターを、そっと鳴らした。\n\nまだ下手だけど、\nいつか、あのステージに立ちたい。\nミケが、しっぽで返事をした。',
    era: 'teen', vo: 's10', amb: 'amb_engawa', cat: 'mike_adult',
    introImg: 'sc_s10_intro', endingImg: 'sc_s10_ending',
    // ステージ8の部屋の窓の外を夏に（四隅は同じ）
    room: { w: 8, d: 8, floor: 0xe0a868, floorLine: 0xcf9658, wallL: 0xe9e4dc, wallR: 0xeeeae2, trim: 0xd8c1a3,
      bg: { key: 'room_s10', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
        floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'summer' }], rugs: [] },
    catStart: [4.6, 3.4],
    furniture: [
      // 左の壁ぞい
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34]] },
      // ギタースタンド（譜面台の場所）：ギターを立てる
      { id: 'gstand', name: 'ギタースタンド', art: 'f_guitarstand', artScale: 1.1, x: 2.0, y: 7.3, w: 0.7, d: 0.6, h: 40, color: 0x222222, mode: 'on', placeScale: 1.05,
        uv: [[0.52, 0.8], [0.05, 0.95]], slots: [[2.3, 7.5, 20], [2.0, 7.7, 20]] }, // 2つ目：ギターケースを立てかける
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_hook', flip: true, x: 0.02, y: 6.55, w: 0.25, d: 1.4, h: 120, z0: 100, color: 0xd9a066, mode: 'on', placeScale: 0.6,
        uv: [[0.044, 0.38], [0.265, 0.515], [0.469, 0.64], [0.690, 0.785]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // コルクボード（左の壁、タンスの上）：プリクラやセットリストなどを4まい貼る
      { id: 'board', name: 'コルクボード', kind: 'board', art: 'f_corkboard', artScale: 1.15, flip: true, side: 'L', wall: true, x: 0.02, y: 2.9, w: 0.15, d: 1.1, h: 40, z0: 116,
        uv: [[0.30, 0.34], [0.70, 0.34], [0.30, 0.70], [0.70, 0.70]], mode: 'on', pin: true, pinW: 22,
        slots: [[0.02, 3.2, 140], [0.02, 3.7, 140], [0.02, 3.2, 128], [0.02, 3.7, 128]] },
      // 右の壁ぞい
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 4.6, y: 1.35, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'desk', name: '学習机', kind: 'desk', art: 'f_desk', x: 1.7, y: 0, w: 2.1, d: 0.9, h: 46, color: 0xd2ae84, mode: 'on', placeScale: 0.62,
        uv: [[0.196, 0.354], [0.343, 0.397], [0.490, 0.440], [0.637, 0.489], [0.425, 0.322], [0.572, 0.369]],
        slots: [[2.1, 0.4, 46], [2.6, 0.45, 46], [3.1, 0.4, 46], [2.3, 0.65, 46], [2.85, 0.65, 46], [3.45, 0.6, 46]] },
      { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
        slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
      { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed_s7', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xb8c4d6, mode: 'on',
        uv: [[0.637, 0.286], [0.754, 0.334], [0.503, 0.401], [0.637, 0.458]],
        slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
      // 床
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
        uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
        slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
    ],
    boxes: [
      { id: 'cardboard', name: '夏祭りの持ち帰り', kind: 'cardboard', art: 'box_cardboard', x: 2.6, y: 4.6, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_rug_s10', rug: true, x0: 2.0, y0: 4.3, x1: 6.3, y1: 7.8 }, // 夏のラグ
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
      { key: 'd_clock', x: 4.75, y: 0.02, z: 150, w: 24, wall: true },
      { key: 'd_poster_s10', x: 0.02, y: 5.3, z: 112, w: 34, wall: true, flip: true }, // 夏フェスのポスター
    ],
    items: [
      // ギタースタンド（1）
      { e: '🎸', img: 'it10_guitar', to: 'gstand', spot: 0, size: 56 },
      // 本棚（5）
      { e: '📘', img: 'it10_textbook', to: 'shelf', book: 'spine', color: 0x4a7ac0 }, { e: '📕', img: 'it10_guitarbook', to: 'shelf', book: 'spine', color: 0xc83a3a },
      { e: '📒', img: 'it10_musicmag', to: 'shelf', book: 'spine', color: 0xd07090 }, { e: '📒', img: 'it7_bandbook', to: 'shelf', book: 'spine', color: 0xf0e6cc },
      { e: '📘', img: 'it6_album', to: 'shelf', book: 'spine', color: 0x2a3a6a },
      // 学習机：引き出し（5）・机の上（4）
      { e: '🎸', img: 'it10_pick', to: 'desk', inDrawer: true, size: 26 }, { e: '🗜️', img: 'it10_capo', to: 'desk', inDrawer: true, size: 26 },
      { e: '🎛️', img: 'it7_tuner', to: 'desk', inDrawer: true, size: 28 }, { e: '🎧', img: 'it8_earphones', to: 'desk', inDrawer: true, size: 28 },
      { e: '⌚', img: 'it6_watch', to: 'desk', inDrawer: true, size: 28 },
      { e: '📷', img: 'it4_camera', to: 'desk', size: 34, unique: 'camera' }, { e: '🎶', img: 'it7_flute', to: 'desk', size: 42, unique: 'flute' },
      { e: '📱', img: 'it8_phone', to: 'desk', size: 28 }, { e: '🧿', img: 'it9_omamori', to: 'desk', size: 28, unique: 'omamori' },
      // 壁の棚（3）
      { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki' }, { e: '🎵', img: 'it4_musicbox', to: 'wallshelf', size: 30 },
      { e: '💿', img: 'it8_cd', to: 'wallshelf', size: 30 },
      // コルクボード（4）
      { e: '📸', img: 'it10_purikura', to: 'board', size: 30, box: 'cardboard' }, { e: '📄', img: 'it10_flyer', to: 'board', size: 30 },
      { e: '📝', img: 'it10_setlist', to: 'board', size: 30 }, { e: '🪭', img: 'it10_uchiwa', to: 'board', size: 34, box: 'cardboard' },
      // タンス（4）
      { e: '👕', img: 'it10_bandtee', to: 'tansu', color: 0x222222, slot: 2 }, { e: '🩳', img: 'it10_shorts', to: 'tansu', color: 0x8ab0d8, slot: 1 },
      { e: '👚', img: 'it10_camisole', to: 'tansu', color: 0xd8c8f0, slot: 1 }, { e: '🧦', img: 'it10_socks', to: 'tansu', color: 0xffffff, slot: 0 },
      // ハンガー（3）：浴衣はきれいに掛けておく
      { e: '👘', img: 'it10_yukata', to: 'hanger', hang: true, size: 52, box: 'cardboard' }, { e: '👚', img: 'it10_blouse', to: 'hanger', hang: true, size: 44 },
      { e: '👗', img: 'it10_skirt', to: 'hanger', hang: true, size: 44 },
      // フック（3）
      { e: '🎸', img: 'it10_gigbag', to: 'hook', alt: ['gstand'], altSpot: { gstand: 1 }, size: 48 }, { e: '👛', img: 'it10_kinchaku', to: 'hook', size: 30, box: 'cardboard' }, { e: '🎒', img: 'it10_schoolbag', to: 'hook', size: 42 },
      // ベッド（2）
      { e: '🧸', img: 'it4_bear', to: 'bed', size: 50 }, { e: '🛋️', img: 'it7_cushion', to: 'bed', size: 42 },
      // キャットタワー（3）
      { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
      // 洗濯かご（3）
      { e: '👕', img: 'it10_dirtytee', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 }, { e: '🟨', img: 'it10_facetowel', to: 'basket', size: 34 },
      // ごみ箱（4）
      { e: '🍧', img: 'it10_kakigori', to: 'trash', size: 30, box: 'cardboard' }, { e: '🍭', img: 'it10_cottoncandy', to: 'trash', size: 30, box: 'cardboard' },
      { e: '🎈', img: 'it10_yoyo', to: 'trash', size: 28 }, { e: '📄', img: 'it6_paperball', to: 'trash', size: 28 },
      // 思い出の品
      { e: '📸', img: 'it10_festphoto', memory: true, name: '夏祭りの写真',
        text: '提灯の下で、3人で撮った写真。\nみんな、笑いすぎて目がない。\n来年も、いっしょに行こうね。' },
    ],
  },
  {
    id: 11,
    chapter: 'ステージ 11',
    title: '17歳の秋　自分の部屋',
    intro: '文化祭のライブの、次の日。\n\n体育館いっぱいの拍手が、\nまだ耳に残っている。\n\n机の上には、\n白紙の進路希望の紙。',
    ending: '進路希望の紙は、まだ白紙のまま。\n\nでも、ノートには\n新しい歌が、ひとつ増えた。\n「歌を、つづけたい」',
    era: 'teen', vo: 's11', amb: 'amb_autumn', cat: 'mike_adult',
    introImg: 'sc_s11_intro', endingImg: 'sc_s11_ending',
    // ステージ7の秋の部屋をそのまま使う（四隅は同じ）
    room: { w: 8, d: 8, floor: 0xe0a868, floorLine: 0xcf9658, wallL: 0xe9e4dc, wallR: 0xeeeae2, trim: 0xd8c1a3,
      bg: { key: 'room_s7', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
        floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'autumn' }], rugs: [] },
    catStart: [4.6, 3.4],
    furniture: [
      // 左の壁ぞい
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34]] },
      // ギタースタンド（譜面台の場所）：ギターを立てる
      { id: 'gstand', name: 'ギタースタンド', art: 'f_guitarstand', artScale: 1.1, x: 2.0, y: 7.3, w: 0.7, d: 0.6, h: 40, color: 0x222222, mode: 'on', placeScale: 1.05,
        uv: [[0.52, 0.8], [0.05, 0.95]], slots: [[2.3, 7.5, 20], [2.0, 7.7, 20]] }, // 2つ目：ギターケースを立てかける
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_hook', flip: true, x: 0.02, y: 6.55, w: 0.25, d: 1.4, h: 120, z0: 100, color: 0xd9a066, mode: 'on', placeScale: 0.6,
        uv: [[0.044, 0.38], [0.265, 0.515], [0.469, 0.64], [0.690, 0.785]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // コルクボード（左の壁、タンスの上）：ライブの写真や、白紙の進路希望の紙などを4まい貼る
      { id: 'board', name: 'コルクボード', kind: 'board', art: 'f_corkboard', artScale: 1.15, flip: true, side: 'L', wall: true, x: 0.02, y: 2.9, w: 0.15, d: 1.1, h: 40, z0: 116,
        uv: [[0.30, 0.34], [0.70, 0.34], [0.30, 0.70], [0.70, 0.70]], mode: 'on', pin: true, pinW: 22,
        slots: [[0.02, 3.2, 140], [0.02, 3.7, 140], [0.02, 3.2, 128], [0.02, 3.7, 128]] },
      // 右の壁ぞい
      { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 4.6, y: 1.35, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
      { id: 'desk', name: '学習机', kind: 'desk', art: 'f_desk', x: 1.7, y: 0, w: 2.1, d: 0.9, h: 46, color: 0xd2ae84, mode: 'on', placeScale: 0.62,
        uv: [[0.196, 0.354], [0.343, 0.397], [0.490, 0.440], [0.637, 0.489], [0.425, 0.322], [0.572, 0.369]],
        slots: [[2.1, 0.4, 46], [2.6, 0.45, 46], [3.1, 0.4, 46], [2.3, 0.65, 46], [2.85, 0.65, 46], [3.45, 0.6, 46]] },
      { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
        slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
      { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed_s7', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xb8c4d6, mode: 'on',
        uv: [[0.637, 0.286], [0.754, 0.334], [0.503, 0.401], [0.637, 0.458]],
        slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
      // 床
      { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
      { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
        uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
        slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
    ],
    boxes: [
      { id: 'cardboard', name: '文化祭ライブの持ち帰り', kind: 'cardboard', art: 'box_cardboard', x: 2.6, y: 4.6, w: 1.0, d: 1.0, h: 32 },
    ],
    decor: [
      { key: 'd_rug_s11', rug: true, x0: 2.0, y0: 4.3, x1: 6.3, y1: 7.8 }, // 秋のラグ
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
      { key: 'd_clock', x: 4.75, y: 0.02, z: 150, w: 24, wall: true },
      { key: 'd_poster_s11', x: 0.02, y: 5.3, z: 112, w: 34, wall: true, flip: true }, // 手作りのライブのポスター
    ],
    items: [
      // ギタースタンド（1）
      { e: '🎸', img: 'it10_guitar', to: 'gstand', spot: 0, size: 56 },
      // 本棚（5）
      { e: '📘', img: 'it10_textbook', to: 'shelf', book: 'spine', color: 0x4a7ac0 }, { e: '📕', img: 'it10_guitarbook', to: 'shelf', book: 'spine', color: 0xc83a3a },
      { e: '📗', img: 'it11_songbook', to: 'shelf', book: 'spine', color: 0x2a6a3a }, { e: '📒', img: 'it10_musicmag', to: 'shelf', book: 'spine', color: 0xd07090 },
      { e: '📘', img: 'it6_album', to: 'shelf', book: 'spine', color: 0x2a3a6a },
      // 学習机：引き出し（5：進路のパンフレットはしまいこむ）・机の上（4）
      { e: '🎸', img: 'it10_pick', to: 'desk', inDrawer: true, size: 26 }, { e: '🗜️', img: 'it10_capo', to: 'desk', inDrawer: true, size: 26 },
      { e: '🎛️', img: 'it7_tuner', to: 'desk', inDrawer: true, size: 28 }, { e: '🎧', img: 'it8_earphones', to: 'desk', inDrawer: true, size: 28 },
      { e: '🏫', img: 'it11_pamphlets', to: 'desk', inDrawer: true, size: 32 },
      { e: '📷', img: 'it4_camera', to: 'desk', size: 34, unique: 'camera' }, { e: '🎶', img: 'it7_flute', to: 'desk', size: 42, unique: 'flute' },
      { e: '📱', img: 'it8_phone', to: 'desk', size: 28 }, { e: '🧿', img: 'it9_omamori', to: 'desk', size: 28, unique: 'omamori' },
      // 壁の棚（3）
      { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki' }, { e: '🎵', img: 'it4_musicbox', to: 'wallshelf', size: 30 },
      { e: '💿', img: 'it8_cd', to: 'wallshelf', size: 30 },
      // コルクボード（4）
      { e: '📸', img: 'it11_livephoto', to: 'board', size: 32, box: 'cardboard' }, { e: '📄', img: 'it11_shinroform', to: 'board', size: 30 },
      { e: '📝', img: 'it11_setlist', to: 'board', size: 30, box: 'cardboard' }, { e: '🎫', img: 'it11_ticket', to: 'board', size: 28, box: 'cardboard' },
      // タンス（4）
      { e: '🧶', img: 'it11_cardigan', to: 'tansu', color: 0xe8d8b8, slot: 2 }, { e: '👕', img: 'it10_bandtee', to: 'tansu', color: 0x222222, slot: 1 },
      { e: '🧦', img: 'it7_tights', to: 'tansu', color: 0x222222, slot: 0 }, { e: '🧦', img: 'it10_socks', to: 'tansu', color: 0xffffff, slot: 0 },
      // ハンガー（3）
      { e: '🧥', img: 'it11_blazer', to: 'hanger', hang: true, size: 50 }, { e: '👚', img: 'it11_shirt', to: 'hanger', hang: true, size: 44 },
      { e: '👗', img: 'it10_skirt', to: 'hanger', hang: true, size: 44 },
      // フック（3）
      { e: '🎸', img: 'it10_gigbag', to: 'hook', alt: ['gstand'], altSpot: { gstand: 1 }, size: 48 }, { e: '🎒', img: 'it10_schoolbag', to: 'hook', size: 42 }, { e: '👜', img: 'it11_tote', to: 'hook', size: 38, box: 'cardboard' },
      // ベッド（2）
      { e: '🧸', img: 'it4_bear', to: 'bed', size: 50 }, { e: '🛋️', img: 'it7_cushion', to: 'bed', size: 42 },
      // キャットタワー（3）
      { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
      // 洗濯かご（3）
      { e: '👕', img: 'it11_livetee', to: 'basket', size: 40, box: 'cardboard' }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 }, { e: '🟨', img: 'it10_facetowel', to: 'basket', size: 34 },
      // ごみ箱（4）
      { e: '〰️', img: 'it11_brokenstring', to: 'trash', size: 28 }, { e: '🥤', img: 'it11_drinkcup', to: 'trash', size: 30 },
      { e: '🪄', img: 'it11_glowstick', to: 'trash', size: 28, box: 'cardboard' }, { e: '📄', img: 'it6_paperball', to: 'trash', size: 28 },
      // 思い出の品（青春期のユニーク品1つ目）
      { e: '📓', img: 'it11_lyricnote', memory: true, unique: 'lyrics', name: '歌詞ノート', // 捨てられない思い出の物（このあとのステージにもずっとある）
        text: '書いては消して、また書いた歌詞。\nゆうべ歌った曲も、ここで生まれた。\n\n進路の紙は白紙でも、\nこのノートは、もう半分うまっている。' },
    ],
  },
  {
    id: 12,
    chapter: 'ステージ 12',
    title: '18歳の春　自分の部屋',
    intro: '高校の卒業式の、次の日。\n\n春から、音楽の学校へ行く。\nこの部屋を出て、\nミケといっしょに。\n\n荷物を、3つの箱に分けよう。',
    ending: 'からっぽになった部屋を、\nもう一度だけ見まわした。\n\n「いってきます」\nキャリーの中で、ミケが鳴いた。',
    era: 'teen', vo: 's12', amb: 'amb_spring', cat: 'mike_adult',
    introImg: 'sc_s12_intro', endingImg: 'sc_s12_ending',
    // 今の子ども部屋（ステージ7の部屋を見本に、窓の外を春の桜に）
    room: { w: 8, d: 8, floor: 0xe0a868, floorLine: 0xcf9658, wallL: 0xe9e4dc, wallR: 0xeeeae2, trim: 0xd8c1a3,
      bg: { key: 'room_s12', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
        floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
      windows: [{ x0: 2.0, x1: 3.7, view: 'spring' }], rugs: [] },
    catStart: [6.6, 1.4],
    furniture: [
      // 左の壁ぞい
      { id: 'shelf', name: '本棚', art: 'f_shelf', flip: true, x: 0, y: 0.3, w: 0.7, d: 2.2, h: 104, color: 0xb98a62, mode: 'books', open: true, placeScale: 0.5,
        uv: [[0.17, 0.335], [0.31, 0.36], [0.45, 0.39], [0.218, 0.562], [0.436, 0.602], [0.218, 0.778], [0.436, 0.819]],
        uvSpine: [[0.14, 0.325], [0.212, 0.338], [0.284, 0.351], [0.356, 0.363], [0.428, 0.376]],
        slots: [[0.5, 0.7, 36], [0.5, 1.05, 36], [0.5, 1.4, 36], [0.5, 1.75, 36], [0.5, 0.8, 70], [0.5, 1.2, 70], [0.5, 1.6, 70]] },
      { id: 'tansu', name: 'タンス', art: 'f_tansu', flip: true, x: 0, y: 2.9, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 4.2, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
        hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
        uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
        slots: [[0.4, 4.6, 34], [0.4, 4.9, 34], [0.4, 5.2, 34]] },
      // ギタースタンド（譜面台の場所）：ギターを立てる
      { id: 'gstand', name: 'ギタースタンド', art: 'f_guitarstand', artScale: 1.1, x: 2.0, y: 7.3, w: 0.7, d: 0.6, h: 40, color: 0x222222, mode: 'on', placeScale: 1.05,
        uv: [[0.52, 0.8], [0.05, 0.95]], slots: [[2.3, 7.5, 20], [2.0, 7.7, 20]] }, // 2つ目：ギターケースを立てかける
      { id: 'hook', name: 'フック', kind: 'hook', wall: true, art: 'f_hook', flip: true, x: 0.02, y: 6.55, w: 0.25, d: 1.4, h: 120, z0: 100, color: 0xd9a066, mode: 'on', placeScale: 0.6,
        uv: [[0.044, 0.38], [0.265, 0.515], [0.469, 0.64], [0.690, 0.785]], pegs: true,
        slots: [[0.2, 6.4, 100], [0.2, 6.8, 100], [0.2, 7.2, 100], [0.2, 7.6, 100]] },
      // コルクボード（左の壁、タンスの上）：新しい部屋の間取り図とライブの写真
      { id: 'board', name: 'コルクボード', kind: 'board', art: 'f_corkboard', artScale: 1.15, flip: true, side: 'L', wall: true, x: 0.02, y: 2.9, w: 0.15, d: 1.1, h: 40, z0: 116,
        uv: [[0.30, 0.34], [0.70, 0.34], [0.30, 0.70], [0.70, 0.70]], mode: 'on', pin: true, pinW: 22,
        slots: [[0.02, 3.2, 140], [0.02, 3.7, 140], [0.02, 3.2, 128], [0.02, 3.7, 128]] },
      // 右の壁ぞい
      { id: 'desk', name: '学習机', kind: 'desk', art: 'f_desk', x: 1.7, y: 0, w: 2.1, d: 0.9, h: 46, color: 0xd2ae84, mode: 'on', placeScale: 0.62,
        uv: [[0.196, 0.354], [0.343, 0.397], [0.490, 0.440], [0.637, 0.489], [0.425, 0.322], [0.572, 0.369]],
        slots: [[2.1, 0.4, 46], [2.6, 0.45, 46], [3.1, 0.4, 46], [2.3, 0.65, 46], [2.85, 0.65, 46], [3.45, 0.6, 46]] },
      { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
        slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
      { id: 'bed', name: 'ベッド', soft: true, catRest: true, art: 'f_bed_s7', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xb8c4d6, mode: 'on',
        uv: [[0.637, 0.286], [0.754, 0.334], [0.503, 0.401], [0.637, 0.458]],
        slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
      // 床

      // 家を出る荷造り：段ボール3つ（ステージ9の箱の絵を使い回し）・ミケのキャリー・旅行かばん
      { id: 'keep', name: '持っていく', art: 'f_box_keep', x: 4.0, y: 4.0, w: 0.9, d: 0.9, h: 30, color: 0xd8b088, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_box_keep_half', full: 'f_box_keep_half', closed: 'f_box_keep_closed' } },
      { id: 'give', name: '実家に置いていく', art: 'f_box_give', x: 7.0, y: 3.6, w: 0.9, d: 0.9, h: 30, color: 0xd8b088, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_box_give_half', full: 'f_box_give_half', closed: 'f_box_give_closed' } },
      { id: 'dispose', name: '処分', art: 'f_box_dispose', x: 7.0, y: 5.2, w: 0.9, d: 0.9, h: 30, color: 0xd8b088, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_box_dispose_half', full: 'f_box_dispose_half', closed: 'f_box_dispose_closed' } },
      { id: 'carrier', name: 'ミケのキャリーバッグ', art: 'f_carrier', artScale: 1.2, x: 6.8, y: 6.9, w: 0.8, d: 0.6, h: 30, color: 0xf2c4b4, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_carrier_half', full: 'f_carrier_half', closed: 'f_carrier_closed' } },
      { id: 'bag', name: '旅行かばん', art: 'f_tabibag', x: 3.6, y: 6.7, w: 1.0, d: 0.6, h: 30, color: 0x2a3a6a, mode: 'pile', placeScale: 0.45,
        fillArt: { half: 'f_tabibag_half', full: 'f_tabibag_half', closed: 'f_tabibag_closed' } },
    ],
    boxes: [],
    decor: [
      { key: 'd_lamp', x: 3.45, y: 0.3, z: 40, w: 22 },
      { key: 'd_clock', x: 4.75, y: 0.02, z: 150, w: 24, wall: true },
    ],
    items: [
      // 持っていく（7）：ずっと残る物は全部ここ
      { e: '📷', img: 'it4_camera', to: 'keep', size: 34, unique: 'camera' }, { e: '🎶', img: 'it7_flute', to: 'keep', size: 40, unique: 'flute' },
      { e: '💌', img: 'it6_yosegaki', to: 'keep', size: 32, unique: 'yosegaki' }, { e: '🧿', img: 'it9_omamori', to: 'keep', size: 28, unique: 'omamori' },
      { e: '📓', img: 'it11_lyricnote', to: 'keep', size: 32, unique: 'lyrics' }, { e: '✉️', img: 'it12_admission', to: 'keep', size: 34 },
      { e: '🎸', img: 'it10_pick', to: 'keep', size: 26 },
      // 実家に置いていく（7）
      { e: '📘', img: 'it6_album', to: 'give', size: 34, name: '小学校の卒業アルバム' }, { e: '🧸', img: 'it4_bear', to: 'give', size: 40 },
      { e: '🎵', img: 'it4_musicbox', to: 'give', size: 30 }, { e: '📒', img: 'it7_bandbook', to: 'give', size: 32 },
      { e: '📘', img: 'it10_textbook', to: 'give', size: 32 }, { e: '📜', img: 'it12_diploma', to: 'give', size: 38 },
      { e: '📸', img: 'it12_classphoto', to: 'give', size: 34 },
      // 処分（5）
      { e: '📄', img: 'it12_oldprint', to: 'dispose', size: 34 }, { e: '📚', img: 'it12_oldnotes', to: 'dispose', size: 34 },
      { e: '📄', img: 'it6_paperball', to: 'dispose', size: 28 }, { e: '🪄', img: 'it11_glowstick', to: 'dispose', size: 28 },
      { e: '〰️', img: 'it11_brokenstring', to: 'dispose', size: 28 },
      // 旅行かばん（5）
      { e: '👕', img: 'it10_bandtee', to: 'bag', size: 36 }, { e: '🧶', img: 'it11_cardigan', to: 'bag', size: 36 },
      { e: '🧦', img: 'it10_socks', to: 'bag', size: 28 }, { e: '🎧', img: 'it8_earphones', to: 'bag', size: 28 }, { e: '👝', img: 'it12_pouch', to: 'bag', size: 30 },
      // ミケのキャリーバッグ（3）
      { e: '🧣', img: 'it_towel', to: 'carrier', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'carrier', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'carrier', size: 30 },
      // ギタースタンド（1）・フック（2）
      { e: '🎸', img: 'it10_guitar', to: 'gstand', spot: 0, size: 56 },
      { e: '🎸', img: 'it10_gigbag', to: 'hook', alt: ['gstand'], altSpot: { gstand: 1 }, size: 48 }, { e: '👜', img: 'it11_tote', to: 'hook', size: 38 },
      // ハンガー（3）：制服は、最後にきれいに掛けておく
      { e: '🧥', img: 'it11_blazer', to: 'hanger', hang: true, size: 50 }, { e: '👚', img: 'it11_shirt', to: 'hanger', hang: true, size: 44 },
      { e: '👗', img: 'it10_skirt', to: 'hanger', hang: true, size: 44 },
      // 机の上（2）・ベッド（1）・コルクボード（2）
      { e: '📱', img: 'it8_phone', to: 'desk', size: 28 }, { e: '📦', img: 'it12_tape', to: 'desk', size: 30 },
      { e: '🛋️', img: 'it7_cushion', to: 'bed', size: 42 },
      { e: '🏠', img: 'it12_floorplan', to: 'board', size: 32 }, { e: '📸', img: 'it11_livephoto', to: 'board', size: 32 },
      // 思い出の品
      { e: '💌', img: 'it12_letter', memory: true, name: '家族からの手紙',
        text: '段ボールのすきまに、\nそっと入れてあった手紙。\n\n「好きなことを、がんばりなさい。\nミケのこと、たのんだよ」' },
    ],
  },
  {
    id: 13,
    chapter: 'ステージ 13',
    title: '19歳の夏　東京の1LDK',
    intro: '専門学校の、前期の発表会がおわった日。\n\nバイトと練習で、\n部屋はずっとこのまま。\n\nひさしぶりに、\n寝室とリビングを片付けよう。',
    ending: '同じ学校に、すごい子がいる。\n少しだけ、こわくなった。\n\nでも、今夜も歌を書く。\nミケの寝息を、聞きながら。',
    era: 'teen', vo: 's13', amb: 'amb_engawa', cat: 'mike_adult',
    introImg: 'sc_s13_intro', endingImg: 'sc_s13_ending',
    // ここから一人暮らし：部屋が2つ（寝室・LDK）。上のボタンで行き来する。物は部屋をまたがない
    rooms: [
      { name: '寝室', icon: '🛏 ',
        room: { w: 8, d: 8, floor: 0xd9b27a, floorLine: 0xc49a62, wallL: 0xf4f2ee, wallR: 0xf7f5f1, trim: 0xffffff,
          bg: { key: 'room_s13a', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'summer' }], rugs: [] },
        catStart: [6.6, 1.4],
        furniture: [
          { id: 'cbox', name: 'カラーボックス', art: 'f_colorbox', flip: true, x: 0, y: 0.4, w: 0.6, d: 1.4, h: 90, color: 0xffffff, mode: 'books', open: true, placeScale: 0.5,
            uv: [[0.344, 0.40], [0.344, 0.63], [0.42, 0.66], [0.344, 0.86]],
            uvSpine: [[0.237, 0.373], [0.313, 0.396], [0.39, 0.42], [0.466, 0.444]],
            slots: [[0.4, 0.7, 60], [0.4, 1.1, 60], [0.4, 0.7, 30], [0.4, 1.1, 30]] },
          { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 3.0, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
            hang: [[0.351, 0.178], [0.500, 0.217], [0.638, 0.237]],
            uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
            slots: [[0.4, 3.4, 34], [0.4, 3.7, 34], [0.4, 4.0, 34]] },
          { id: 'gstand', name: 'ギタースタンド', art: 'f_guitarstand', artScale: 1.1, x: 1.2, y: 6.6, w: 0.7, d: 0.6, h: 40, color: 0x222222, mode: 'on', placeScale: 1.05,
            uv: [[0.52, 0.8], [0.05, 0.95]], slots: [[1.5, 6.8, 20], [1.2, 7.0, 20]] },
          { id: 'desk', name: '机', kind: 'desk', art: 'f_desk13', x: 1.6, y: 0, w: 2.0, d: 0.8, h: 46, color: 0xffffff, mode: 'on', placeScale: 0.6,
            uv: [[0.25, 0.30], [0.40, 0.34], [0.55, 0.38], [0.45, 0.27], [0.62, 0.31]],
            slots: [[2.0, 0.4, 46], [2.5, 0.4, 46], [3.0, 0.4, 46], [2.3, 0.6, 46], [2.8, 0.6, 46]] },
          { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
            slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
          { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed13', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xffffff, mode: 'on',
            uv: [[0.62, 0.30], [0.74, 0.35], [0.50, 0.42], [0.63, 0.47]],
            slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
          { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
          { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
            uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
            slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
        ],
        boxes: [],
        decor: [],
        items: [
          // 机（5）
          { e: '💻', img: 'it13_laptop', to: 'desk', size: 34 }, { e: '🎙️', img: 'it13_mic', to: 'desk', size: 32 },
          { e: '📓', img: 'it11_lyricnote', to: 'desk', size: 30, unique: 'lyrics' }, { e: '🧿', img: 'it9_omamori', to: 'desk', size: 26, unique: 'omamori' },
          { e: '📷', img: 'it4_camera', to: 'desk', size: 32, unique: 'camera' },
          // カラーボックス（4）
          { e: '📕', img: 'it13_theorybook', to: 'cbox', book: 'spine', color: 0x5a3a7a }, { e: '📁', img: 'it13_scorefile', to: 'cbox', book: 'spine', color: 0x222222 },
          { e: '📗', img: 'it11_songbook', to: 'cbox', book: 'spine', color: 0x2a6a3a }, { e: '📒', img: 'it10_musicmag', to: 'cbox', book: 'spine', color: 0xd07090 },
          // 壁の棚（3）
          { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki' }, { e: '🎶', img: 'it7_flute', to: 'wallshelf', size: 40, unique: 'flute' },
          { e: '💿', img: 'it8_cd', to: 'wallshelf', size: 30 },
          // ハンガー（2）
          { e: '☕', img: 'it13_cafeuniform', to: 'hanger', hang: true, size: 46 }, { e: '👗', img: 'it13_onepiece', to: 'hanger', hang: true, size: 46 },
          // ギタースタンド（2：ギターと、横に立てかけるギターケース）
          { e: '🎸', img: 'it10_guitar', to: 'gstand', spot: 0, size: 56 }, { e: '🎸', img: 'it10_gigbag', to: 'gstand', spot: 1, size: 48 },
          // ベッド（2）
          { e: '🛏️', img: 'it13_blanket', to: 'bed', size: 44 }, { e: '🛋️', img: 'it7_cushion', to: 'bed', size: 40 },
          // キャットタワー（3）・洗濯かご（3）
          { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
          { e: '👕', img: 'it13_dirtytee', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 }, { e: '🟨', img: 'it10_facetowel', to: 'basket', size: 34 },
          // 思い出の品
          { e: '📸', img: 'it13_bandphoto', memory: true, name: 'バンドを組んだ日の写真',
            text: '専門学校で組んだ、はじめてのバンド。\nとなりで笑っているのは、ベースの彼。\n\n「おまえの歌、いいよな」\nあの一言が、ずっと残っている。' },
        ],
      },
      { name: 'LDK', icon: '🍳 ',
        room: { w: 8, d: 8, floor: 0xd9b27a, floorLine: 0xc49a62, wallL: 0xf4f2ee, wallR: 0xf7f5f1, trim: 0xffffff,
          bg: { key: 'room_s13b', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'summer' }], rugs: [] },
        catStart: [5.0, 4.4],
        furniture: [
          { id: 'kitchen', name: 'キッチン', art: 'f_kitchen', flip: true, x: 0, y: 0.4, w: 0.9, d: 2.4, h: 60, color: 0xffffff, mode: 'on', placeScale: 0.55,
            uv: [[0.30, 0.25], [0.62, 0.40], [0.45, 0.32]],
            slots: [[0.4, 0.9, 60], [0.4, 1.8, 60], [0.4, 1.3, 60]] },
          { id: 'fridge', name: '冷蔵庫', art: 'f_fridge', flip: true, x: 0, y: 3.0, w: 0.8, d: 0.9, h: 90, color: 0xffffff, mode: 'inside' },
          { id: 'cupboard', name: '食器棚', art: 'f_cupboard', flip: true, x: 0, y: 4.2, w: 0.6, d: 1.2, h: 100, color: 0xd8b888, mode: 'on', placeScale: 0.5,
            uv: [[0.38, 0.20], [0.60, 0.27], [0.38, 0.36], [0.60, 0.43]],
            slots: [[0.3, 4.5, 80], [0.3, 4.9, 80], [0.3, 4.5, 60], [0.3, 4.9, 60]] },
          { id: 'tvboard', name: 'テレビ台', art: 'f_tvboard13', x: 4.6, y: 0, w: 2.2, d: 0.6, h: 30, color: 0xffffff, mode: 'on', placeScale: 0.55,
            uv: [[0.62, 0.51], [0.76, 0.55], [0.88, 0.59]],
            slots: [[5.8, 0.3, 30], [6.2, 0.3, 30], [6.6, 0.3, 30]] },
          { id: 'table', name: 'ローテーブル', kind: 'table', art: 'f_lowtable13', x: 4.4, y: 2.4, w: 1.3, d: 1.3, h: 26, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.35, 0.28], [0.55, 0.24], [0.62, 0.36], [0.42, 0.40]],
            slots: [[4.8, 2.8, 26], [5.2, 2.7, 26], [5.3, 3.1, 26], [4.9, 3.2, 26]] },
          { id: 'sofa', name: 'ソファ', kind: 'sofa', soft: true, catRest: true, art: 'f_sofa13', x: 6.3, y: 2.6, w: 1.2, d: 2.0, h: 40, color: 0xe8c040, mode: 'on', placeScale: 0.55,
            uv: [[0.40, 0.42], [0.62, 0.50]], slots: [[6.7, 3.2, 30], [6.8, 3.9, 30]] },
          { id: 'catcorner', name: 'ミケのごはんコーナー', art: 'f_catcorner', x: 2.2, y: 6.6, w: 1.0, d: 0.7, h: 4, color: 0xf2c4c4, mode: 'on', placeScale: 0.6,
            uv: [[0.35, 0.45], [0.65, 0.50]], slots: [[2.5, 6.9, 4], [2.9, 6.9, 4]] },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.4, y: 0.3, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
        ],
        boxes: [
          { id: 'cardboard', name: '実家からの仕送り', kind: 'cardboard', art: 'box_cardboard', x: 3.0, y: 4.6, w: 1.0, d: 1.0, h: 32 },
        ],
        decor: [],
        items: [
          // キッチン（2）
          { e: '🍳', img: 'it13_pan', to: 'kitchen', size: 34 }, { e: '🫖', img: 'it13_kettle', to: 'kitchen', size: 32 },
          // 食器棚（4）：おばあちゃんの湯のみも
          { e: '☕', img: 'it13_mugs', to: 'cupboard', size: 30 }, { e: '🍽️', img: 'it13_plates', to: 'cupboard', size: 32 },
          { e: '🍚', img: 'it13_bowl', to: 'cupboard', size: 30 }, { e: '🍵', img: 'it5_yunomi', to: 'cupboard', size: 26, name: 'おばあちゃんの湯のみ' },
          // 冷蔵庫（3）
          { e: '🥛', img: 'it13_milk', to: 'fridge', size: 30 }, { e: '🥬', img: 'it13_vegetables', to: 'fridge', size: 36, box: 'cardboard' },
          { e: '🍮', img: 'it13_pudding', to: 'fridge', size: 30, box: 'cardboard' },
          // ローテーブル（2）・ソファ（1）
          { e: '📄', img: 'it13_handout', to: 'table', size: 30 }, { e: '📟', img: 'it13_remote', to: 'table', size: 26 },
          { e: '🛋️', img: 'it13_cushion', to: 'sofa', size: 38 },
          // テレビ台（3）
          { e: '🔊', img: 'it13_speaker', to: 'tvboard', size: 34 }, { e: '🪴', img: 'it13_plant', to: 'tvboard', size: 32 }, { e: '💿', img: 'it13_vinyl', to: 'tvboard', size: 32 },
          // ミケのごはんコーナー（2）
          { e: '🐟', img: 'it13_catfood', to: 'catcorner', size: 32, box: 'cardboard' }, { e: '🥣', img: 'it13_catbowl', to: 'catcorner', size: 28 },
          // ごみ箱（4）
          { e: '🍜', img: 'it13_cupnoodle', to: 'trash', size: 28 }, { e: '🍱', img: 'it13_bento', to: 'trash', size: 30 },
          { e: '🥫', img: 'it13_can', to: 'trash', size: 28 }, { e: '🧾', img: 'it13_receipt', to: 'trash', size: 24 },
        ],
      },
    ],
  },
  {
    id: 14,
    chapter: 'ステージ 14',
    title: '20歳の冬　東京の1LDK',
    intro: 'オーディションの、最終審査の日。\n\n名前は、呼ばれなかった。\n受かったのは、あの子だった。\n\n雪の中、どうやって\n帰ってきたのか覚えていない。',
    ending: 'ピンポン、と鳴った。\nドアの前に、ベースの彼がいた。\n\n「鍋、しよう」\nその夜、はじめて手をつないだ。',
    era: 'teen', vo: 's14', amb: 'amb_winter', cat: 'mike_adult',
    introImg: 'sc_s14_intro', endingImg: 'sc_s14_ending',
    // ここから一人暮らし：部屋が2つ（寝室・LDK）。上のボタンで行き来する。物は部屋をまたがない
    rooms: [
      { name: '寝室', icon: '🛏 ',
        room: { w: 8, d: 8, floor: 0xd9b27a, floorLine: 0xc49a62, wallL: 0xf4f2ee, wallR: 0xf7f5f1, trim: 0xffffff,
          bg: { key: 'room_s14a', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'winter' }], rugs: [] },
        catStart: [6.6, 1.4],
        furniture: [
          { id: 'cbox', name: 'カラーボックス', art: 'f_colorbox', flip: true, x: 0, y: 0.4, w: 0.6, d: 1.4, h: 90, color: 0xffffff, mode: 'books', open: true, placeScale: 0.5,
            uv: [[0.344, 0.40], [0.344, 0.63], [0.42, 0.66], [0.344, 0.86]],
            uvSpine: [[0.237, 0.373], [0.313, 0.396], [0.39, 0.42], [0.466, 0.444]],
            slots: [[0.4, 0.7, 60], [0.4, 1.1, 60], [0.4, 0.7, 30], [0.4, 1.1, 30]] },
          { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 3.0, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
            hang: [[0.340, 0.176], [0.440, 0.196], [0.540, 0.217], [0.640, 0.237]],
            uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
            slots: [[0.4, 3.4, 34], [0.4, 3.7, 34], [0.4, 4.0, 34]] },
          { id: 'gstand', name: 'ギタースタンド', art: 'f_guitarstand', artScale: 1.1, x: 1.2, y: 6.6, w: 0.7, d: 0.6, h: 40, color: 0x222222, mode: 'on', placeScale: 1.05,
            uv: [[0.52, 0.8], [0.05, 0.95]], slots: [[1.5, 6.8, 20], [1.2, 7.0, 20]] },
          { id: 'desk', name: '机', kind: 'desk', art: 'f_desk13', x: 1.6, y: 0, w: 2.0, d: 0.8, h: 46, color: 0xffffff, mode: 'on', placeScale: 0.6,
            uv: [[0.25, 0.30], [0.40, 0.34], [0.55, 0.38], [0.45, 0.27], [0.62, 0.31]],
            slots: [[2.0, 0.4, 46], [2.5, 0.4, 46], [3.0, 0.4, 46], [2.3, 0.6, 46], [2.8, 0.6, 46]] },
          { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.2, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
            slots: [[6.45, 0.22, 91], [6.9, 0.22, 91], [7.35, 0.22, 91]] },
          { id: 'bed', name: 'ベッド', soft: true, art: 'f_bed13', x: 5.9, y: 0, w: 2.0, d: 3.0, h: 24, color: 0xffffff, mode: 'on',
            uv: [[0.62, 0.30], [0.74, 0.35], [0.50, 0.42], [0.63, 0.47]],
            slots: [[6.7, 0.6, 30], [7.3, 0.6, 30], [6.6, 1.3, 28], [7.3, 1.4, 28]] },
          // 思い出の箱（ステージ6の箱）：歌詞ノート・マイク・デモCDをしまって、ふたを閉じる（音楽をいったんしまう）
          { id: 'mbox', name: '思い出の箱', art: 'f_memorybox', artScale: 1.1, x: 3.4, y: 4.4, w: 1.1, d: 1.0, h: 34, color: 0xf3e3c8, mode: 'pile', placeScale: 0.45,
            fillArt: { half: 'f_memorybox_half', full: 'f_memorybox_half', closed: 'f_memorybox_closed' } },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 4.4, y: 1.2, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
          { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.7, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
          { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
            uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
            slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
        ],
        boxes: [],
        decor: [],
        items: [
          // 思い出の箱（5）：音楽のものをしまう
          { e: '📓', img: 'it11_lyricnote', to: 'mbox', size: 30, unique: 'lyrics' }, { e: '🎙️', img: 'it13_mic', to: 'mbox', size: 30 },
          { e: '💿', img: 'it14_demo', to: 'mbox', size: 30 }, { e: '📗', img: 'it11_songbook', to: 'mbox', size: 30 }, { e: '🎸', img: 'it10_pick', to: 'mbox', size: 24 },
          // 机（4）
          { e: '💻', img: 'it13_laptop', to: 'desk', size: 34 }, { e: '🖼️', img: 'it14_pairphoto', to: 'desk', size: 32, lover: true },
          { e: '🧿', img: 'it9_omamori', to: 'desk', size: 26, unique: 'omamori' }, { e: '📷', img: 'it4_camera', to: 'desk', size: 32, unique: 'camera' },
          // カラーボックス（3）
          { e: '📕', img: 'it13_theorybook', to: 'cbox', book: 'spine', color: 0x5a3a7a }, { e: '📁', img: 'it13_scorefile', to: 'cbox', book: 'spine', color: 0x222222 },
          { e: '📒', img: 'it10_musicmag', to: 'cbox', book: 'spine', color: 0xd07090 },
          // 壁の棚（3）
          { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki' }, { e: '🎶', img: 'it7_flute', to: 'wallshelf', size: 40, unique: 'flute' },
          { e: '💿', img: 'it8_cd', to: 'wallshelf', size: 30 },
          // ハンガー（3）：彼のパーカー（恋人の物）
          { e: '🧥', img: 'it14_coat', to: 'hanger', hang: true, size: 50 }, { e: '🧥', img: 'it14_hishoodie', to: 'hanger', hang: true, size: 50, lover: true },
          { e: '☕', img: 'it13_cafeuniform', to: 'hanger', hang: true, size: 46 },
          // ギタースタンド（2）
          { e: '🎸', img: 'it10_guitar', to: 'gstand', spot: 0, size: 56 }, { e: '🎸', img: 'it10_gigbag', to: 'gstand', spot: 1, size: 48 },
          // ベッド（2）
          { e: '🧶', img: 'it14_knit', to: 'hanger', hang: true, size: 46 }, { e: '🛋️', img: 'it7_cushion', to: 'bed', size: 40 },
          // キャットタワー（3）・洗濯かご（3）・ごみ箱（2）
          { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
          { e: '👕', img: 'it13_dirtytee', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 }, { e: '🟨', img: 'it10_facetowel', to: 'basket', size: 34 },
          { e: '🪪', img: 'it14_entrypass', to: 'trash', size: 28 }, { e: '🤧', img: 'it14_tissue', to: 'trash', size: 26 },
          // 思い出の品（青春期のユニーク品2つ目）
          { e: '✉️', img: 'it14_rejection', memory: true, unique: 'rejection', name: 'オーディションの不合格通知', // 捨てられない思い出の物（このあとのステージにもずっとある）
            text: '何度も、にぎりつぶしかけた。\nでも、捨てられなかった。\n\nいちばん悔しかった日のことを、\nわすれたくなかった。' },
        ],
      },
      { name: 'LDK', icon: '🍳 ',
        room: { w: 8, d: 8, floor: 0xd9b27a, floorLine: 0xc49a62, wallL: 0xf4f2ee, wallR: 0xf7f5f1, trim: 0xffffff,
          bg: { key: 'room_s14b', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'winter' }], rugs: [] },
        catStart: [5.0, 4.4],
        furniture: [
          { id: 'kitchen', name: 'キッチン', art: 'f_kitchen', flip: true, x: 0, y: 0.4, w: 0.9, d: 2.4, h: 60, color: 0xffffff, mode: 'on', placeScale: 0.55,
            uv: [[0.30, 0.25], [0.62, 0.40], [0.45, 0.32]],
            slots: [[0.4, 0.9, 60], [0.4, 1.8, 60], [0.4, 1.3, 60]] },
          { id: 'fridge', name: '冷蔵庫', art: 'f_fridge', flip: true, x: 0, y: 3.0, w: 0.8, d: 0.9, h: 90, color: 0xffffff, mode: 'inside' },
          { id: 'cupboard', name: '食器棚', art: 'f_cupboard', flip: true, x: 0, y: 4.2, w: 0.6, d: 1.2, h: 100, color: 0xd8b888, mode: 'on', placeScale: 0.5,
            uv: [[0.38, 0.20], [0.60, 0.27], [0.38, 0.36], [0.60, 0.43]],
            slots: [[0.3, 4.5, 80], [0.3, 4.9, 80], [0.3, 4.5, 60], [0.3, 4.9, 60]] },
          { id: 'tvboard', name: 'テレビ台', art: 'f_tvboard13', x: 4.6, y: 0, w: 2.2, d: 0.6, h: 30, color: 0xffffff, mode: 'on', placeScale: 0.55,
            uv: [[0.62, 0.51], [0.76, 0.55], [0.88, 0.59]],
            slots: [[5.8, 0.3, 30], [6.2, 0.3, 30], [6.6, 0.3, 30]] },
          { id: 'table', name: 'こたつ', kind: 'table', catRest: true, art: 'f_kotatsu13', x: 5.0, y: 2.1, w: 1.4, d: 1.4, h: 30, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.35, 0.28], [0.55, 0.24], [0.62, 0.36], [0.42, 0.40]],
            slots: [[5.5, 2.6, 26], [5.9, 2.5, 26], [6.0, 2.9, 26], [5.6, 3.0, 26]] },
          // 後ろ向きのソファ（こたつをはさんでテレビを向く）。物は見える座面の上へ
          { id: 'sofa', name: 'ソファ', kind: 'sofa', soft: true, art: 'f_sofa14b', artScale: 1.05, x: 4.8, y: 4.15, w: 2.0, d: 0.9, h: 40, color: 0xe8c040, mode: 'on', placeScale: 0.55,
            uv: [[0.42, 0.22], [0.62, 0.32]], slots: [[5.5, 4.35, 40], [6.1, 4.35, 40]] },
          { id: 'catcorner', name: 'ミケのごはんコーナー', art: 'f_catcorner', x: 2.2, y: 6.6, w: 1.0, d: 0.7, h: 4, color: 0xf2c4c4, mode: 'on', placeScale: 0.6,
            uv: [[0.35, 0.45], [0.65, 0.50]], slots: [[2.5, 6.9, 4], [2.9, 6.9, 4]] },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.4, y: 0.3, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
        ],
        boxes: [],
        decor: [],
        items: [
          // キッチン（2）
          { e: '🍲', img: 'it14_hotpot', to: 'kitchen', size: 36 }, { e: '🫖', img: 'it13_kettle', to: 'kitchen', size: 32 },
          // 食器棚（4）：おそろいのマグ（恋人の物）
          { e: '☕', img: 'it14_pairmug', to: 'cupboard', size: 30, lover: true }, { e: '🍽️', img: 'it13_plates', to: 'cupboard', size: 32 },
          { e: '🍚', img: 'it13_bowl', to: 'cupboard', size: 30 }, { e: '🍵', img: 'it5_yunomi', to: 'cupboard', size: 26, name: 'おばあちゃんの湯のみ' },
          // 冷蔵庫（2）
          { e: '🥛', img: 'it13_milk', to: 'fridge', size: 30 }, { e: '🍮', img: 'it13_pudding', to: 'fridge', size: 30 },
          // こたつ（3）：彼のピック（恋人の物）
          { e: '🍊', img: 'it9_mikan', to: 'table', size: 32 }, { e: '🎸', img: 'it14_hispick', to: 'table', size: 24, lover: true }, { e: '📟', img: 'it13_remote', to: 'table', size: 26 },
          // ソファ（1）・テレビ台（3）・ミケのごはんコーナー（2）
          { e: '🛋️', img: 'it13_cushion', to: 'sofa', size: 38 },
          { e: '🔊', img: 'it13_speaker', to: 'tvboard', size: 34 }, { e: '🪴', img: 'it13_plant', to: 'tvboard', size: 32 }, { e: '💿', img: 'it13_vinyl', to: 'tvboard', size: 32 },
          { e: '🐟', img: 'it13_catfood', to: 'catcorner', size: 32 }, { e: '🥣', img: 'it13_catbowl', to: 'catcorner', size: 28 },
          // ごみ箱（3）
          { e: '🥫', img: 'it14_beercan', to: 'trash', size: 28 }, { e: '🍜', img: 'it13_cupnoodle', to: 'trash', size: 28 }, { e: '🧾', img: 'it13_receipt', to: 'trash', size: 24 },
        ],
      },
    ],
  },
  {
    id: 15,
    chapter: 'ステージ 15',
    title: '21歳の春　ふたりの部屋',
    intro: '桜の咲く日に、引っ越した。\n\n段ボールの山の向こうで、\n彼が「重っ」と笑っている。\n\nきょうから、ここが\nふたりと一匹の部屋。',
    ending: '引っ越しそばを、\nおそろいのお茶わんで食べた。\n\nギターは、まだ押し入れの中。\nそれでも、春の夜はあたたかかった。',
    era: 'adult', vo: 's15', amb: 'amb_spring', cat: 'mike_adult',
    introImg: 'sc_s15_intro', endingImg: 'sc_s15_ending',
    // 新居（寝室・LDK）。ふたり分の荷物をまぜて片付ける。彼の物は lover（ステージ17でごみ箱へ）
    rooms: [
      { name: '寝室', icon: '🛏 ',
        room: { w: 8, d: 8, floor: 0xc99a62, floorLine: 0xb4844e, wallL: 0xeee6dc, wallR: 0xf2ebe2, trim: 0xffffff,
          bg: { key: 'room_s15a', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'sakura' }], rugs: [] },
        catStart: [6.6, 4.2],
        furniture: [
          { id: 'cbox', name: 'カラーボックス', art: 'f_colorbox', flip: true, x: 0, y: 0.4, w: 0.6, d: 1.4, h: 90, color: 0xffffff, mode: 'books', open: true, placeScale: 0.5,
            uv: [[0.344, 0.40], [0.344, 0.63], [0.42, 0.66], [0.344, 0.86]],
            uvSpine: [[0.237, 0.373], [0.313, 0.396], [0.39, 0.42], [0.466, 0.444]],
            slots: [[0.4, 0.7, 60], [0.4, 1.1, 60], [0.4, 0.7, 30], [0.4, 1.1, 30]] },
          { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 2.6, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
            hang: [[0.340, 0.176], [0.440, 0.196], [0.540, 0.217], [0.640, 0.237]],
            uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
            slots: [[0.4, 3.0, 34], [0.4, 3.3, 34], [0.4, 3.6, 34]] },
          // クローゼット：思い出の箱（音楽の物）と不合格通知をしまいこむ
          { id: 'closet', name: 'クローゼット', art: 'f_closet15', flip: true, x: 0, y: 5.3, w: 0.8, d: 1.8, h: 120, color: 0xffffff, mode: 'inside' },
          { id: 'gstand', name: 'ギターとベースのスタンド', art: 'f_gstand15', artScale: 1.1, x: 2.2, y: 6.8, w: 1.1, d: 0.6, h: 40, color: 0x222222, mode: 'on', placeScale: 1.05,
            uv: [[0.30, 0.75], [0.70, 0.75]], slots: [[2.4, 7.0, 20], [2.9, 7.0, 20]] },
          { id: 'desk', name: '机', kind: 'desk', art: 'f_desk13', x: 1.6, y: 0, w: 2.0, d: 0.8, h: 46, color: 0xffffff, mode: 'on', placeScale: 0.6,
            uv: [[0.25, 0.30], [0.40, 0.34], [0.55, 0.38], [0.45, 0.27], [0.62, 0.31]],
            slots: [[2.0, 0.4, 46], [2.5, 0.4, 46], [3.0, 0.4, 46], [2.3, 0.6, 46], [2.8, 0.6, 46]] },
          { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.3, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
            slots: [[6.55, 0.22, 91], [7.0, 0.22, 91], [7.45, 0.22, 91]] },
          { id: 'bed', name: 'ダブルベッド', soft: true, art: 'f_bed15', x: 5.6, y: 0, w: 2.4, d: 3.2, h: 24, color: 0xffffff, mode: 'on',
            uv: [[0.58, 0.44], [0.70, 0.48], [0.55, 0.30], [0.70, 0.36]],
            slots: [[6.6, 0.6, 30], [7.3, 0.6, 30], [6.5, 1.5, 28], [7.3, 1.6, 28]] },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 3.9, y: 1.6, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
          { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.9, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
          { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
            uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
            slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
        ],
        boxes: [
          { id: 'mybox', name: 'わたしの荷物', kind: 'cardboard', art: 'box_cardboard', x: 3.0, y: 4.0, w: 1.0, d: 1.0, h: 32 },
          { id: 'hisbox', name: '彼の荷物', kind: 'cardboard', art: 'box_cardboard', x: 4.8, y: 5.4, w: 1.0, d: 1.0, h: 32 },
        ],
        decor: [],
        items: [
          // クローゼット（3）：音楽は封印したまま
          { e: '📦', img: 'f_memorybox_closed', to: 'closet', size: 48, unique: 'musicbox', name: '思い出の箱（音楽の物）', box: 'mybox' },
          { e: '✉️', img: 'it14_rejection', to: 'closet', size: 30, unique: 'rejection', name: 'オーディションの不合格通知' },
          { e: '🎸', img: 'it10_gigbag', to: 'closet', size: 48 },
          // スタンド（2）：彼のベース
          { e: '🎸', img: 'it10_guitar', to: 'gstand', spot: 0, size: 56 }, { e: '🎸', img: 'it15_bass', to: 'gstand', spot: 1, size: 56, lover: true, box: 'hisbox' },
          // ハンガー（3）
          { e: '🧥', img: 'it15_cardigan', to: 'hanger', hang: true, size: 46, box: 'mybox' }, { e: '👔', img: 'it15_hisshirt', to: 'hanger', hang: true, size: 50, lover: true, box: 'hisbox' },
          { e: '🧥', img: 'it14_coat', to: 'hanger', hang: true, size: 50 },
          // ベッド（2）：彼の枕
          { e: '👕', img: 'it15_hissweat', to: 'bed', size: 42, lover: true, box: 'hisbox' }, { e: '🧶', img: 'it14_knit', to: 'hanger', hang: true, size: 46 },
          // 机（4）
          { e: '💻', img: 'it13_laptop', to: 'desk', size: 34 }, { e: '🖼️', img: 'it14_pairphoto', to: 'desk', size: 32, lover: true },
          { e: '🧿', img: 'it9_omamori', to: 'desk', size: 26, unique: 'omamori' }, { e: '📷', img: 'it4_camera', to: 'desk', size: 32, unique: 'camera', box: 'mybox' },
          // カラーボックス（3）：就活ガイドブックと彼のマンガ
          { e: '📘', img: 'it15_jobguide', to: 'cbox', book: 'spine', color: 0x8ab4d8 }, { e: '📚', img: 'it15_manga', to: 'cbox', book: 'spine', color: 0xe08aa0, lover: true, box: 'hisbox' },
          { e: '📕', img: 'it13_theorybook', to: 'cbox', book: 'spine', color: 0x5a3a7a },
          // 壁の棚（3）
          { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki', box: 'mybox' }, { e: '🎶', img: 'it7_flute', to: 'wallshelf', size: 40, unique: 'flute' },
          { e: '💿', img: 'it8_cd', to: 'wallshelf', size: 30 },
          // キャットタワー（3）・洗濯かご（2）・ごみ箱（2）
          { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
          { e: '👕', img: 'it13_dirtytee', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 },
          { e: '🧻', img: 'it15_tape', to: 'trash', size: 28 }, { e: '🫧', img: 'it15_bubblewrap', to: 'trash', size: 32 },
          // 思い出の品：新居の合鍵
          { e: '🔑', img: 'it15_key', memory: true, unique: 'key', name: '新居の合鍵',
            text: '「はい、これ」って、\n彼がぶっきらぼうに渡してきた。\n\nミケのキーホルダーは、\nわたしがつけた。\nふたりの部屋の、ふたつめの鍵。' },
        ],
      },
      { name: 'LDK', icon: '🍳 ',
        room: { w: 8, d: 8, floor: 0xc99a62, floorLine: 0xb4844e, wallL: 0xeee6dc, wallR: 0xf2ebe2, trim: 0xffffff,
          bg: { key: 'room_s15b', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'sakura' }], rugs: [] },
        catStart: [3.0, 3.0],
        furniture: [
          { id: 'kitchen', name: 'キッチン', art: 'f_kitchen', flip: true, x: 0, y: 0.4, w: 0.9, d: 2.4, h: 60, color: 0xffffff, mode: 'on', placeScale: 0.55,
            uv: [[0.30, 0.25], [0.62, 0.40], [0.45, 0.32]],
            slots: [[0.4, 0.9, 60], [0.4, 1.8, 60], [0.4, 1.3, 60]] },
          { id: 'fridge', name: '冷蔵庫', art: 'f_fridge', flip: true, x: 0, y: 3.0, w: 0.8, d: 0.9, h: 90, color: 0xffffff, mode: 'inside' },
          { id: 'cupboard', name: '食器棚', art: 'f_cupboard', flip: true, x: 0, y: 4.2, w: 0.6, d: 1.2, h: 100, color: 0xd8b888, mode: 'on', placeScale: 0.5,
            uv: [[0.38, 0.20], [0.60, 0.27], [0.38, 0.36], [0.60, 0.43]],
            slots: [[0.3, 4.5, 80], [0.3, 4.9, 80], [0.3, 4.5, 60], [0.3, 4.9, 60]] },
          { id: 'dining', name: 'ダイニングテーブル', kind: 'table', art: 'f_dining15', x: 1.6, y: 3.4, w: 1.4, d: 1.2, h: 46, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.45, 0.30], [0.62, 0.36]], slots: [[2.0, 3.8, 46], [2.5, 3.8, 46]] },
          { id: 'tvboard', name: 'テレビ台', art: 'f_tvboard15', x: 4.3, y: 0, w: 2.8, d: 0.6, h: 30, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.55, 0.49], [0.70, 0.54], [0.84, 0.59], [0.40, 0.52]],
            slots: [[5.8, 0.3, 30], [6.2, 0.3, 30], [6.6, 0.3, 30], [5.0, 0.4, 10]] },
          { id: 'table', name: 'ローテーブル', kind: 'table', art: 'f_lowtable13', artScale: 0.8, x: 5.2, y: 2.3, w: 1.1, d: 1.1, h: 22, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.40, 0.35], [0.60, 0.40]], slots: [[5.5, 2.6, 22], [5.9, 2.7, 22]] },
          { id: 'sofa', name: 'ソファ', kind: 'sofa', soft: true, catRest: true, art: 'f_sofa14b', artScale: 1.05, x: 4.8, y: 4.15, w: 2.0, d: 0.9, h: 40, color: 0xe8c040, mode: 'on', placeScale: 0.55,
            uv: [[0.42, 0.22], [0.62, 0.32]], slots: [[5.5, 4.35, 40], [6.1, 4.35, 40]] },
          { id: 'catcorner', name: 'ミケのごはんコーナー', art: 'f_catcorner', x: 2.2, y: 6.6, w: 1.0, d: 0.7, h: 4, color: 0xf2c4c4, mode: 'on', placeScale: 0.6,
            uv: [[0.35, 0.45], [0.65, 0.50]], slots: [[2.5, 6.9, 4], [2.9, 6.9, 4]] },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.4, y: 0.3, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
        ],
        boxes: [
          { id: 'kbox', name: 'キッチンの荷物', kind: 'cardboard', art: 'box_cardboard', x: 3.4, y: 5.4, w: 1.0, d: 1.0, h: 32 },
          { id: 'hisbox2', name: '彼の荷物', kind: 'cardboard', art: 'box_cardboard', x: 5.6, y: 6.3, w: 1.0, d: 1.0, h: 32 },
        ],
        decor: [],
        items: [
          // キッチン（3）
          { e: '🔪', img: 'it15_cuttingboard', to: 'kitchen', size: 36, box: 'kbox' }, { e: '🫖', img: 'it13_kettle', to: 'kitchen', size: 32 }, { e: '🍜', img: 'it15_soba', to: 'kitchen', size: 32 },
          // 食器棚（4）：おそろいのお茶わん・マグ（恋人の物）
          { e: '🍚', img: 'it15_pairbowl', to: 'cupboard', size: 32, lover: true, box: 'kbox' }, { e: '☕', img: 'it14_pairmug', to: 'cupboard', size: 30, lover: true, box: 'kbox' },
          { e: '🍽️', img: 'it13_plates', to: 'cupboard', size: 32, box: 'kbox' }, { e: '🍵', img: 'it5_yunomi', to: 'cupboard', size: 26, name: 'おばあちゃんの湯のみ' },
          // 冷蔵庫（2）
          { e: '🥛', img: 'it13_milk', to: 'fridge', size: 30 }, { e: '🍮', img: 'it13_pudding', to: 'fridge', size: 30 },
          // ダイニングテーブル（2）
          { e: '🪴', img: 'it13_plant', to: 'dining', size: 32 }, { e: '☕', img: 'it13_mugs', to: 'dining', size: 30 },
          // テレビ台（4）：彼のゲーム機
          { e: '🎮', img: 'it15_game', to: 'tvboard', size: 36, lover: true, box: 'hisbox2' }, { e: '🔊', img: 'it13_speaker', to: 'tvboard', size: 34 },
          { e: '💿', img: 'it13_vinyl', to: 'tvboard', size: 32, box: 'hisbox2' }, { e: '🖼️', img: 'it15_photo', to: 'tvboard', size: 30 },
          // ローテーブル（2）：彼のピック（恋人の物）
          { e: '📟', img: 'it13_remote', to: 'table', size: 26 }, { e: '🎸', img: 'it14_hispick', to: 'table', size: 24, lover: true },
          // ソファ（2）：布の物だけ
          { e: '🧶', img: 'it15_cushion', to: 'sofa', size: 38, name: 'ブランケット' }, { e: '🛋️', img: 'it13_cushion', to: 'sofa', size: 36 },
          // ミケのごはんコーナー（2）・ごみ箱（2）
          { e: '🐟', img: 'it13_catfood', to: 'catcorner', size: 32 }, { e: '🥣', img: 'it13_catbowl', to: 'catcorner', size: 28 },
          { e: '🍕', img: 'it15_pizzabox', to: 'trash', size: 34 }, { e: '🧾', img: 'it13_receipt', to: 'trash', size: 24 },
        ],
      },
    ],
  },
  {
    id: 16,
    chapter: 'ステージ 16',
    title: '22歳の秋　ふたりの部屋',
    intro: '春から、会社員になった。\n\n帰りはいつも、夜の十時すぎ。\nテーブルの上に、黄色いメモ。\n「先に寝ます」\n\nミケだけが、玄関で待っていた。',
    ending: 'ひさしぶりに、思い出の箱をあけた。\n取りだしたのは、歌詞ノート一冊だけ。\n\n一日一行でいい。\nまた、書いてみようと思った。',
    era: 'adult', vo: 's16', amb: 'amb_autumn', cat: 'mike_adult',
    introImg: 'sc_s16_intro', endingImg: 'sc_s16_ending',
    // ステージ15と同じ部屋の秋。会社員になって半年。歌詞ノートだけ机へ。彼とすれ違いの予兆。彼の物は lover（ステージ17でごみ箱へ）
    rooms: [
      { name: '寝室', icon: '🛏 ',
        room: { w: 8, d: 8, floor: 0xc99a62, floorLine: 0xb4844e, wallL: 0xeee6dc, wallR: 0xf2ebe2, trim: 0xffffff,
          bg: { key: 'room_s16a', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'autumn' }], rugs: [] },
        catStart: [6.6, 4.2],
        furniture: [
          { id: 'cbox', name: 'カラーボックス', art: 'f_colorbox', flip: true, x: 0, y: 0.4, w: 0.6, d: 1.4, h: 90, color: 0xffffff, mode: 'books', open: true, placeScale: 0.5,
            uv: [[0.344, 0.40], [0.344, 0.63], [0.42, 0.66], [0.344, 0.86]],
            uvSpine: [[0.237, 0.373], [0.313, 0.396], [0.39, 0.42], [0.466, 0.444]],
            slots: [[0.4, 0.7, 60], [0.4, 1.1, 60], [0.4, 0.7, 30], [0.4, 1.1, 30]] },
          { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 2.6, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
            hang: [[0.340, 0.176], [0.440, 0.196], [0.540, 0.217], [0.640, 0.237]],
            uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
            slots: [[0.4, 3.0, 34], [0.4, 3.3, 34], [0.4, 3.6, 34]] },
          // クローゼット：思い出の箱（音楽の物）と不合格通知をしまいこむ
          { id: 'closet', name: 'クローゼット', art: 'f_closet15', flip: true, x: 0, y: 5.3, w: 0.8, d: 1.8, h: 120, color: 0xffffff, mode: 'inside' },
          { id: 'gstand', name: 'ギターとベースのスタンド', art: 'f_gstand15', artScale: 1.1, x: 2.2, y: 6.8, w: 1.1, d: 0.6, h: 40, color: 0x222222, mode: 'on', placeScale: 1.05,
            uv: [[0.30, 0.75], [0.70, 0.75]], slots: [[2.4, 7.0, 20], [2.9, 7.0, 20]] },
          { id: 'desk', name: '机', kind: 'desk', art: 'f_desk13', x: 1.6, y: 0, w: 2.0, d: 0.8, h: 46, color: 0xffffff, mode: 'on', placeScale: 0.6,
            uv: [[0.25, 0.30], [0.40, 0.34], [0.55, 0.38], [0.45, 0.27], [0.62, 0.31]],
            slots: [[2.0, 0.4, 46], [2.5, 0.4, 46], [3.0, 0.4, 46], [2.3, 0.6, 46], [2.8, 0.6, 46]] },
          { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.3, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
            slots: [[6.55, 0.22, 91], [7.0, 0.22, 91], [7.45, 0.22, 91]] },
          { id: 'bed', name: 'ダブルベッド', soft: true, art: 'f_bed15', x: 5.6, y: 0, w: 2.4, d: 3.2, h: 24, color: 0xffffff, mode: 'on',
            uv: [[0.58, 0.44], [0.70, 0.48], [0.55, 0.30], [0.70, 0.36]],
            slots: [[6.6, 0.6, 30], [7.3, 0.6, 30], [6.5, 1.5, 28], [7.3, 1.6, 28]] },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 3.9, y: 1.6, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
          { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.9, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
          { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
            uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
            slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
        ],
        boxes: [],
        decor: [],
        items: [
          // クローゼット（4）：思い出の箱はしまったまま。通勤の物も
          { e: '📦', img: 'f_memorybox_closed', to: 'closet', size: 48, unique: 'musicbox', name: '思い出の箱（音楽の物）' },
          { e: '✉️', img: 'it14_rejection', to: 'closet', size: 30, unique: 'rejection', name: 'オーディションの不合格通知' },
          { e: '👠', img: 'it16_pumps', to: 'closet', size: 32 }, { e: '👜', img: 'it16_bizbag', to: 'closet', size: 40 },
          // スタンド（2）
          { e: '🎸', img: 'it10_guitar', to: 'gstand', spot: 0, size: 56 }, { e: '🎸', img: 'it15_bass', to: 'gstand', spot: 1, size: 56, lover: true },
          // ハンガー（4）：スーツ
          { e: '🧥', img: 'it16_suit', to: 'hanger', hang: true, size: 50 }, { e: '🧶', img: 'it14_knit', to: 'hanger', hang: true, size: 46 },
          { e: '👔', img: 'it15_hisshirt', to: 'hanger', hang: true, size: 50, lover: true }, { e: '🧥', img: 'it15_cardigan', to: 'hanger', hang: true, size: 46 },
          // ベッド（1）
          { e: '👕', img: 'it15_hissweat', to: 'bed', size: 42, lover: true },
          // 机（5）：歌詞ノートがもどってきた
          { e: '📓', img: 'it11_lyricnote', to: 'desk', size: 30, unique: 'lyrics' }, { e: '📒', img: 'it16_planner', to: 'desk', size: 28 },
          { e: '💻', img: 'it13_laptop', to: 'desk', size: 34 }, { e: '🖼️', img: 'it14_pairphoto', to: 'desk', size: 32, lover: true },
          { e: '🧿', img: 'it9_omamori', to: 'desk', size: 26, unique: 'omamori' }, { e: '📷', img: 'it4_camera', to: 'desk', size: 32, unique: 'camera' },
          // カラーボックス（3）
          { e: '📗', img: 'it16_bizbook', to: 'cbox', book: 'spine', color: 0x8a8f96 }, { e: '📚', img: 'it15_manga', to: 'cbox', book: 'spine', color: 0xe08aa0, lover: true },
          { e: '📕', img: 'it13_theorybook', to: 'cbox', book: 'spine', color: 0x5a3a7a },
          // 壁の棚（3）
          { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki' }, { e: '🎶', img: 'it7_flute', to: 'wallshelf', size: 40, unique: 'flute' },
          { e: '💿', img: 'it8_cd', to: 'wallshelf', size: 30 },
          // キャットタワー（3）・洗濯かご（2）・ごみ箱（2）：就活ガイドブックはもう要らない
          { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
          { e: '👕', img: 'it13_dirtytee', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 },
          { e: '📘', img: 'it15_jobguide', to: 'trash', size: 34 }, { e: '🧴', img: 'it16_energycan', to: 'trash', size: 28 },
          // 思い出の品：社員証
          { e: '🪪', img: 'it16_idcard', memory: true, unique: 'idcard', name: '社員証',
            text: '写真うつりは、正直ひどい。\n\nでも、毎朝これを首にかけて、\n満員電車に乗っている。\n夢とはちがうけど、\nこれも、わたしの毎日。' },
        ],
      },
      { name: 'LDK', icon: '🍳 ',
        room: { w: 8, d: 8, floor: 0xc99a62, floorLine: 0xb4844e, wallL: 0xeee6dc, wallR: 0xf2ebe2, trim: 0xffffff,
          bg: { key: 'room_s16b', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'autumn' }], rugs: [] },
        catStart: [3.0, 3.0],
        furniture: [
          { id: 'kitchen', name: 'キッチン', art: 'f_kitchen', flip: true, x: 0, y: 0.4, w: 0.9, d: 2.4, h: 60, color: 0xffffff, mode: 'on', placeScale: 0.55,
            uv: [[0.30, 0.25], [0.62, 0.40], [0.45, 0.32]],
            slots: [[0.4, 0.9, 60], [0.4, 1.8, 60], [0.4, 1.3, 60]] },
          { id: 'fridge', name: '冷蔵庫', art: 'f_fridge', flip: true, x: 0, y: 3.0, w: 0.8, d: 0.9, h: 90, color: 0xffffff, mode: 'inside' },
          { id: 'cupboard', name: '食器棚', art: 'f_cupboard', flip: true, x: 0, y: 4.2, w: 0.6, d: 1.2, h: 100, color: 0xd8b888, mode: 'on', placeScale: 0.5,
            uv: [[0.38, 0.20], [0.60, 0.27], [0.38, 0.36], [0.60, 0.43]],
            slots: [[0.3, 4.5, 80], [0.3, 4.9, 80], [0.3, 4.5, 60], [0.3, 4.9, 60]] },
          { id: 'dining', name: 'ダイニングテーブル', kind: 'table', art: 'f_dining15', x: 1.6, y: 3.4, w: 1.4, d: 1.2, h: 46, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.45, 0.30], [0.62, 0.36]], slots: [[2.0, 3.8, 46], [2.5, 3.8, 46]] },
          { id: 'tvboard', name: 'テレビ台', art: 'f_tvboard15', x: 4.3, y: 0, w: 2.8, d: 0.6, h: 30, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.55, 0.49], [0.70, 0.54], [0.84, 0.59], [0.40, 0.52]],
            slots: [[5.8, 0.3, 30], [6.2, 0.3, 30], [6.6, 0.3, 30], [5.0, 0.4, 10]] },
          { id: 'table', name: 'ローテーブル', kind: 'table', art: 'f_lowtable13', artScale: 0.8, x: 5.2, y: 2.3, w: 1.1, d: 1.1, h: 22, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.40, 0.35], [0.60, 0.40]], slots: [[5.5, 2.6, 22], [5.9, 2.7, 22]] },
          { id: 'sofa', name: 'ソファ', kind: 'sofa', soft: true, catRest: true, art: 'f_sofa14b', artScale: 1.05, x: 4.8, y: 4.15, w: 2.0, d: 0.9, h: 40, color: 0xe8c040, mode: 'on', placeScale: 0.55,
            uv: [[0.42, 0.22], [0.62, 0.32]], slots: [[5.5, 4.35, 40], [6.1, 4.35, 40]] },
          { id: 'catcorner', name: 'ミケのごはんコーナー', art: 'f_catcorner', x: 2.2, y: 6.6, w: 1.0, d: 0.7, h: 4, color: 0xf2c4c4, mode: 'on', placeScale: 0.6,
            uv: [[0.35, 0.45], [0.65, 0.50]], slots: [[2.5, 6.9, 4], [2.9, 6.9, 4]] },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.4, y: 0.3, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
        ],
        boxes: [],
        decor: [],
        items: [
          // キッチン（3）：ひとり分のお弁当箱
          { e: '🍱', img: 'it16_bento', to: 'kitchen', size: 32 }, { e: '🫖', img: 'it13_kettle', to: 'kitchen', size: 32 }, { e: '🔪', img: 'it15_cuttingboard', to: 'kitchen', size: 36 },
          // 食器棚（4）
          { e: '🍚', img: 'it15_pairbowl', to: 'cupboard', size: 32, lover: true }, { e: '☕', img: 'it14_pairmug', to: 'cupboard', size: 30, lover: true },
          { e: '🍽️', img: 'it13_plates', to: 'cupboard', size: 32 }, { e: '🍵', img: 'it5_yunomi', to: 'cupboard', size: 26, name: 'おばあちゃんの湯のみ' },
          // 冷蔵庫（2）
          { e: '🥛', img: 'it13_milk', to: 'fridge', size: 30 }, { e: '🍮', img: 'it13_pudding', to: 'fridge', size: 30 },
          // ダイニングテーブル（2）：「先に寝ます」のメモ
          { e: '🟨', img: 'it16_memo', to: 'dining', size: 24, line: '……今日も、すれちがい。' }, { e: '🪴', img: 'it13_plant', to: 'dining', size: 32 },
          // テレビ台（4）：彼のツアーのチラシ
          { e: '🎮', img: 'it15_game', to: 'tvboard', size: 36, lover: true }, { e: '📄', img: 'it16_tourflyer', to: 'tvboard', size: 30, lover: true },
          { e: '🔊', img: 'it13_speaker', to: 'tvboard', size: 34 }, { e: '🖼️', img: 'it15_photo', to: 'tvboard', size: 30 },
          // ローテーブル（2）
          { e: '📟', img: 'it13_remote', to: 'table', size: 26 }, { e: '🎸', img: 'it14_hispick', to: 'table', size: 24, lover: true },
          // ソファ（2）：布の物だけ
          { e: '🧶', img: 'it15_cushion', to: 'sofa', size: 38, name: 'ブランケット' }, { e: '🛋️', img: 'it13_cushion', to: 'sofa', size: 36 },
          // ミケのごはんコーナー（2）・ごみ箱（3）
          { e: '🐟', img: 'it13_catfood', to: 'catcorner', size: 32 }, { e: '🥣', img: 'it13_catbowl', to: 'catcorner', size: 28 },
          { e: '🍱', img: 'it16_conveni', to: 'trash', size: 34 }, { e: '🥫', img: 'it14_beercan', to: 'trash', size: 28 }, { e: '🧾', img: 'it13_receipt', to: 'trash', size: 24 },
        ],
      },
    ],
  },
  {
    id: 17,
    chapter: 'ステージ 17',
    title: '23歳の冬　ひとりの部屋',
    intro: '彼が、出ていった。\n\nケンカをしたわけじゃない。\nただ、すこしずつ\nすれちがっていった。\n\nスタンドの片がわが、\nぽっかりあいている。',
    ending: '思い出の箱を、あけた。\n\n弦を張りかえて、\nひさしぶりにギターを鳴らした。\nへたくそで、少しだけ泣けた。\n\nでも、また歌いたいと思えた。',
    // ふたりの写真を、ごみ箱かクローゼットか。選んだほうでエンディングの一言が変わる
    endingIf: { flag: 'pairphoto', to: 'closet', yes: '写真は、箱の中にしまった。\nいつか、笑って見られる日まで。', no: '写真は、捨てた。\nありがとう、と小さく言って。' },
    era: 'adult', vo: 's17', amb: 'amb_winter', cat: 'mike_adult',
    introImg: 'sc_s17_intro', endingImg: 'sc_s17_ending',
    // ステージ15と同じ部屋の冬。彼が出ていったあと。恋人の物はぜんぶごみ箱へ（写真だけはクローゼットでも正解）
    rooms: [
      { name: '寝室', icon: '🛏 ',
        room: { w: 8, d: 8, floor: 0xc99a62, floorLine: 0xb4844e, wallL: 0xeee6dc, wallR: 0xf2ebe2, trim: 0xffffff,
          bg: { key: 'room_s17a', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'winter' }], rugs: [] },
        catStart: [6.6, 4.2],
        furniture: [
          { id: 'cbox', name: 'カラーボックス', art: 'f_colorbox', flip: true, x: 0, y: 0.4, w: 0.6, d: 1.4, h: 90, color: 0xffffff, mode: 'books', open: true, placeScale: 0.5,
            uv: [[0.344, 0.40], [0.344, 0.63], [0.42, 0.66], [0.344, 0.86]],
            uvSpine: [[0.237, 0.373], [0.313, 0.396], [0.39, 0.42], [0.466, 0.444]],
            slots: [[0.4, 0.7, 60], [0.4, 1.1, 60], [0.4, 0.7, 30], [0.4, 1.1, 30]] },
          { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 2.6, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
            hang: [[0.340, 0.176], [0.440, 0.196], [0.540, 0.217], [0.640, 0.237]],
            uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
            slots: [[0.4, 3.0, 34], [0.4, 3.3, 34], [0.4, 3.6, 34]] },
          // クローゼット：思い出の箱（音楽の物）と不合格通知をしまいこむ
          { id: 'closet', name: 'クローゼット', art: 'f_closet15', flip: true, x: 0, y: 5.3, w: 0.8, d: 1.8, h: 120, color: 0xffffff, mode: 'inside' },
          { id: 'gstand', name: 'ギターとベースのスタンド', art: 'f_gstand15', artScale: 1.1, x: 2.2, y: 6.8, w: 1.1, d: 0.6, h: 40, color: 0x222222, mode: 'on', placeScale: 1.05,
            uv: [[0.30, 0.75], [0.70, 0.75]], slots: [[2.4, 7.0, 20], [2.9, 7.0, 20]] },
          { id: 'desk', name: '机', kind: 'desk', art: 'f_desk13', x: 1.6, y: 0, w: 2.0, d: 0.8, h: 46, color: 0xffffff, mode: 'on', placeScale: 0.6,
            uv: [[0.25, 0.30], [0.40, 0.34], [0.55, 0.38], [0.45, 0.27], [0.62, 0.31]],
            slots: [[2.0, 0.4, 46], [2.5, 0.4, 46], [3.0, 0.4, 46], [2.3, 0.6, 46], [2.8, 0.6, 46]] },
          { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.3, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
            slots: [[6.55, 0.22, 91], [7.0, 0.22, 91], [7.45, 0.22, 91]] },
          { id: 'bed', name: 'ダブルベッド', soft: true, art: 'f_bed15', x: 5.6, y: 0, w: 2.4, d: 3.2, h: 24, color: 0xffffff, mode: 'on',
            uv: [[0.58, 0.44], [0.70, 0.48], [0.55, 0.30], [0.70, 0.36]],
            slots: [[6.6, 0.6, 30], [7.3, 0.6, 30], [6.5, 1.5, 28], [7.3, 1.6, 28]] },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 3.9, y: 1.6, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
          { id: 'basket', name: '洗濯かご', art: 'f_basket', x: 7.0, y: 3.9, w: 0.8, d: 0.8, h: 26, color: 0xd8c3a0, mode: 'pile', placeScale: 0.5 },
          { id: 'tower', name: 'キャットタワー', kind: 'cattower', catRest: true, art: 'f_cattower', artScale: 1.45, x: 6.9, y: 6.7, w: 1.0, d: 1.0, h: 110, color: 0xe8d8b8, mode: 'on', placeScale: 0.55,
            uv: [[0.633, 0.125], [0.339, 0.389], [0.296, 0.822]],
            slots: [[7.4, 7.2, 100], [7.2, 7.0, 60], [7.4, 7.3, 10]] },
        ],
        boxes: [],
        decor: [],
        items: [
          // クローゼット（4）
          { e: '📦', img: 'f_memorybox_closed', to: 'closet', size: 48, unique: 'musicbox', name: '思い出の箱（音楽の物）' },
          { e: '✉️', img: 'it14_rejection', to: 'closet', size: 30, unique: 'rejection', name: 'オーディションの不合格通知' },
          { e: '👠', img: 'it16_pumps', to: 'closet', size: 32 }, { e: '👜', img: 'it16_bizbag', to: 'closet', size: 40 },
          // スタンド（1）：ベースの側はあいたまま
          { e: '🎸', img: 'it10_guitar', to: 'gstand', spot: 0, size: 56 },
          // ハンガー（4）
          { e: '🧥', img: 'it16_suit', to: 'hanger', hang: true, size: 50 }, { e: '🧶', img: 'it14_knit', to: 'hanger', hang: true, size: 46 },
          { e: '🧣', img: 'it17_scarf', to: 'hanger', hang: true, size: 46 }, { e: '🧥', img: 'it14_coat', to: 'hanger', hang: true, size: 50 },
          // 机（6）：置き手紙・新しい弦。ふたりの写真は、ごみ箱かクローゼットか選べる
          { e: '📓', img: 'it11_lyricnote', to: 'desk', size: 30, unique: 'lyrics' }, { e: '🎼', img: 'it17_strings', to: 'desk', size: 28 },
          { e: '📄', img: 'it17_note', to: 'desk', size: 28, name: '彼の置き手紙' }, { e: '📒', img: 'it16_planner', to: 'desk', size: 28 },
          { e: '🧿', img: 'it9_omamori', to: 'desk', size: 26, unique: 'omamori' }, { e: '📷', img: 'it4_camera', to: 'desk', size: 32, unique: 'camera' },
          { e: '🖼️', img: 'it14_pairphoto', to: 'trash', alt: ['closet'], flag: 'pairphoto', size: 32, lover: true, line: '……どうしよう。' },
          // カラーボックス（2）
          { e: '📗', img: 'it16_bizbook', to: 'cbox', book: 'spine', color: 0x8a8f96 }, { e: '📕', img: 'it13_theorybook', to: 'cbox', book: 'spine', color: 0x5a3a7a },
          // 壁の棚（3）
          { e: '💌', img: 'it6_yosegaki', to: 'wallshelf', size: 32, unique: 'yosegaki' }, { e: '🎶', img: 'it7_flute', to: 'wallshelf', size: 40, unique: 'flute' },
          { e: '💿', img: 'it8_cd', to: 'wallshelf', size: 30 },
          // キャットタワー（3）・洗濯かご（2）
          { e: '🧣', img: 'it_towel', to: 'tower', size: 38, unique: 'towel' }, { e: '🐭', img: 'it4_mousetoy', to: 'tower', size: 30 }, { e: '🔔', img: 'it4_collar', to: 'tower', size: 30 },
          { e: '👕', img: 'it13_dirtytee', to: 'basket', size: 40 }, { e: '🧦', img: 'it4_dirtysocks', to: 'basket', size: 30 },
          // ごみ箱（5）：彼の物
          { e: '👔', img: 'it15_hisshirt', to: 'trash', size: 40, lover: true }, { e: '👕', img: 'it15_hissweat', to: 'trash', size: 40, lover: true },
          { e: '📚', img: 'it15_manga', to: 'trash', size: 34, lover: true }, { e: '🤧', img: 'it14_tissue', to: 'trash', size: 26 },
          // 思い出の品：返してくれた合鍵
          { e: '🔑', img: 'it15_key', memory: true, unique: 'key', name: '返してくれた合鍵',
            text: '置き手紙の上に、合鍵がひとつ。\n\nミケのキーホルダーは、\nつけたままだった。\n\n「ありがとう。がんばれ」\nそれだけ、書いてあった。' },
        ],
      },
      { name: 'LDK', icon: '🍳 ',
        room: { w: 8, d: 8, floor: 0xc99a62, floorLine: 0xb4844e, wallL: 0xeee6dc, wallR: 0xf2ebe2, trim: 0xffffff,
          bg: { key: 'room_s17b', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'winter' }], rugs: [] },
        catStart: [3.0, 3.0],
        furniture: [
          { id: 'kitchen', name: 'キッチン', art: 'f_kitchen', flip: true, x: 0, y: 0.4, w: 0.9, d: 2.4, h: 60, color: 0xffffff, mode: 'on', placeScale: 0.55,
            uv: [[0.30, 0.25], [0.62, 0.40], [0.45, 0.32]],
            slots: [[0.4, 0.9, 60], [0.4, 1.8, 60], [0.4, 1.3, 60]] },
          { id: 'fridge', name: '冷蔵庫', art: 'f_fridge', flip: true, x: 0, y: 3.0, w: 0.8, d: 0.9, h: 90, color: 0xffffff, mode: 'inside' },
          { id: 'cupboard', name: '食器棚', art: 'f_cupboard', flip: true, x: 0, y: 4.2, w: 0.6, d: 1.2, h: 100, color: 0xd8b888, mode: 'on', placeScale: 0.5,
            uv: [[0.38, 0.20], [0.60, 0.27], [0.38, 0.36], [0.60, 0.43]],
            slots: [[0.3, 4.5, 80], [0.3, 4.9, 80], [0.3, 4.5, 60], [0.3, 4.9, 60]] },
          { id: 'dining', name: 'ダイニングテーブル', kind: 'table', art: 'f_dining15', x: 1.6, y: 3.4, w: 1.4, d: 1.2, h: 46, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.45, 0.30], [0.62, 0.36]], slots: [[2.0, 3.8, 46], [2.5, 3.8, 46]] },
          { id: 'tvboard', name: 'テレビ台', art: 'f_tvboard15', x: 4.3, y: 0, w: 2.8, d: 0.6, h: 30, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.55, 0.49], [0.70, 0.54], [0.84, 0.59], [0.40, 0.52]],
            slots: [[5.8, 0.3, 30], [6.2, 0.3, 30], [6.6, 0.3, 30], [5.0, 0.4, 10]] },
          { id: 'table', name: 'ローテーブル', kind: 'table', art: 'f_lowtable13', artScale: 0.8, x: 5.2, y: 2.3, w: 1.1, d: 1.1, h: 22, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.40, 0.35], [0.60, 0.40]], slots: [[5.5, 2.6, 22], [5.9, 2.7, 22]] },
          { id: 'sofa', name: 'ソファ', kind: 'sofa', soft: true, catRest: true, art: 'f_sofa14b', artScale: 1.05, x: 4.8, y: 4.15, w: 2.0, d: 0.9, h: 40, color: 0xe8c040, mode: 'on', placeScale: 0.55,
            uv: [[0.42, 0.22], [0.62, 0.32]], slots: [[5.5, 4.35, 40], [6.1, 4.35, 40]] },
          { id: 'catcorner', name: 'ミケのごはんコーナー', art: 'f_catcorner', x: 2.2, y: 6.6, w: 1.0, d: 0.7, h: 4, color: 0xf2c4c4, mode: 'on', placeScale: 0.6,
            uv: [[0.35, 0.45], [0.65, 0.50]], slots: [[2.5, 6.9, 4], [2.9, 6.9, 4]] },
          { id: 'trash', name: 'ごみ箱', art: 'f_trash', x: 1.4, y: 0.3, w: 0.5, d: 0.5, h: 22, color: 0xe7d9c4, mode: 'pile', placeScale: 0.45 },
        ],
        boxes: [],
        decor: [],
        items: [
          // キッチン（3）
          { e: '🍱', img: 'it16_bento', to: 'kitchen', size: 32 }, { e: '🫖', img: 'it13_kettle', to: 'kitchen', size: 32 }, { e: '🔪', img: 'it15_cuttingboard', to: 'kitchen', size: 36 },
          // 食器棚（2）
          { e: '🍽️', img: 'it13_plates', to: 'cupboard', size: 32 }, { e: '🍵', img: 'it5_yunomi', to: 'cupboard', size: 26, name: 'おばあちゃんの湯のみ' },
          // 冷蔵庫（2）
          { e: '🥛', img: 'it13_milk', to: 'fridge', size: 30 }, { e: '🍮', img: 'it13_pudding', to: 'fridge', size: 30 },
          // ダイニングテーブル（1）
          { e: '🪴', img: 'it13_plant', to: 'dining', size: 32 },
          // テレビ台（2）
          { e: '🔊', img: 'it13_speaker', to: 'tvboard', size: 34 }, { e: '🖼️', img: 'it15_photo', to: 'tvboard', size: 30 },
          // ローテーブル（1）・ソファ（2）
          { e: '📟', img: 'it13_remote', to: 'table', size: 26 },
          { e: '🧶', img: 'it15_cushion', to: 'sofa', size: 38, name: 'ブランケット' }, { e: '🛋️', img: 'it13_cushion', to: 'sofa', size: 36 },
          // ミケのごはんコーナー（2）
          { e: '🐟', img: 'it13_catfood', to: 'catcorner', size: 32 }, { e: '🥣', img: 'it13_catbowl', to: 'catcorner', size: 28 },
          // ごみ箱（8）：おそろいの物・彼の物ぜんぶ
          { e: '🍚', img: 'it15_pairbowl', to: 'trash', size: 32, lover: true }, { e: '☕', img: 'it14_pairmug', to: 'trash', size: 30, lover: true },
          { e: '🎮', img: 'it15_game', to: 'trash', size: 36, lover: true }, { e: '📄', img: 'it16_tourflyer', to: 'trash', size: 30, lover: true },
          { e: '🎸', img: 'it14_hispick', to: 'trash', size: 24, lover: true },
          { e: '🍨', img: 'it17_icecup', to: 'trash', size: 28 }, { e: '🥫', img: 'it14_beercan', to: 'trash', size: 28 }, { e: '🍱', img: 'it16_conveni', to: 'trash', size: 34 },
        ],
      },
    ],
  },
  {
    id: 18,
    chapter: 'ステージ 18',
    title: '24歳の春　ひだまりの部屋へ',
    intro: 'アルバムが、できた。\n\n自分で録って、自分で焼いた、\nたった百枚のCD。\n\nもう一度、歌っていこうと決めた。\n春の朝、荷造りをはじめる。',
    ending: '最後の箱に、テープを貼った。\n\n「いこうか、ミケ」\nキャリーの中で、ミケが小さく鳴いた。\n\n新しい部屋には、\n大きな窓と、ひだまりがある。',
    // ラスト：荷造り（いつもと逆に、物を段ボールへ詰める）。思い出の品を詰めると、そのころの一言がよみがえる
    pack: true,
    era: 'adult', vo: 's18', amb: 'amb_spring', cat: 'mike_adult',
    introImg: 'sc_s18_intro', endingImg: 'sc_s18_ending',
    // ステージ15〜17と同じ部屋の春。段ボールに荷造りして、ひだまりの入る新しい部屋へ
    rooms: [
      { name: '寝室', icon: '🛏 ',
        room: { w: 8, d: 8, floor: 0xc99a62, floorLine: 0xb4844e, wallL: 0xeee6dc, wallR: 0xf2ebe2, trim: 0xffffff,
          bg: { key: 'room_s18a', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'sakura' }], rugs: [] },
        catStart: [6.6, 4.2],
        furniture: [
          { id: 'cbox', name: 'カラーボックス', art: 'f_colorbox', flip: true, x: 0, y: 0.4, w: 0.6, d: 1.4, h: 90, color: 0xffffff, mode: 'books', open: true, placeScale: 0.5,
            uv: [[0.344, 0.40], [0.344, 0.63], [0.42, 0.66], [0.344, 0.86]],
            uvSpine: [[0.237, 0.373], [0.313, 0.396], [0.39, 0.42], [0.466, 0.444]],
            slots: [[0.4, 0.7, 60], [0.4, 1.1, 60], [0.4, 0.7, 30], [0.4, 1.1, 30]] },
          { id: 'hanger', name: 'ハンガーラック', kind: 'hanger', art: 'f_hanger', flip: true, x: 0.05, y: 2.6, w: 0.85, d: 2.15, h: 110, color: 0xd2b48c, mode: 'on', placeScale: 0.62,
            hang: [[0.340, 0.176], [0.440, 0.196], [0.540, 0.217], [0.640, 0.237]],
            uv: [[0.30, 0.62], [0.53, 0.67], [0.42, 0.64]],
            slots: [[0.4, 3.0, 34], [0.4, 3.3, 34], [0.4, 3.6, 34]] },
          // クローゼット：思い出の箱（音楽の物）と不合格通知をしまいこむ
          { id: 'closet', name: 'クローゼット', art: 'f_closet15', flip: true, x: 0, y: 5.3, w: 0.8, d: 1.8, h: 120, color: 0xffffff, mode: 'inside' },
          { id: 'desk', name: '机', kind: 'desk', art: 'f_desk13', x: 1.6, y: 0, w: 2.0, d: 0.8, h: 46, color: 0xffffff, mode: 'on', placeScale: 0.6,
            uv: [[0.25, 0.30], [0.40, 0.34], [0.55, 0.38], [0.45, 0.27], [0.62, 0.31]],
            slots: [[2.0, 0.4, 46], [2.5, 0.4, 46], [3.0, 0.4, 46], [2.3, 0.6, 46], [2.8, 0.6, 46]] },
          { id: 'wallshelf', name: '壁の棚', kind: 'wallshelf', wall: true, art: 'f_wallshelf', x: 6.3, y: 0, w: 1.4, d: 0.4, h: 92, z0: 86, color: 0xc9a27e, mode: 'on',
            slots: [[6.55, 0.22, 91], [7.0, 0.22, 91], [7.45, 0.22, 91]] },
          { id: 'bed', name: 'ダブルベッド', soft: true, catRest: true, art: 'f_bed15', x: 5.6, y: 0, w: 2.4, d: 3.2, h: 24, color: 0xffffff, mode: 'on',
            uv: [[0.58, 0.44], [0.70, 0.48], [0.55, 0.30], [0.70, 0.36]],
            slots: [[6.6, 0.6, 30], [7.3, 0.6, 30], [6.5, 1.5, 28], [7.3, 1.6, 28]] },
          // 荷造りの段ボール（札つき）
          { id: 'p_book', name: '本の箱', tag: '本', art: 'f_packbox', w: 0.9, d: 0.9, h: 30, color: 0xc8a070, mode: 'pile', placeScale: 0.45, x: 1.7, y: 2.6 },
          { id: 'p_cloth', name: '服の箱', tag: '服', art: 'f_packbox', w: 0.9, d: 0.9, h: 30, color: 0xc8a070, mode: 'pile', placeScale: 0.45, x: 1.9, y: 4.5 },
          { id: 'p_music', name: '音楽の箱', tag: '音楽', art: 'f_packbox', w: 0.9, d: 0.9, h: 30, color: 0xc8a070, mode: 'pile', placeScale: 0.45, x: 3.6, y: 4.9 },
          { id: 'p_keep', name: '思い出の箱', tag: '思い出', art: 'f_memorybox', artScale: 1.0, x: 4.4, y: 2.8, w: 1.1, d: 1.0, h: 34, color: 0xf3e3c8, mode: 'pile', placeScale: 0.45,
            fillArt: { half: 'f_memorybox_half', full: 'f_memorybox_half', closed: 'f_memorybox_closed' } },
          { id: 'p_trash', name: 'ごみ袋', tag: 'ごみ', art: 'f_trashbag', x: 5.8, y: 5.8, w: 0.7, d: 0.7, h: 30, color: 0xeeeeee, mode: 'pile', placeScale: 0.45 },
        ],
        boxes: [],
        decor: [],
        items: [
          // 本の箱（5）
          { e: '📗', img: 'it16_bizbook', to: 'p_book', size: 32 }, { e: '📕', img: 'it13_theorybook', to: 'p_book', size: 32 }, { e: '📒', img: 'it10_musicmag', to: 'p_book', size: 32 },
          { e: '📗', img: 'it11_songbook', to: 'p_book', size: 32 }, { e: '📒', img: 'it16_planner', to: 'p_book', size: 28 },
          // 服の箱（6）
          { e: '🧥', img: 'it16_suit', to: 'p_cloth', size: 42 }, { e: '🧶', img: 'it14_knit', to: 'p_cloth', size: 40 }, { e: '🧥', img: 'it14_coat', to: 'p_cloth', size: 44 },
          { e: '🧣', img: 'it17_scarf', to: 'p_cloth', size: 40 }, { e: '🧥', img: 'it15_cardigan', to: 'p_cloth', size: 40 }, { e: '👕', img: 'it13_dirtytee', to: 'p_cloth', size: 38 },
          // 音楽の箱（6）
          { e: '🎸', img: 'it10_gigbag', to: 'p_music', size: 50, line: '16歳の夏から、ずっといっしょ' }, { e: '📓', img: 'it11_lyricnote', to: 'p_music', size: 30, unique: 'lyrics', line: '白紙の進路と、半分うまったノート' },
          { e: '🎙️', img: 'it13_mic', to: 'p_music', size: 30 }, { e: '💿', img: 'it14_demo', to: 'p_music', size: 30 }, { e: '🎼', img: 'it17_strings', to: 'p_music', size: 28 }, { e: '💿', img: 'it8_cd', to: 'p_music', size: 30 },
          // 思い出の箱（7）：これまでの思い出の品。詰めるたびに、そのころの一言
          { e: '🧣', img: 'it_towel', to: 'p_keep', size: 38, unique: 'towel', line: '子猫のミケを、くるんだタオル' },
          { e: '📷', img: 'it4_camera', to: 'p_keep', size: 32, unique: 'camera', line: '最初の一枚は、まどべのミケだった' },
          { e: '🧿', img: 'it9_omamori', to: 'p_keep', size: 26, unique: 'omamori', line: 'おばあちゃんと、おそろいのお守り' },
          { e: '💌', img: 'it6_yosegaki', to: 'p_keep', size: 32, unique: 'yosegaki', line: '「中学でもよろしくね」' },
          { e: '🎶', img: 'it7_flute', to: 'p_keep', size: 40, unique: 'flute', line: 'はじめての演奏会で、ちゃんと鳴ってくれた' },
          { e: '✉️', img: 'it14_rejection', to: 'p_keep', size: 30, unique: 'rejection', name: 'オーディションの不合格通知', line: 'いちばん悔しかった冬' },
          { e: '🪪', img: 'it16_idcard', to: 'p_keep', size: 30, unique: 'idcard', line: '満員電車も、わたしの毎日だった' },
          // ごみ袋（3）
          { e: '🤧', img: 'it14_tissue', to: 'p_trash', size: 26 }, { e: '🧴', img: 'it16_energycan', to: 'p_trash', size: 28 }, { e: '🍨', img: 'it17_icecup', to: 'p_trash', size: 28 },
          // 思い出の品：完成したアルバム
          { e: '💿', img: 'it18_albumcd', memory: true, unique: 'album', name: 'アルバム「ひだまりの部屋で」',
            text: 'できあがったアルバム。\nタイトルは「ひだまりの部屋で」。\n\nジャケットの絵は、ミケ。\n作詞・作曲：わたし。\n\nいちばん最初の一枚は、\nおばあちゃんに送った。' },
        ],
      },
      { name: 'LDK', icon: '🍳 ',
        room: { w: 8, d: 8, floor: 0xc99a62, floorLine: 0xb4844e, wallL: 0xeee6dc, wallR: 0xf2ebe2, trim: 0xffffff,
          bg: { key: 'room_s18b', A: [765, 400], B: [1316, 621], C: [771, 845], D: [220, 624], top: 54,
            floor: [[765, 402], [1354, 643], [768, 911], [183, 643]] },
          windows: [{ x0: 2.0, x1: 3.7, view: 'sakura' }], rugs: [] },
        catStart: [3.0, 3.0],
        furniture: [
          { id: 'kitchen', name: 'キッチン', art: 'f_kitchen', flip: true, x: 0, y: 0.4, w: 0.9, d: 2.4, h: 60, color: 0xffffff, mode: 'on', placeScale: 0.55,
            uv: [[0.30, 0.25], [0.62, 0.40], [0.45, 0.32]],
            slots: [[0.4, 0.9, 60], [0.4, 1.8, 60], [0.4, 1.3, 60]] },
          { id: 'fridge', name: '冷蔵庫', art: 'f_fridge', flip: true, x: 0, y: 3.0, w: 0.8, d: 0.9, h: 90, color: 0xffffff, mode: 'inside' },
          { id: 'cupboard', name: '食器棚', art: 'f_cupboard', flip: true, x: 0, y: 4.2, w: 0.6, d: 1.2, h: 100, color: 0xd8b888, mode: 'on', placeScale: 0.5,
            uv: [[0.38, 0.20], [0.60, 0.27], [0.38, 0.36], [0.60, 0.43]],
            slots: [[0.3, 4.5, 80], [0.3, 4.9, 80], [0.3, 4.5, 60], [0.3, 4.9, 60]] },
          { id: 'dining', name: 'ダイニングテーブル', kind: 'table', art: 'f_dining15', x: 1.6, y: 3.4, w: 1.4, d: 1.2, h: 46, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.45, 0.30], [0.62, 0.36]], slots: [[2.0, 3.8, 46], [2.5, 3.8, 46]] },
          { id: 'tvboard', name: 'テレビ台', art: 'f_tvboard15', x: 4.3, y: 0, w: 2.8, d: 0.6, h: 30, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.55, 0.49], [0.70, 0.54], [0.84, 0.59], [0.40, 0.52]],
            slots: [[5.8, 0.3, 30], [6.2, 0.3, 30], [6.6, 0.3, 30], [5.0, 0.4, 10]] },
          { id: 'table', name: 'ローテーブル', kind: 'table', art: 'f_lowtable13', artScale: 0.8, x: 5.2, y: 2.3, w: 1.1, d: 1.1, h: 22, color: 0xd8b888, mode: 'on', placeScale: 0.55,
            uv: [[0.40, 0.35], [0.60, 0.40]], slots: [[5.5, 2.6, 22], [5.9, 2.7, 22]] },
          { id: 'sofa', name: 'ソファ', kind: 'sofa', soft: true, catRest: true, art: 'f_sofa14b', artScale: 1.05, x: 4.8, y: 4.15, w: 2.0, d: 0.9, h: 40, color: 0xe8c040, mode: 'on', placeScale: 0.55,
            uv: [[0.42, 0.22], [0.62, 0.32]], slots: [[5.5, 4.35, 40], [6.1, 4.35, 40]] },
          { id: 'catcorner', name: 'ミケのごはんコーナー', art: 'f_catcorner', x: 2.2, y: 6.6, w: 1.0, d: 0.7, h: 4, color: 0xf2c4c4, mode: 'on', placeScale: 0.6,
            uv: [[0.35, 0.45], [0.65, 0.50]], slots: [[2.5, 6.9, 4], [2.9, 6.9, 4]] },
          // 荷造りの段ボール（札つき）
          { id: 'p_kitchen', name: 'キッチンの箱', tag: 'キッチン', art: 'f_packbox', w: 0.9, d: 0.9, h: 30, color: 0xc8a070, mode: 'pile', placeScale: 0.45, x: 1.6, y: 5.4 },
          { id: 'p_dish', name: '食器の箱', tag: '食器', art: 'f_packbox', w: 0.9, d: 0.9, h: 30, color: 0xc8a070, mode: 'pile', placeScale: 0.45, x: 3.2, y: 5.7 },
          { id: 'p_cat', name: 'ミケの箱', tag: 'ミケ', art: 'f_packbox', w: 0.9, d: 0.9, h: 30, color: 0xc8a070, mode: 'pile', placeScale: 0.45, x: 4.8, y: 6.3 },
          { id: 'p_misc', name: '雑貨の箱', tag: '雑貨', art: 'f_packbox', w: 0.9, d: 0.9, h: 30, color: 0xc8a070, mode: 'pile', placeScale: 0.45, x: 6.4, y: 5.6 },
          { id: 'p_trash', name: 'ごみ袋', tag: 'ごみ', art: 'f_trashbag', x: 1.4, y: 0.3, w: 0.7, d: 0.7, h: 30, color: 0xeeeeee, mode: 'pile', placeScale: 0.45 },
        ],
        boxes: [],
        decor: [],
        items: [
          // キッチンの箱（4）
          { e: '🫖', img: 'it13_kettle', to: 'p_kitchen', size: 32 }, { e: '🔪', img: 'it15_cuttingboard', to: 'p_kitchen', size: 36 },
          { e: '🍱', img: 'it16_bento', to: 'p_kitchen', size: 32 }, { e: '🍲', img: 'it14_hotpot', to: 'p_kitchen', size: 36 },
          // 食器の箱（4）
          { e: '🍽️', img: 'it13_plates', to: 'p_dish', size: 32 }, { e: '🍚', img: 'it13_bowl', to: 'p_dish', size: 30 }, { e: '☕', img: 'it13_mugs', to: 'p_dish', size: 30 },
          { e: '🍵', img: 'it5_yunomi', to: 'p_dish', size: 26, name: 'おばあちゃんの湯のみ', line: '割れないように、新聞で三重に' },
          // ミケの箱（4）
          { e: '🐟', img: 'it13_catfood', to: 'p_cat', size: 32 }, { e: '🥣', img: 'it13_catbowl', to: 'p_cat', size: 28 },
          { e: '🐭', img: 'it4_mousetoy', to: 'p_cat', size: 30, line: 'ミケ、もうあんまり遊ばなくなったね' }, { e: '🔔', img: 'it4_collar', to: 'p_cat', size: 30 },
          // 雑貨の箱（6）
          { e: '🔊', img: 'it13_speaker', to: 'p_misc', size: 34 }, { e: '📟', img: 'it13_remote', to: 'p_misc', size: 26 }, { e: '🖼️', img: 'it15_photo', to: 'p_misc', size: 30 },
          { e: '💿', img: 'it13_vinyl', to: 'p_misc', size: 32 }, { e: '🧶', img: 'it15_cushion', to: 'p_misc', size: 38, name: 'ブランケット' }, { e: '🛋️', img: 'it13_cushion', to: 'p_misc', size: 36 },
          // ごみ袋（3）
          { e: '🥫', img: 'it14_beercan', to: 'p_trash', size: 28 }, { e: '🍱', img: 'it16_conveni', to: 'p_trash', size: 34 }, { e: '🧾', img: 'it13_receipt', to: 'p_trash', size: 24 },
        ],
      },
    ],
  },
];

// 全18ステージの一覧（ステージ選択の画面で使う）。中身があるものは STAGES に入れる
const STAGE_LIST = [
  { id: 1, age: 7, title: '7歳の春', room: '子ども部屋' },
  { id: 2, age: 8, title: '8歳の秋', room: '子ども部屋' },
  { id: 3, age: 9, title: '9歳の夏', room: 'リビング' },
  { id: 4, age: 10, title: '10歳の冬', room: '子ども部屋' },
  { id: 5, age: 11, title: '11歳の夏', room: 'おばあちゃんの家' },
  { id: 6, age: 12, title: '12歳の春', room: '子ども部屋' },
  { id: 7, age: 13, title: '13歳の秋', room: '自分の部屋' },
  { id: 8, age: 14, title: '14歳の冬', room: '自分の部屋' },
  { id: 9, age: 15, title: '15歳の早春', room: 'おばあちゃんの家' },
  { id: 10, age: 16, title: '16歳の夏', room: '自分の部屋' },
  { id: 11, age: 17, title: '17歳の秋', room: '自分の部屋' },
  { id: 12, age: 18, title: '18歳の春', room: '自分の部屋' },
  { id: 13, age: 19, title: '19歳の夏', room: '東京の1LDK' },
  { id: 14, age: 20, title: '20歳の冬', room: '東京の1LDK' },
  { id: 15, age: 21, title: '21歳の春', room: 'ふたりの部屋' },
  { id: 16, age: 22, title: '22歳の秋', room: 'ふたりの部屋' },
  { id: 17, age: 23, title: '23歳の冬', room: 'ひとりの部屋' },
  { id: 18, age: 24, title: '24歳の春', room: 'ひだまりの部屋へ' },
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
  it3_zukan: '魚の図鑑', it3_dolphin: 'いるかのぬいぐるみ', it3_tissue: 'ティッシュ', it3_vase: 'ひまわりの花びん', it3_gamesoft: 'ゲームソフト',
  it3_dvd: 'DVD', it3_battery: '電池', it3_guidebook: '旅行ガイド', it3_picturebook: '海の絵本', it3_flyer: 'チラシ', it3_pamphlet: '夏祭りのパンフ',
  it3_insectcage: '虫かご', it3_watergun: '水鉄砲', it3_bubbles: 'シャボン玉', it3_frisbee: 'フリスビー', it3_diary: '絵日記', it3_drill: '夏休みのドリル',
  it3_research: '自由研究', it3_asagao: '朝顔の観察日記', it3_can: 'ジュースの空き缶', it3_icestick: 'アイスの棒', it3_fireworks: '花火のごみ',
  it3_tissueball: '丸めたティッシュ', it3_bathtowel: '使ったバスタオル', it3_swimsuit: 'ぬれた水着', it3_socks: '脱いだくつ下', it3_photo: '家族の写真', it_towel: 'ぼろぼろのタオル', it4_book_gift: 'プレゼントの本', it4_manga1: 'まんが', it4_manga2: 'まんが', it4_zukan: '星の図鑑', it4_novel: '小説',
  it4_colorpencils: '新しい色えんぴつ', it4_stickerbook: 'シール帳', it4_diary: '交換日記', it4_hairtie: 'ヘアゴム', it4_pencase: 'ペンケース',
  it4_camera: 'カメラ', it4_frame: '写真立て', it4_musicbox: 'オルゴール', it4_santa: 'サンタの人形', it4_snowman: '雪だるまの置物',
  it4_xmascard1: 'クリスマスカード', it4_xmascard2: 'クリスマスカード', it4_santaletter: 'サンタからの手紙', it4_schedule: '冬休みの予定表',
  it4_sweater: 'セーター', it4_pajama: 'パジャマ', it4_socks: 'くつした', it4_tights: 'タイツ', it4_coat: 'ダッフルコート', it4_dress: 'クリスマス会のワンピース',
  it4_scarf: 'マフラー', it4_knitcap: 'ニット帽', it4_santahat: 'サンタの帽子', it4_totebag: '手さげ袋', it4_bear: 'くまのぬいぐるみ', it4_blanket: '毛布',
  it4_cardgame: 'カードゲーム', it4_puzzle: 'パズル', it4_yoyo: 'ヨーヨー', it4_cube: 'ルービックキューブ', it4_mousetoy: 'ねずみのおもちゃ', it4_collar: 'ミケの首輪',
  it4_apron: 'ケーキ作りのエプロン', it4_tshirt: 'Tシャツ', it4_dirtysocks: '汚れたくつした', it4_wrap1: '包み紙', it4_wrap2: '包み紙',
  it4_cracker: 'クラッカーのごみ', it4_plate: '紙皿', it4_candle: 'ケーキのろうそく', it4_photo: 'ミケの写真', it5_uchiwa: 'うちわ', it5_katori: '蚊取り線香', it5_mugicha: '麦茶のポット', it5_yunomi: '湯のみ', it5_yukata: '浴衣', it5_tenugui: '手ぬぐい',
  it5_tshirt: 'Tシャツ', it5_shorts: '短パン', it5_towelket: 'タオルケット', it5_makura: 'そばがらまくら', it5_zabuton: 'ざぶとん', it5_daruma: 'だるま',
  it5_kokeshi: 'こけし', it5_otedama: 'お手玉', it5_maneki: '招き猫', it5_pochette: 'ポシェット', it5_drill: '夏休みのドリル', it5_book: '読書感想文の本',
  it5_zukan: '昆虫図鑑', it5_oekaki: 'お絵かき帳', it5_clothesbag: '着がえの袋', it5_toothbrush: '歯ブラシセット', it5_hanabi: '花火のセット',
  it5_senbei: 'おみやげのおせんべい', it5_sweattee: '汗をかいたTシャツ', it5_suika: 'スイカの皮', it5_icebag: 'アイスの袋', it5_corn: 'とうもろこしの芯',
  it5_flyer: '丸めたチラシ', it5_omamori: 'おそろいのお守り', it6_album: '卒業アルバム', it6_novel1: '小説', it6_novel2: '小説', it6_manga: 'まんが', it6_dict: '英和辞典', it6_pencil: 'シャーペン',
  it6_eraser: '消しゴムセット', it6_nameplate: '中学の名札', it6_watch: '腕時計', it6_hairpin: 'ヘアピン', it6_diploma: '卒業証書', it6_bouquet: '小さな花束',
  it6_groupphoto: '卒業式の集合写真', it6_print: '入学説明会のプリント', it6_timetable: '中学の時間割表', it6_memo: '友だちのメモ', it6_blouse: 'ブラウス',
  it6_cardigan: 'カーディガン', it6_socks: 'くつした', it6_hanky: 'ハンカチ', it6_blazer: '制服のブレザー', it6_skirt: '制服のスカート', it6_schoolbag: '通学かばん',
  it6_gymbag: '体操着袋', it6_blanket: 'ブランケット', it6_gymwear: '体操服', it6_paperball: '紙くず', it6_snackbox: 'お菓子の箱', it6_crayon: '折れたクレヨン',
  it6_oldprint: '古いプリント', it6_corsage: 'コサージュの包み', it6_report: '通知表', it6_shodo: '習字の作品', it6_clay: '図工の作品', it6_renraku: '連絡帳',
  it6_recorder: 'リコーダー', it6_yosegaki: '友だちの寄せ書き', it7_score1: '楽譜', it7_score2: '楽譜のファイル', it7_score3: '合奏の楽譜', it7_textbook: '教科書', it7_workbook: '数学の問題集',
  it7_bandbook: 'フルートの教本', it7_magazine: '雑誌', it7_tuner: 'チューナー', it7_rod: 'フルートの掃除棒', it7_pencilcase: 'ペンケース', it7_lipbalm: 'リップクリーム',
  it7_metronome: 'メトロノーム', it7_program: '演奏会のプログラム', it7_ticket: '模擬店の券', it7_bandphoto: '吹奏楽部の写真', it7_schedule: '部活の予定表',
  it7_sweater: 'セーター', it7_hoodie: 'パーカー', it7_tights: '黒タイツ', it7_scorebag: '楽譜バッグ', it7_cushion: 'クッション', it7_classtee: 'クラスTシャツ',
  it7_balloon: 'しぼんだ風船', it7_paperflower: '紙の花飾り', it7_foodpack: '屋台のパック', it7_flute: '自分のフルート', it8_score: '新しい曲の楽譜', it8_workbook: '問題集', it8_phone: 'スマホ', it8_earphones: 'イヤホン', it8_hairiron: 'ヘアアイロン',
  it8_cd: '好きなバンドのCD', it8_testpaper: '期末テストの答案', it8_winterplan: '冬休みの予定表', it8_liveticket: 'ライブのチケット', it8_turtleneck: 'タートルネック',
  it8_coat: 'ダッフルコート', it8_scarf: 'マフラー', it8_jersey: '部活のジャージ', it8_snackbag: 'お菓子の袋', it8_tissue: 'ティッシュ', it8_memo: '家族からのメモ', it9_recipe: '手書きのレシピノート', it9_album: '古いアルバム', it9_glasses: 'おばあちゃんの老眼鏡', it9_letters: 'わたしが書いた年賀状',
  it9_kimono: '着物', it9_kyusu: '急須', it9_sewingbox: '裁縫箱', it9_cookbook: '料理の本', it9_newspaper: '古新聞', it9_calendar: '古いカレンダー', it9_dm: 'たまった郵便物',
  it9_tin: 'お菓子の缶', it9_slippers: 'すり切れたスリッパ', it9_furoshiki: 'ふろしき', it9_ume: '梅の一輪挿し', it9_grandmaphoto: 'おばあちゃんの写真立て',
  it9_hojicha: 'ほうじ茶', it9_mikan: 'みかん', it9_tissuebox: 'ティッシュの箱', it9_charger: '充電器', it9_omamori: 'おばあちゃんのお守り', it10_guitar: 'ギター', it10_gigbag: 'ギターケース', it10_pick: 'ピックの缶', it10_capo: 'カポ', it10_textbook: '高校の教科書', it10_guitarbook: 'ギターの教本',
  it10_musicmag: '音楽雑誌', it10_purikura: 'プリクラ', it10_flyer: 'ライブハウスのチラシ', it10_setlist: 'セットリスト', it10_uchiwa: 'うちわ', it10_bandtee: 'バンドTシャツ',
  it10_shorts: 'ショートパンツ', it10_camisole: 'キャミソール', it10_socks: 'くつした', it10_yukata: '浴衣', it10_blouse: '夏服のブラウス', it10_skirt: '制服のスカート',
  it10_kinchaku: '巾着', it10_schoolbag: '通学かばん', it10_dirtytee: 'Tシャツ', it10_facetowel: 'タオル', it10_kakigori: 'かき氷のカップ', it10_cottoncandy: 'わたあめの袋',
  it10_yoyo: '水ヨーヨー', it10_festphoto: '夏祭りの写真', it11_songbook: '作曲の本', it11_pamphlets: '進路のパンフレット', it11_livephoto: 'ライブの写真', it11_shinroform: '進路希望の紙',
  it11_setlist: 'セットリスト', it11_ticket: '手作りのチケット', it11_cardigan: 'カーディガン', it11_blazer: '制服のブレザー', it11_shirt: 'ブラウス', it11_tote: 'バンドのトートバッグ',
  it11_livetee: 'ライブのTシャツ', it11_brokenstring: '切れた弦', it11_drinkcup: '飲み終わったカップ', it11_glowstick: 'サイリウム', it11_lyricnote: '歌詞ノート', it12_admission: '専門学校の入学案内', it12_diploma: '高校の卒業証書', it12_classphoto: '卒業式のクラス写真', it12_oldprint: '古いプリント',
  it12_oldnotes: '使い終わったノート', it12_pouch: '化粧ポーチ', it12_tape: 'ガムテープ', it12_floorplan: '新しい部屋の間取り図', it12_letter: '家族からの手紙', it13_blanket: 'タオルケット', it13_laptop: 'ノートパソコン', it13_mic: 'マイク', it13_theorybook: '音楽理論の教科書', it13_scorefile: '楽譜のファイル',
  it13_cafeuniform: 'バイトの制服', it13_onepiece: 'ワンピース', it13_dirtytee: 'Tシャツ', it13_bandphoto: 'バンドの写真', it13_pan: 'フライパン', it13_kettle: 'やかん',
  it13_mugs: 'マグカップ', it13_plates: 'お皿', it13_bowl: 'ごはん茶わん', it13_milk: '牛乳', it13_vegetables: '実家の野菜', it13_pudding: 'プリン', it13_handout: '授業のプリント',
  it13_remote: 'リモコン', it13_cushion: 'クッション', it13_speaker: 'スピーカー', it13_plant: '観葉植物', it13_vinyl: '中古のレコード', it13_catfood: 'キャットフード',
  it13_catbowl: 'ミケのお皿', it13_cupnoodle: 'カップ麺の容器', it13_bento: 'お弁当の容器', it13_can: '空き缶', it13_receipt: 'レシート', it14_rejection: 'オーディションの不合格通知', it14_demo: 'デモCD', it14_entrypass: 'オーディションの参加証', it14_coat: '冬のコート',
  it14_hishoodie: '彼のパーカー', it14_knit: 'セーター', it14_pairphoto: 'ふたりの写真', it14_pairmug: 'おそろいのマグカップ', it14_hotpot: '土鍋', it14_hispick: '彼のピック',
  it14_beercan: '空き缶', it14_tissue: 'ティッシュ', it15_key: '新居の合鍵', it15_bass: '彼のベース', it15_game: '彼のゲーム機', it15_hisshirt: '彼のシャツ', it15_pairbowl: 'おそろいのお茶わん',
  it15_pairpillow: '彼の枕', it15_hissweat: '彼の部屋着', it15_manga: '彼のマンガ', it15_jobguide: '就活ガイドブック', it15_cardigan: '春のカーディガン', it15_soba: '引っ越しそば',
  it15_cuttingboard: 'まな板と包丁', it15_pizzabox: 'ピザの箱', it15_tape: 'ガムテープのごみ', it15_bubblewrap: 'プチプチ', it15_cushion: 'ブランケット', it15_photo: '引っ越しの日の写真', it16_idcard: '社員証', it16_suit: 'スーツのジャケット', it16_pumps: 'パンプス', it16_bizbag: '通勤バッグ', it16_planner: '手帳',
  it16_bizbook: '仕事の本', it16_memo: '「先に寝ます」のメモ', it16_tourflyer: '彼のツアーのチラシ', it16_bento: 'お弁当箱', it16_conveni: 'コンビニ弁当の容器', it16_energycan: '栄養ドリンクのびん', it17_note: '彼の置き手紙', it17_scarf: 'マフラー', it17_icecup: 'アイスの空きカップ', it17_strings: '新しいギターの弦', it18_albumcd: 'アルバム「ひだまりの部屋で」', it_ball: 'ボール', it_blocks: '積み木', it_book_blue: '青い絵本',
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
  it4_sweater: 'cloth', it4_pajama: 'cloth', it4_socks: 'cloth', it4_tights: 'cloth', it4_coat: 'cloth', it4_dress: 'cloth', it4_scarf: 'cloth', it4_knitcap: 'cloth',
  it4_santahat: 'cloth', it4_totebag: 'cloth', it4_bear: 'soft', it4_blanket: 'cloth', it4_mousetoy: 'soft', it4_apron: 'cloth', it4_tshirt: 'cloth', it4_dirtysocks: 'cloth',
  it4_xmascard1: 'paper', it4_xmascard2: 'paper', it4_santaletter: 'paper', it4_schedule: 'paper', it4_wrap1: 'paper', it4_wrap2: 'paper', it4_cracker: 'paper',
  it4_plate: 'paper', it4_diary: 'paper', it4_stickerbook: 'paper', it4_cardgame: 'paper', it4_puzzle: 'paper', it4_snowman: 'ceramic', it4_collar: 'metal',
  it5_yukata: 'cloth', it5_tenugui: 'cloth', it5_tshirt: 'cloth', it5_shorts: 'cloth', it5_towelket: 'cloth', it5_makura: 'soft', it5_zabuton: 'soft',
  it5_otedama: 'soft', it5_pochette: 'cloth', it5_clothesbag: 'cloth', it5_sweattee: 'cloth', it5_uchiwa: 'paper', it5_flyer: 'paper', it5_senbei: 'paper',
  it5_hanabi: 'paper', it5_katori: 'ceramic', it5_yunomi: 'ceramic', it5_maneki: 'ceramic', it5_mugicha: 'glass',
  it6_blouse: 'cloth', it6_cardigan: 'cloth', it6_socks: 'cloth', it6_hanky: 'cloth', it6_blazer: 'cloth', it6_skirt: 'cloth', it6_schoolbag: 'cloth',
  it6_gymbag: 'cloth', it6_blanket: 'cloth', it6_gymwear: 'cloth', it6_print: 'paper', it6_timetable: 'paper', it6_memo: 'paper', it6_groupphoto: 'paper',
  it6_paperball: 'paper', it6_snackbox: 'paper', it6_oldprint: 'paper', it6_corsage: 'paper', it6_report: 'paper', it6_shodo: 'paper', it6_renraku: 'paper',
  it6_yosegaki: 'paper', it6_watch: 'metal', it6_clay: 'ceramic',
  it7_score1: 'paper', it7_score2: 'paper', it7_score3: 'paper', it7_program: 'paper', it7_ticket: 'paper', it7_bandphoto: 'paper', it7_schedule: 'paper',
  it7_sweater: 'cloth', it7_hoodie: 'cloth', it7_tights: 'cloth', it7_scorebag: 'cloth', it7_cushion: 'soft', it7_classtee: 'cloth', it7_paperflower: 'paper',
  it7_tuner: 'hard', it7_rod: 'metal', it7_metronome: 'hard', it7_flute: 'metal', it7_balloon: 'soft',
  it8_score: 'paper', it8_testpaper: 'paper', it8_winterplan: 'paper', it8_liveticket: 'paper', it8_memo: 'paper', it8_snackbag: 'paper', it8_tissue: 'soft',
  it8_turtleneck: 'cloth', it8_coat: 'cloth', it8_scarf: 'cloth', it8_jersey: 'cloth', it8_phone: 'hard', it8_earphones: 'soft', it8_hairiron: 'hard', it8_cd: 'hard',
  it9_recipe: 'paper', it9_album: 'paper', it9_glasses: 'metal', it9_letters: 'paper', it9_kimono: 'cloth', it9_kyusu: 'ceramic', it9_sewingbox: 'wood',
  it9_newspaper: 'paper', it9_calendar: 'paper', it9_dm: 'paper', it9_tin: 'metal', it9_slippers: 'soft', it9_furoshiki: 'cloth', it9_ume: 'ceramic',
  it9_grandmaphoto: 'wood', it9_hojicha: 'ceramic', it9_mikan: 'soft', it9_tissuebox: 'paper', it9_charger: 'hard', it9_omamori: 'cloth',
  it10_guitar: 'wood', it10_gigbag: 'cloth', it10_pick: 'metal', it10_capo: 'metal', it10_purikura: 'paper', it10_flyer: 'paper', it10_setlist: 'paper', it10_uchiwa: 'paper',
  it10_bandtee: 'cloth', it10_shorts: 'cloth', it10_camisole: 'cloth', it10_socks: 'cloth', it10_yukata: 'cloth', it10_blouse: 'cloth', it10_skirt: 'cloth', it10_kinchaku: 'cloth',
  it10_schoolbag: 'cloth', it10_dirtytee: 'cloth', it10_facetowel: 'cloth', it10_kakigori: 'paper', it10_cottoncandy: 'soft', it10_yoyo: 'soft', it10_festphoto: 'paper',
  it11_pamphlets: 'paper', it11_livephoto: 'paper', it11_shinroform: 'paper', it11_setlist: 'paper', it11_ticket: 'paper', it11_cardigan: 'cloth', it11_blazer: 'cloth',
  it11_shirt: 'cloth', it11_tote: 'cloth', it11_livetee: 'cloth', it11_brokenstring: 'metal', it11_drinkcup: 'soft', it11_glowstick: 'soft', it11_lyricnote: 'paper',
  it12_admission: 'paper', it12_diploma: 'paper', it12_classphoto: 'paper', it12_oldprint: 'paper', it12_oldnotes: 'paper', it12_pouch: 'cloth', it12_tape: 'soft',
  it12_floorplan: 'paper', it12_letter: 'paper',
  it13_blanket: 'cloth', it13_laptop: 'hard', it13_mic: 'metal', it13_theorybook: 'paper', it13_scorefile: 'paper', it13_cafeuniform: 'cloth', it13_onepiece: 'cloth',
  it13_dirtytee: 'cloth', it13_bandphoto: 'paper', it13_pan: 'metal', it13_kettle: 'metal', it13_mugs: 'ceramic', it13_plates: 'ceramic', it13_bowl: 'ceramic',
  it13_milk: 'paper', it13_vegetables: 'soft', it13_pudding: 'glass', it13_handout: 'paper', it13_remote: 'hard', it13_cushion: 'soft', it13_speaker: 'wood', it13_plant: 'ceramic',
  it13_vinyl: 'paper', it13_catfood: 'paper', it13_catbowl: 'ceramic', it13_cupnoodle: 'paper', it13_bento: 'soft', it13_can: 'metal', it13_receipt: 'paper',
  it14_rejection: 'paper', it14_demo: 'hard', it14_entrypass: 'hard', it14_coat: 'cloth', it14_hishoodie: 'cloth', it14_knit: 'cloth', it14_pairphoto: 'wood',
  it14_pairmug: 'ceramic', it14_hotpot: 'ceramic', it14_hispick: 'hard', it14_beercan: 'metal', it14_tissue: 'soft',
  it15_key: 'metal', it15_bass: 'wood', it15_game: 'hard', it15_hisshirt: 'cloth', it15_pairbowl: 'ceramic', it15_pairpillow: 'soft', it15_hissweat: 'cloth', it15_manga: 'paper',
  it15_jobguide: 'paper', it15_cardigan: 'cloth', it15_soba: 'paper', it15_cuttingboard: 'wood', it15_pizzabox: 'paper', it15_tape: 'paper', it15_bubblewrap: 'soft',
  it15_cushion: 'cloth', it15_photo: 'wood', f_memorybox_closed: 'hard',
  it16_idcard: 'hard', it16_suit: 'cloth', it16_pumps: 'hard', it16_bizbag: 'soft', it16_planner: 'paper', it16_bizbook: 'paper', it16_memo: 'paper',
  it16_tourflyer: 'paper', it16_bento: 'hard', it16_conveni: 'hard', it16_energycan: 'glass', it17_note: 'paper', it17_scarf: 'cloth', it17_icecup: 'paper', it17_strings: 'paper', it18_albumcd: 'hard',
  it3_cushion_orange: 'soft', it3_cushion_green: 'soft', it3_blanket: 'cloth', it3_dolphin: 'soft', it3_cattoy: 'soft', it3_jacket: 'cloth', it3_ecobag: 'cloth', it3_strawhat: 'cloth',
  it3_bathtowel: 'cloth', it3_swimsuit: 'cloth', it3_socks: 'cloth', it3_newspaper: 'paper', it3_magazine: 'paper', it3_flyer: 'paper', it3_pamphlet: 'paper',
  it3_diary: 'paper', it3_drill: 'paper', it3_research: 'paper', it3_asagao: 'paper', it3_tissue: 'paper', it3_tissueball: 'paper', it3_boardgame: 'paper',
  it3_mug_papa: 'ceramic', it3_mug_mama: 'ceramic', it3_vase: 'glass', it3_can: 'metal', it3_battery: 'metal',
  it1_snowglobe: 'glass', it2_acorns: 'glass', it1_piggybank: 'ceramic', it1_scissors: 'metal', it1_xylophone: 'metal', it1_bellball: 'bell',
};
