// ステージデータ（試作はステージ1のみ）
// 座標はアイソメのタイル座標（部屋は6×6）。h は床からの高さ（px）
const STAGES = [
  {
    id: 1,
    chapter: 'ステージ 1',
    title: '7歳の春　子ども部屋',
    intro: 'その日、うちに\n小さな三毛猫がやってきた。\n\n散らかった部屋を\nかたづけてあげよう。',
    ending: '名前は「ミケ」にした。\n\nミケは自分のベッドで\nまるくなって眠った。',
    era: 'child',      // BGM：assets/bgm/bgm_child.mp3（ボーカルは bgm_child_vo.mp3）
    amb: 'amb_spring', // 環境音
    introImg: 'sc_s1_intro',
    endingImg: 'sc_s1_ending',
    room: { floor: 0xe9d3b4, floorLine: 0xdcc29e, wallL: 0xf3e6d3, wallR: 0xf8eddf, trim: 0xd8c1a3 },
    furniture: [
      { id: 'shelf', name: '本棚', x: 0, y: 0.2, w: 0.7, d: 1.9, h: 96, color: 0xb98a62, mode: 'books', open: true,
        slots: [[0.72, 0.55, 66], [0.72, 1.0, 66], [0.72, 1.45, 66], [0.72, 0.55, 32], [0.72, 1.0, 32], [0.72, 1.45, 32]] },
      { id: 'tansu', name: 'タンス', x: 0, y: 2.5, w: 0.9, d: 1.1, h: 104, color: 0xc49a74, mode: 'drawer' },
      { id: 'desk', name: 'つくえ', x: 1.1, y: 0, w: 1.9, d: 0.9, h: 44, color: 0xd2ae84, mode: 'on',
        slots: [[1.6, 0.45, 44], [2.3, 0.45, 44], [1.95, 0.6, 44]] },
      { id: 'bed', name: 'ベッド', soft: true, x: 4.3, y: 0, w: 1.7, d: 2.8, h: 24, color: 0xf2b8c0, mode: 'on',
        slots: [[5.0, 0.55, 30], [5.1, 1.25, 28], [4.9, 1.9, 26]] },
      { id: 'toybox', name: 'おもちゃ箱', x: 0.15, y: 4.6, w: 1.1, d: 1.1, h: 30, color: 0xf0c75e, mode: 'pile' },
      { id: 'catbed', name: 'ねこベッド', soft: true, x: 4.5, y: 4.4, w: 1.1, d: 1.1, h: 8, color: 0x9cc3d5, mode: 'on',
        slots: [[5.05, 4.95, 10]] },
    ],
    items: [
      { e: '📕', img: 'it_book_red', to: 'shelf', color: 0xd9534f }, { e: '📘', img: 'it_book_blue', to: 'shelf', color: 0x3b7dd8 }, { e: '📗', img: 'it_book_green', to: 'shelf', color: 0x5cb85c },
      { e: '🧸', img: 'it_teddy', to: 'bed', size: 46 }, { e: '🐰', img: 'it_bunny', to: 'bed', size: 46 },
      { e: '🧱', img: 'it_blocks', to: 'toybox' }, { e: '⚽', img: 'it_ball', to: 'toybox', size: 34 }, { e: '🚗', img: 'it_car', to: 'toybox', size: 40 },
      { e: '🖍️', img: 'it_crayons', to: 'desk' }, { e: '✏️', img: 'it_pencil', to: 'desk', size: 40 },
      { e: '👕', img: 'it_tshirt', to: 'tansu', color: 0x8fd3f4, slot: 2 }, { e: '👗', img: 'it_dress', to: 'tansu', color: 0x3a63d8, slot: 1 }, { e: '🧦', img: 'it_socks', to: 'tansu', color: 0xeeeeee, slot: 0 },
      { e: '🧶', img: 'it_yarn', to: 'catbed', size: 34 },
      { e: '🧣', img: 'it_towel', memory: true, name: 'ぼろぼろのタオル',
        text: '子猫がくるまれていたタオル。\nまだ少し、あの日のにおいがする。' },
    ],
    // 散らかす位置（タイル座標）
    scatter: [[1.5, 1.4], [3.4, 1.3], [1.3, 3.0], [2.5, 1.8], [3.7, 2.6], [1.6, 4.3], [2.6, 3.0],
              [4.8, 3.4], [2.3, 5.3], [3.4, 4.2], [1.9, 2.2], [3.3, 5.4], [4.3, 4.0], [2.6, 4.5], [5.5, 3.6]],
  },
];

// 全18ステージの一覧（ステージ選択の画面で使う）。中身があるものは STAGES に入れる
const STAGE_LIST = [
  { id: 1, age: 7, title: '7歳の春', room: '子ども部屋' },
  { id: 2, age: 8, title: '8歳', room: '子ども部屋' },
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
