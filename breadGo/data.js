// マルナゲット工房 〜Bread Go Party!〜
// Sushi Go Party! のルール構成を、パン屋さんテーマに翻訳したデータ。
// graveyard/bread go party!の素材達 にあった昔のカード絵をそのまま使います。

const GRAVE = "../graveyard/bread%20go%20party!%E3%81%AE%E7%B4%A0%E6%9D%90%E9%81%94/";

const CARD_TYPES = {
  // ---- パン（本家: にぎり）いつも入る ----
  nigiri: {
    cat: "bread", name: "パン", orig: "にぎり", color: "#f2a541", emoji: "🍞",
    desc: "コッペパン1点／食パン2点／クロワッサン3点。バターの上に乗ると3倍！",
    short: "1・2・3点",
  },
  // ---- プリン類（本家: 巻き物）どれか1種 ----
  maki: {
    cat: "roll", name: "プリン", orig: "巻き寿司", color: "#7fd8cf", emoji: "🍮",
    desc: "カード上部のプリンの個数を比べます。最多6点、2番目3点（同点は全員満額）。0個は対象外。",
    short: "最多6／2番目3",
  },
  temaki: {
    cat: "roll", name: "焼きプリン", orig: "手巻き", color: "#7fd8cf", emoji: "🍮",
    desc: "枚数を比べます。最多+4点、最少（0枚含む）−4点。同点は全員満額。",
    short: "最多+4／最少−4",
  },
  uramaki: {
    cat: "roll", name: "抹茶プリン", orig: "裏巻き", color: "#7fd8cf", emoji: "🍮",
    desc: "上部アイコン合計10個に到達した順に即8点・5点・2点（到達したカードは捨て札）。ラウンド終了時、残り最多の人が次の順位の点をもらいます。",
    short: "10個レース 8・5・2",
  },
  // ---- サイド（本家: 前菜）3種 ----
  tempura: {
    cat: "appetizer", name: "カレーパン", orig: "天ぷら", color: "#c3a6e8", emoji: "🍛",
    desc: "2枚集めるごとに5点。1枚だけだと0点。",
    short: "2枚で5点",
  },
  sashimi: {
    cat: "appetizer", name: "メロンパン", orig: "さしみ", color: "#a8d95a", emoji: "🍈",
    desc: "3枚集めるごとに10点。1〜2枚だと0点。",
    short: "3枚で10点",
  },
  dumpling: {
    cat: "appetizer", name: "マカロン", orig: "ぎょうざ", color: "#7fd8cf", emoji: "🌈",
    desc: "枚数で得点：1枚1点／2枚3点／3枚6点／4枚10点／5枚以上15点。",
    short: "1・3・6・10・15",
  },
  eel: {
    cat: "appetizer", name: "あんぱん", orig: "うなぎ", color: "#8a5a3b", emoji: "🫘",
    desc: "1枚だけだと−3点。2枚以上で7点。",
    short: "1枚−3／2枚+7",
  },
  tofu: {
    cat: "appetizer", name: "おからパン", orig: "とうふ", color: "#e8e3d5", emoji: "🤍",
    desc: "1枚2点／2枚6点／3枚以上は全部で0点。食べすぎ注意。",
    short: "1枚2／2枚6／3枚0",
  },
  onigiri: {
    cat: "appetizer", name: "かたちパン", orig: "おにぎり", color: "#5ab0d9", emoji: "🍙",
    desc: "まる・さんかく・しかく・ながしかくの形を集めます。違う形の種類数で1・4・9・16点。複数セット可。",
    short: "形の種類²点",
  },
  edamame: {
    cat: "appetizer", name: "枝豆パン", orig: "枝豆", color: "#6fbf5a", emoji: "🫛",
    desc: "枝豆パンを持つ相手1人につき、自分の枝豆パン1枚ごとに1点（1枚最大4点）。自分だけだと0点。",
    short: "相手の数だけ点",
  },
  miso: {
    cat: "appetizer", name: "コーンポタージュ", orig: "味噌汁", color: "#f2c94c", emoji: "🌽",
    desc: "そのターンに1枚だけ出ていれば3点。同じターンに複数出たら全部捨て札。",
    short: "単独なら3点",
  },
  // ---- スペシャル 2種 ----
  chopsticks: {
    cat: "special", name: "トング", orig: "おはし", color: "#d97b5a", emoji: "🥢",
    desc: "次のターン以降、宣言すると手札からもう1枚出せます。使ったトングは手札に戻って左へ回ります。未使用は0点。",
    short: "もう1枚出せる",
  },
  spoon: {
    cat: "special", name: "スプーン", orig: "スプーン", color: "#b8c4ce", emoji: "🥄",
    desc: "次のターン以降、宣言してカード名を指定。左の人から順に手札を探し、最初に持っていた人から1枚もらって即出します。スプーンはその人の手札へ。誰も持っていなければ捨て札。未使用は0点。",
    short: "欲しいカードを奪う",
  },
  menu: {
    cat: "special", name: "メニュー表", orig: "メニュー", color: "#e87fa1", emoji: "📋",
    desc: "山札から4枚見て、メニュー表以外の1枚を即出します。残りは山札に戻してシャッフル。メニュー表は捨て札。",
    short: "山札4枚から1枚",
  },
  specialOrder: {
    cat: "special", name: "特別注文", orig: "特別注文", color: "#9b7fe8", emoji: "⭐",
    desc: "自分が前に出したカード1枚のコピーになります（アイコンも同じ）。コピー先がなければ捨て札。デザートをコピーしたら冷蔵庫行き。",
    short: "出したカードのコピー",
  },
  takeout: {
    cat: "special", name: "お持ち帰り袋", orig: "タッパー", color: "#5ad9a8", emoji: "🛍️",
    desc: "前に出した自分のカードを好きな枚数裏返せます。裏返したカードは1枚2点になります。袋自体は捨て札。",
    short: "裏返して1枚2点",
  },
  wasabi: {
    cat: "special", name: "バター", orig: "わさび", color: "#f2a541", emoji: "🧈",
    desc: "次に出すパンが必ずこの上に乗り、得点が3倍になります。パンが乗らなかったバターは0点。",
    short: "次のパン×3",
  },
  soySauce: {
    cat: "special", name: "いちごジャム", orig: "しょうゆ", color: "#d94f6a", emoji: "🫙",
    desc: "ラウンド終了時、出したカードの背景色の種類が最多（同点可）なら1枚4点。",
    short: "色の種類最多で4点",
  },
  tea: {
    cat: "special", name: "紅茶", orig: "お茶", color: "#a03d4f", emoji: "🫖",
    desc: "ラウンド終了時、同じ背景色のカードの最大セットの枚数だけ、紅茶1枚ごとに得点。",
    short: "最大の色セット分",
  },
  // ---- デザート 1種（ゲーム終了時に得点） ----
  pudding: {
    cat: "dessert", name: "カスタードプリン", orig: "プリン", color: "#f7d154", emoji: "🍮",
    desc: "ゲーム終了時、枚数が最多+6点、最少（0枚含む）−6点。同点は全員満額。",
    short: "最多+6／最少−6",
  },
  iceCream: {
    cat: "dessert", name: "抹茶アイス", orig: "抹茶アイス", color: "#7fc97f", emoji: "🍨",
    desc: "ゲーム終了時、4枚セットごとに12点。複数セット可。",
    short: "4枚で12点",
  },
  fruit: {
    cat: "dessert", name: "フルーツサンド", orig: "フルーツ", color: "#f28bb4", emoji: "🥪",
    desc: "ゲーム終了時、いちご・みかん・キウイのアイコンを種類ごとに数えます。0個−2／1個0／2個1／3個3／4個6／5個以上10点。",
    short: "果物アイコン集め",
  },
};

const CATEGORIES = [
  { id: "roll", label: "プリン類（巻き物）", need: 1 },
  { id: "appetizer", label: "サイド（前菜）", need: 3 },
  { id: "special", label: "スペシャル", need: 2 },
  { id: "dessert", label: "デザート", need: 1 },
];

// 本家の推奨メニュー8種（パン屋さん名に翻訳）
const PRESET_MENUS = [
  { name: "はじめての朝ごはん", orig: "My First Meal",
    roll: "maki", appetizers: ["tempura", "sashimi", "miso"], specials: ["wasabi", "tea"], dessert: "iceCream" },
  { name: "ブレッドゴー！", orig: "Sushi Go!",
    roll: "maki", appetizers: ["tempura", "sashimi", "dumpling"], specials: ["chopsticks", "wasabi"], dessert: "pudding" },
  { name: "パーティー盛り合わせ", orig: "Party Sampler",
    roll: "temaki", appetizers: ["tempura", "dumpling", "tofu"], specials: ["wasabi", "menu"], dessert: "iceCream" },
  { name: "職人のメニュー", orig: "Master Menu",
    roll: "temaki", appetizers: ["onigiri", "tofu", "sashimi"], specials: ["spoon", "takeout"], dessert: "fruit" },
  { name: "大皿メニュー", orig: "Points Platter",
    roll: "uramaki", appetizers: ["onigiri", "dumpling", "edamame"], specials: ["specialOrder", "tea"], dessert: "iceCream" },
  { name: "競り合いコンボ", orig: "Cutthroat Combo",
    roll: "temaki", appetizers: ["eel", "tofu", "miso"], specials: ["spoon", "soySauce"], dessert: "pudding" },
  { name: "宴会コース", orig: "Big Banquet",
    roll: "maki", appetizers: ["tempura", "dumpling", "eel"], specials: ["spoon", "chopsticks"], dessert: "iceCream" },
  { name: "ふたりの朝食", orig: "Dinner for Two",
    roll: "uramaki", appetizers: ["onigiri", "tofu", "miso"], specials: ["menu", "specialOrder"], dessert: "fruit" },
];

const NIGIRI_VARIANTS = [
  { variant: "koppepan", name: "コッペパン", points: 1, count: 4, img: "koppepan.png" },
  { variant: "shokupan", name: "食パン", points: 2, count: 5, img: "shokupan.png" },
  { variant: "croissant", name: "クロワッサン", points: 3, count: 3, img: "crossiant.png" },
];

const ONIGIRI_SHAPES = [
  { shape: "circle", name: "まる", mark: "●" },
  { shape: "triangle", name: "さんかく", mark: "▲" },
  { shape: "square", name: "しかく", mark: "■" },
  { shape: "rectangle", name: "ながしかく", mark: "▬" },
];

const FRUITS = [
  { fruit: "strawberry", name: "いちご", mark: "🍓" },
  { fruit: "orange", name: "みかん", mark: "🍊" },
  { fruit: "kiwi", name: "キウイ", mark: "🥝" },
];

const CPU_NAMES = ["クロワッサン子", "あんぱん丸", "メロンパンナ", "バタ子"];
const PLAYER_COLORS = ["#e86a92", "#5ab0d9", "#7fc97f", "#f2a541"];

if (typeof module !== "undefined") {
  module.exports = { GRAVE, CARD_TYPES, CATEGORIES, PRESET_MENUS, NIGIRI_VARIANTS, ONIGIRI_SHAPES, FRUITS, CPU_NAMES, PLAYER_COLORS };
}
