// マルナゲット工房 〜Bread Go Party!〜 ゲーム本体
// ルールは Sushi Go Party! 本家準拠（4人固定・3ラウンド・メニュー選択制）。

let _uid = 1;
function uid() { return _uid++; }
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function eff(card) {
  // 特別注文のコピーは、コピー先として扱う
  if (card.copyOf) return Object.assign({}, card, card.copyOf, { id: card.id, flipped: card.flipped, onWasabi: card.onWasabi, playedTurn: card.playedTurn, isCopy: true });
  return card;
}
function effType(card) { return eff(card).type; }
function colorGroup(card) {
  const t = effType(card);
  if (t === "nigiri" || t === "wasabi") return "bread";
  return t;
}
function cardLabel(card) {
  const e = eff(card);
  const base = CARD_TYPES[e.type].name;
  if (e.type === "nigiri") {
    const v = NIGIRI_VARIANTS.find(v => v.variant === e.variant);
    return v ? v.name : base;
  }
  if (e.type === "maki" || e.type === "uramaki") return `${base}（${e.icons}個）`;
  if (e.type === "onigiri") {
    const s = ONIGIRI_SHAPES.find(s => s.shape === e.shape);
    return `${base}・${s ? s.name : ""}`;
  }
  if (e.type === "fruit") {
    return base + "（" + e.fruits.map(f => FRUITS.find(x => x.fruit === f).mark).join("") + "）";
  }
  return base;
}

// ---------- デッキ構築 ----------
const SPECIAL_ORDER_BASE = { chopsticks: 1, spoon: 2, menu: 3, takeout: 4, specialOrder: 5, wasabi: 6, soySauce: 7, tea: 8 };
function buildNonDessertDeck(menu) {
  const deck = [];
  for (const v of NIGIRI_VARIANTS)
    for (let i = 0; i < v.count; i++)
      deck.push({ id: uid(), type: "nigiri", variant: v.variant, points: v.points });
  // プリン類 12枚
  if (menu.roll === "maki")
    for (const icons of [1, 2, 3]) for (let i = 0; i < 4; i++) deck.push({ id: uid(), type: "maki", icons });
  else if (menu.roll === "temaki")
    for (let i = 0; i < 12; i++) deck.push({ id: uid(), type: "temaki" });
  else
    for (const icons of [3, 4, 5]) for (let i = 0; i < 4; i++) deck.push({ id: uid(), type: "uramaki", icons });
  // サイド 8枚ずつ
  for (const t of menu.appetizers) {
    if (t === "onigiri") {
      for (const s of ONIGIRI_SHAPES) for (let i = 0; i < 2; i++) deck.push({ id: uid(), type: "onigiri", shape: s.shape });
    } else {
      for (let i = 0; i < 8; i++) deck.push({ id: uid(), type: t });
    }
  }
  // スペシャル 3枚ずつ（右下の処理順番号つき）
  for (const t of menu.specials)
    for (let i = 0; i < 3; i++)
      deck.push({ id: uid(), type: t, order: SPECIAL_ORDER_BASE[t] * 10 + (i + 1) });
  return deck;
}
function buildDessertDeck(dessertType) {
  const deck = [];
  if (dessertType === "fruit") {
    const combos = [["strawberry", "orange"], ["orange", "kiwi"], ["kiwi", "strawberry"]];
    for (const c of combos) for (let i = 0; i < 5; i++) deck.push({ id: uid(), type: "fruit", fruits: c.slice() });
  } else {
    for (let i = 0; i < 15; i++) deck.push({ id: uid(), type: dessertType });
  }
  return shuffle(deck);
}

// ---------- 得点計算 ----------
function countBy(cards, type) { return cards.filter(c => effType(c) === type).length; }

function scoreRound(players) {
  // players: [{tableau, uramakiImmediate}] → [{lines:[[label,pts]], rest, total}]
  const tableaus = players.map(p => p.tableau.filter(c => !c.flipped));
  const flippedCounts = players.map(p => p.tableau.filter(c => c.flipped).length);
  const results = players.map(() => ({ lines: [], rest: 0, total: 0 }));
  const add = (i, label, pts) => {
    if (pts !== 0) results[i].lines.push([label, pts]);
    results[i].rest += pts;
  };

  // 順位系（プリン=巻き寿司 / 焼きプリン=手巻き）
  const makiIcons = tableaus.map(t => t.filter(c => effType(c) === "maki").reduce((s, c) => s + eff(c).icons, 0));
  if (makiIcons.some(v => v > 0)) {
    const sorted = [...new Set(makiIcons.filter(v => v > 0))].sort((a, b) => b - a);
    makiIcons.forEach((v, i) => {
      if (v === sorted[0]) add(i, "プリン最多", 6);
      else if (v === sorted[1]) add(i, "プリン2番目", 3);
    });
  }
  const temakiCounts = tableaus.map(t => countBy(t, "temaki"));
  if (tableaus.some(t => countBy(t, "temaki") > 0) || players._temakiInMenu) {
    const max = Math.max(...temakiCounts), min = Math.min(...temakiCounts);
    if (max !== min) temakiCounts.forEach((v, i) => {
      if (v === max) add(i, "焼きプリン最多", 4);
      if (v === min) add(i, "焼きプリン最少", -4);
    });
  }
  // 抹茶プリン（裏巻き）ラウンド終了時の残り
  const uraIcons = tableaus.map(t => t.filter(c => effType(c) === "uramaki").reduce((s, c) => s + eff(c).icons, 0));
  const uraPlacePts = [8, 5, 2];
  const nextPlace = players._uramakiPlacesAwarded || 0;
  if (uraIcons.some(v => v > 0) && nextPlace < 3) {
    const max = Math.max(...uraIcons);
    uraIcons.forEach((v, i) => { if (v === max) add(i, "抹茶プリン残り最多", uraPlacePts[nextPlace]); });
  }

  players.forEach((p, i) => {
    const t = tableaus[i];
    // パン（バターで3倍）
    let bread = 0;
    for (const c of t) if (effType(c) === "nigiri") bread += eff(c).points * (c.onWasabi ? 3 : 1);
    add(i, "パン", bread);
    add(i, "カレーパン", Math.floor(countBy(t, "tempura") / 2) * 5);
    add(i, "メロンパン", Math.floor(countBy(t, "sashimi") / 3) * 10);
    const dum = countBy(t, "dumpling");
    add(i, "マカロン", [0, 1, 3, 6, 10, 15][Math.min(dum, 5)]);
    const eel = countBy(t, "eel");
    add(i, "あんぱん", eel === 1 ? -3 : eel >= 2 ? 7 : 0);
    const tofu = countBy(t, "tofu");
    add(i, "おからパン", tofu === 1 ? 2 : tofu === 2 ? 6 : 0);
    // かたちパン：形の種類の二乗をセットごとに
    const shapeCounts = ONIGIRI_SHAPES.map(s => t.filter(c => effType(c) === "onigiri" && eff(c).shape === s.shape).length);
    let onigiriPts = 0;
    for (let layer = 0; ; layer++) {
      const kinds = shapeCounts.filter(n => n > layer).length;
      if (kinds === 0) break;
      onigiriPts += kinds * kinds;
    }
    add(i, "かたちパン", onigiriPts);
    // 枝豆パン
    const eda = countBy(t, "edamame");
    if (eda > 0) {
      const opponents = tableaus.filter((ot, j) => j !== i && countBy(ot, "edamame") > 0).length;
      add(i, "枝豆パン", eda * Math.min(opponents, 4));
    }
    add(i, "コーンポタージュ", countBy(t, "miso") * 3);
    // 色系（いちごジャム / 紅茶）裏返しは数えない、デザートは今ラウンド分だけ場にある
    const colorCounts = {};
    for (const c of t) colorCounts[colorGroup(c)] = (colorCounts[colorGroup(c)] || 0) + 1;
    const colorKinds = Object.keys(colorCounts).length;
    const maxColorKinds = Math.max(...tableaus.map(ot => new Set(ot.map(colorGroup)).size));
    const soy = countBy(t, "soySauce");
    if (soy > 0 && colorKinds === maxColorKinds) add(i, "いちごジャム", soy * 4);
    const tea = countBy(t, "tea");
    if (tea > 0) add(i, "紅茶", tea * Math.max(0, ...Object.values(colorCounts)));
    // お持ち帰り袋で裏返したカード
    add(i, "お持ち帰り（裏返し）", flippedCounts[i] * 2);
    results[i].total = results[i].rest + (p.uramakiImmediate || 0);
    if (p.uramakiImmediate) results[i].lines.unshift(["抹茶プリン到達ボーナス", p.uramakiImmediate]);
  });
  return results;
}

function scoreDesserts(players, dessertType) {
  const results = players.map(() => ({ lines: [], pts: 0 }));
  const fridges = players.map(p => p.fridge);
  if (dessertType === "pudding") {
    const counts = fridges.map(f => countBy(f, "pudding"));
    const max = Math.max(...counts), min = Math.min(...counts);
    counts.forEach((v, i) => {
      let pts = 0;
      if (max !== min && v === max) pts += 6;
      if (max !== min && v === min) pts -= 6;
      results[i].pts = pts;
      results[i].lines.push(["カスタードプリン", pts]);
    });
  } else if (dessertType === "iceCream") {
    fridges.forEach((f, i) => {
      const n = countBy(f, "iceCream");
      results[i].pts = Math.floor(n / 4) * 12;
      results[i].lines.push(["抹茶アイス", results[i].pts]);
    });
  } else if (dessertType === "fruit") {
    const table = [-2, 0, 1, 3, 6, 10];
    fridges.forEach((f, i) => {
      let pts = 0;
      for (const fr of FRUITS) {
        const n = f.filter(c => effType(c) === "fruit").reduce((s, c) => s + eff(c).fruits.filter(x => x === fr.fruit).length, 0);
        const p = table[Math.min(n, 5)];
        pts += p;
        results[i].lines.push([`${fr.mark}${fr.name}`, p]);
      }
      results[i].pts = pts;
    });
  }
  return results;
}

// ---------- CPU の評価 ----------
function cpuCardValue(state, playerIdx, card) {
  const p = state.players[playerIdx];
  const e = eff(card);
  const t = e.type;
  const turnsLeft = p.hand.length;
  // 場に出したと仮定した得点差分
  const simPlayers = state.players.map((pl, i) => ({
    tableau: i === playerIdx ? pl.tableau.concat([card]) : pl.tableau,
    uramakiImmediate: pl.uramakiImmediate || 0,
  }));
  simPlayers._temakiInMenu = state.menu.roll === "temaki";
  simPlayers._uramakiPlacesAwarded = state.uramakiPlacesAwarded || 0;
  const basePlayers = state.players.map(pl => ({ tableau: pl.tableau, uramakiImmediate: pl.uramakiImmediate || 0 }));
  basePlayers._temakiInMenu = state.menu.roll === "temaki";
  basePlayers._uramakiPlacesAwarded = state.uramakiPlacesAwarded || 0;
  let value = scoreRound(simPlayers)[playerIdx].rest - scoreRound(basePlayers)[playerIdx].rest;

  const myCount = type => countBy(p.tableau.filter(c => !c.flipped), type);
  switch (t) {
    case "tempura": if (myCount("tempura") % 2 === 0) value += 2.3; break;
    case "sashimi": { const n = myCount("sashimi") % 3; value += n === 0 ? 1.9 : n === 1 ? 2.8 : 0; break; }
    case "eel": if (myCount("eel") === 0) value += 4.6; break;
    case "tofu": if (myCount("tofu") >= 2) value -= 2.5; break;
    case "miso": value -= 0.9; break; // かぶるリスク
    case "edamame": value += 1.2; break;
    case "onigiri": {
      const shapes = new Set(p.tableau.filter(c => effType(c) === "onigiri").map(c => eff(c).shape));
      value += shapes.has(e.shape) ? 0.8 : 1.6; break;
    }
    case "maki": value += e.icons * 0.75; break;
    case "temaki": value += 0.9; break;
    case "uramaki": {
      const cur = p.tableau.filter(c => effType(c) === "uramaki").reduce((s, c) => s + eff(c).icons, 0);
      value += e.icons * 0.72 + (cur + e.icons >= 10 ? 2.2 : cur >= 5 ? 0.8 : 0);
      break;
    }
    case "wasabi": value += turnsLeft > 2 ? 3.0 : turnsLeft > 1 ? 1.6 : 0.1; break;
    case "chopsticks": value += turnsLeft > 1 ? 3.1 : 0.1; break;
    case "spoon": value += turnsLeft > 1 ? 2.9 : 0.1; break;
    case "menu": value += 2.7; break;
    case "specialOrder": {
      const best = p.tableau.filter(c => !c.flipped).reduce((m, c) => Math.max(m, cpuCardValueShallow(state, playerIdx, c)), 0);
      value += p.tableau.length ? Math.max(1.8, best * 0.85) : 0.2;
      break;
    }
    case "takeout": {
      const flippable = p.tableau.filter(c => !c.flipped && c.playedTurn < state.turn);
      const low = flippable.filter(c => ["tempura", "sashimi", "eel", "wasabi", "chopsticks", "spoon"].includes(effType(c))).length;
      value += 0.6 + low * 1.1;
      break;
    }
    case "soySauce": value += 1.4; break;
    case "tea": value += 1.2; break;
    case "pudding": {
      const mine = countBy(p.fridge, "pudding");
      const others = state.players.filter((_, i) => i !== playerIdx).map(pl => countBy(pl.fridge, "pudding"));
      value += 2.0 + (mine <= Math.min(...others) ? 0.9 : 0);
      break;
    }
    case "iceCream": value += (countBy(p.fridge, "iceCream") % 4 === 3) ? 4.2 : 2.3; break;
    case "fruit": value += 2.9; break;
  }
  return value + Math.random() * 0.35;
}
function cpuCardValueShallow(state, playerIdx, card) {
  const e = eff(card);
  if (e.type === "nigiri") return e.points * (card.onWasabi ? 1 : 1);
  if (e.type === "maki" || e.type === "uramaki") return e.icons * 0.8;
  if (["pudding", "iceCream", "fruit"].includes(e.type)) return 2.6;
  return 2.2;
}
function cpuChooseCard(state, playerIdx, cards) {
  let best = null, bestVal = -Infinity;
  for (const c of cards) {
    const v = cpuCardValue(state, playerIdx, c);
    if (v > bestVal) { bestVal = v; best = c; }
  }
  return best;
}

if (typeof module !== "undefined") {
  module.exports = { buildNonDessertDeck, buildDessertDeck, scoreRound, scoreDesserts, eff, effType, cardLabel, countBy };
}

// ---------- ここから画面と進行 ----------
if (typeof document !== "undefined") {

const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// 音（WebAudioで合成。素材ファイル不要）
const Sound = {
  ctx: null, enabled: true, bgmTimer: null, bgmOn: false,
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  },
  note(freq, dur = 0.12, type = "triangle", vol = 0.08, when = 0) {
    if (!this.enabled) return;
    this.ensure(); if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + dur);
  },
  pick() { this.note(660, 0.08); this.note(880, 0.1, "triangle", 0.06, 0.05); },
  reveal() { [523, 659, 784].forEach((f, i) => this.note(f, 0.14, "triangle", 0.07, i * 0.07)); },
  special() { [784, 988, 1175].forEach((f, i) => this.note(f, 0.12, "sine", 0.07, i * 0.06)); },
  bad() { this.note(220, 0.2, "sawtooth", 0.04); this.note(185, 0.25, "sawtooth", 0.04, 0.1); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.note(f, 0.22, "triangle", 0.08, i * 0.13)); },
  toggleBgm() {
    this.bgmOn = !this.bgmOn;
    if (this.bgmOn) {
      const chords = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
      let step = 0;
      const play = () => {
        if (!this.bgmOn) return;
        const chord = chords[Math.floor(step / 4) % 4];
        this.note(chord[step % 3] * 2, 0.5, "sine", 0.025);
        if (step % 4 === 0) this.note(chord[0], 1.6, "sine", 0.03);
        step++;
      };
      play();
      this.bgmTimer = setInterval(play, 420);
    } else {
      clearInterval(this.bgmTimer);
    }
    return this.bgmOn;
  },
};

let setup = {
  seats: [false, false, false, false], // false=空席（プレイヤー操作） true=CPU
  names: ["プレイヤー1", "プレイヤー2", "プレイヤー3", "プレイヤー4"],
  presetIndex: 1,
  custom: null,
  speed: 900,
};
try {
  const saved = JSON.parse(localStorage.getItem("breadGoSetup") || "null");
  if (saved) setup = Object.assign(setup, saved);
} catch (e) {}
function saveSetup() { try { localStorage.setItem("breadGoSetup", JSON.stringify(setup)); } catch (e) {} }

let G = null; // ゲーム状態
let gameSeq = 0;

function currentMenu() {
  if (setup.custom) return setup.custom;
  const p = PRESET_MENUS[setup.presetIndex];
  return { roll: p.roll, appetizers: p.appetizers.slice(), specials: p.specials.slice(), dessert: p.dessert, name: p.name };
}
function menuTypes(menu) {
  return ["nigiri", menu.roll, ...menu.appetizers, ...menu.specials, menu.dessert];
}

// カード描画
function cardImgSrc(card) {
  const e = eff(card);
  if (e.type === "nigiri") {
    const v = NIGIRI_VARIANTS.find(v => v.variant === e.variant);
    return GRAVE + encodeURIComponent(v.img);
  }
  if (e.type === "maki") return GRAVE + encodeURIComponent(`pudding ${e.icons}.png`);
  if (e.type === "temaki") return GRAVE + encodeURIComponent("baked pudding 0.png");
  if (e.type === "uramaki") return GRAVE + encodeURIComponent("macha pudding 0.png");
  if (e.type === "dumpling") return GRAVE + encodeURIComponent("macaron.png");
  if (e.type === "wasabi") return GRAVE + encodeURIComponent("butter.png");
  return null;
}
function cardHTML(card, opts = {}) {
  const e = eff(card);
  const info = CARD_TYPES[e.type];
  const classes = ["card", opts.size || "", opts.selected ? "selected" : "", opts.clickable ? "clickable" : ""].join(" ");
  const attrs = opts.attrs || "";
  if (card.flipped) {
    return `<div class="${classes} card-back" ${attrs} title="お持ち帰り（2点）"><div class="back-mark">🍞</div><div class="back-name">Bread Go!</div><div class="badge">2点</div></div>`;
  }
  const badges = [];
  if (card.isCopy || card.copyOf) badges.push(`<div class="badge copy">⭐コピー</div>`);
  if (card.onWasabi) badges.push(`<div class="badge butter">🧈×3</div>`);
  if (e.type === "uramaki") badges.push(`<div class="badge icons">${e.icons}個</div>`);
  // 墓地の絵は「2nd 4」と書いてあるが、本家準拠で2番目は3点
  if (e.type === "maki") badges.push(`<div class="badge icons">最多6／2番目3</div>`);
  if (e.type === "wasabi") badges.push(`<div class="badge icons">次のパン×3</div>`);
  if (e.order) badges.push(`<div class="order-num" title="処理順">${e.order % 10}</div>`);
  if (info.cat === "dessert") badges.push(`<div class="dessert-mark" title="デザート：ゲーム終了時に得点">🧁</div>`);
  const img = cardImgSrc(card);
  if (img) {
    return `<div class="${classes} card-img" ${attrs} title="${esc(cardLabel(card))}：${esc(info.desc)}">
      <img src="${img}" alt="${esc(cardLabel(card))}" draggable="false">${badges.join("")}
      <div class="card-caption">${esc(cardLabel(card))}</div></div>`;
  }
  let icon = info.emoji;
  if (e.type === "onigiri") {
    const s = ONIGIRI_SHAPES.find(s => s.shape === e.shape);
    icon = `<span class="shape-mark">${s.mark}</span>`;
  }
  let topIcons = "";
  if (e.type === "fruit") topIcons = `<div class="top-icons">${e.fruits.map(f => FRUITS.find(x => x.fruit === f).mark).join("")}</div>`;
  return `<div class="${classes} card-gen" style="--card-color:${info.color}" ${attrs} title="${esc(cardLabel(card))}：${esc(info.desc)}">
    ${topIcons}<div class="gen-emoji">${icon}</div>
    <div class="gen-band"><div class="gen-name">${esc(info.name)}</div><div class="gen-short">${esc(info.short)}</div></div>
    ${badges.join("")}</div>`;
}
function miniCardHTML(card) { return cardHTML(card, { size: "mini" }); }

// ---------- 準備画面 ----------
function renderSetup() {
  $("#setup").style.display = "";
  $("#game").style.display = "none";
  const menu = currentMenu();
  const seatHTML = setup.seats.map((isCpu, i) => `
    <div class="seat ${isCpu ? "cpu" : "human"}" style="--seat-color:${PLAYER_COLORS[i]}">
      <div class="seat-head"><span class="seat-dot"></span>${i + 1}番席</div>
      <input class="seat-name" data-seat="${i}" value="${esc(isCpu ? CPU_NAMES[i] : setup.names[i])}" ${isCpu ? "disabled" : ""} maxlength="12">
      <div class="seat-toggle">
        <button data-seat-toggle="${i}" data-cpu="0" class="${!isCpu ? "on" : ""}">空席<br><small>プレイヤー</small></button>
        <button data-seat-toggle="${i}" data-cpu="1" class="${isCpu ? "on" : ""}">CPU</button>
      </div>
    </div>`).join("");
  const presetHTML = PRESET_MENUS.map((p, i) => `
    <button class="preset ${!setup.custom && setup.presetIndex === i ? "on" : ""}" data-preset="${i}">
      <b>${esc(p.name)}</b><small>${esc(p.orig)}</small>
      <span>${menuTypes(p).map(t => CARD_TYPES[t].name).join("・")}</span>
    </button>`).join("");
  const customHTML = CATEGORIES.map(cat => {
    const types = Object.keys(CARD_TYPES).filter(t => CARD_TYPES[t].cat === cat.id);
    const chosen = cat.id === "roll" ? [menu.roll] : cat.id === "appetizer" ? menu.appetizers : cat.id === "special" ? menu.specials : [menu.dessert];
    return `<div class="custom-cat"><h4>${cat.label}（${cat.need}種）</h4><div class="custom-types">
      ${types.map(t => `<button class="type-chip ${chosen.includes(t) ? "on" : ""}" data-custom-cat="${cat.id}" data-custom-type="${t}" title="${esc(CARD_TYPES[t].desc)}">${CARD_TYPES[t].emoji} ${CARD_TYPES[t].name}<small>${CARD_TYPES[t].orig}</small></button>`).join("")}
    </div></div>`;
  }).join("");
  $("#setup").innerHTML = `
    <h1>🍞 マルナゲット工房</h1>
    <p class="subtitle">〜Bread Go Party!〜　パン屋さん版カードドラフト（4人・3ラウンド）</p>
    <section class="panel">
      <h2>席の準備</h2>
      <p class="hint">何もしなければ全席「空席」＝プレイヤーが順番に操作します。CPUにしたい席だけ切り替えてください。4人ともCPUで観戦もできます。</p>
      <div class="seats">${seatHTML}</div>
      <div class="seat-quick">
        <button id="all-human">全員プレイヤー</button>
        <button id="all-cpu">全員CPU（観戦）</button>
        <button id="solo">自分＋CPU×3</button>
      </div>
    </section>
    <section class="panel">
      <h2>メニュー選び</h2>
      <p class="hint">パンは必ず入ります。プリン類1種・サイド3種・スペシャル2種・デザート1種を選ぶのが本家の方式です。下のチップを触ると自由メニューになります。</p>
      <div class="presets">${presetHTML}</div>
      <div class="custom-menu">${customHTML}</div>
      <div class="seat-quick">
        <button id="random-menu">🎲 ランダムメニュー</button>
        <span class="current-menu">いまのメニュー：<b>${esc(menu.name || "自由メニュー")}</b>（${menuTypes(menu).map(t => CARD_TYPES[t].name).join("・")}）</span>
      </div>
    </section>
    <section class="panel options">
      <label>CPUの速さ
        <select id="speed">
          <option value="1400" ${setup.speed === 1400 ? "selected" : ""}>ゆっくり</option>
          <option value="900" ${setup.speed === 900 ? "selected" : ""}>ふつう</option>
          <option value="350" ${setup.speed === 350 ? "selected" : ""}>はやい</option>
          <option value="60" ${setup.speed === 60 ? "selected" : ""}>爆速</option>
        </select>
      </label>
      <button id="sound-toggle">${Sound.enabled ? "🔊 音あり" : "🔇 音なし"}</button>
      <button id="bgm-toggle">${Sound.bgmOn ? "🎵 BGM停止" : "🎵 BGM"}</button>
      <button id="rules-open">📖 ルール</button>
    </section>
    <button id="start" class="start-btn">開店する！</button>
  `;
  document.querySelectorAll("[data-seat-toggle]").forEach(b => b.onclick = () => {
    setup.seats[+b.dataset.seatToggle] = b.dataset.cpu === "1";
    saveSetup(); Sound.pick(); renderSetup();
  });
  document.querySelectorAll(".seat-name").forEach(inp => inp.onchange = () => {
    setup.names[+inp.dataset.seat] = inp.value.trim() || `プレイヤー${+inp.dataset.seat + 1}`;
    saveSetup();
  });
  $("#all-human").onclick = () => { setup.seats = [false, false, false, false]; saveSetup(); renderSetup(); };
  $("#all-cpu").onclick = () => { setup.seats = [true, true, true, true]; saveSetup(); renderSetup(); };
  $("#solo").onclick = () => { setup.seats = [false, true, true, true]; saveSetup(); renderSetup(); };
  document.querySelectorAll("[data-preset]").forEach(b => b.onclick = () => {
    setup.presetIndex = +b.dataset.preset; setup.custom = null; saveSetup(); Sound.pick(); renderSetup();
  });
  document.querySelectorAll("[data-custom-type]").forEach(b => b.onclick = () => {
    const cat = b.dataset.customCat, type = b.dataset.customType;
    const m = currentMenu();
    const custom = { roll: m.roll, appetizers: m.appetizers.slice(), specials: m.specials.slice(), dessert: m.dessert, name: "自由メニュー" };
    if (cat === "roll") custom.roll = type;
    else if (cat === "dessert") custom.dessert = type;
    else {
      const list = cat === "appetizer" ? custom.appetizers : custom.specials;
      const need = cat === "appetizer" ? 3 : 2;
      const idx = list.indexOf(type);
      if (idx >= 0) { if (list.length > 1) list.splice(idx, 1); }
      else { list.push(type); if (list.length > need) list.shift(); }
      if (list.length !== need) { /* 足りない間はそのまま表示し、開始時に補う */ }
    }
    setup.custom = custom; saveSetup(); Sound.pick(); renderSetup();
  });
  $("#random-menu").onclick = () => {
    const pickN = (cat, n) => shuffle(Object.keys(CARD_TYPES).filter(t => CARD_TYPES[t].cat === cat)).slice(0, n);
    setup.custom = {
      roll: pickN("roll", 1)[0], appetizers: pickN("appetizer", 3),
      specials: pickN("special", 2), dessert: pickN("dessert", 1)[0], name: "ランダムメニュー",
    };
    saveSetup(); Sound.special(); renderSetup();
  };
  $("#speed").onchange = e => { setup.speed = +e.target.value; saveSetup(); };
  $("#sound-toggle").onclick = () => { Sound.enabled = !Sound.enabled; renderSetup(); };
  $("#bgm-toggle").onclick = () => { Sound.ensure(); Sound.toggleBgm(); renderSetup(); };
  $("#rules-open").onclick = showRules;
  $("#start").onclick = () => {
    const m = currentMenu();
    // 自由メニューが不足していたら補充
    const fill = (list, cat, need) => {
      const pool = Object.keys(CARD_TYPES).filter(t => CARD_TYPES[t].cat === cat && !list.includes(t));
      while (list.length < need) list.push(pool.shift());
      return list.slice(0, need);
    };
    m.appetizers = fill(m.appetizers, "appetizer", 3);
    m.specials = fill(m.specials, "special", 2);
    Sound.ensure(); Sound.fanfare();
    startGame(m);
  };
}

function showRules() {
  const rows = Object.values(CARD_TYPES).map(info =>
    `<tr><td>${info.emoji} <b>${info.name}</b><br><small>本家：${info.orig}</small></td><td>${info.desc}</td></tr>`).join("");
  showModal("📖 ルール", `
    <div class="rules">
    <p>4人で3ラウンド。各ラウンド9枚配られ、全員同時に1枚選んで公開し、残りの手札を左の人へ渡します。手札がなくなったらラウンド終了で得点計算。デザートだけ冷蔵庫に取っておき、3ラウンド終了後に得点します（同点ならデザートの枚数が多い人の勝ち）。</p>
    <p>デザートはラウンド1に5枚、ラウンド2に3枚、ラウンド3に2枚が山札に混ざります。トングとスプーンは「出した次のターン以降」に宣言して使います。特殊カードの処理順はカード右下の数字が小さい順です。</p>
    <p>背景色はカードの種類ごとに数えます（パンとバターは同じ色）。お持ち帰り袋で裏返したカードは色として数えません。</p>
    <table>${rows}</table>
    </div>`, [{ label: "閉じる", value: true }]);
}

// ---------- モーダル ----------
let modalResolve = null;
function showModal(title, bodyHTML, options) {
  return new Promise(resolve => {
    modalResolve = resolve;
    const modal = $("#modal");
    modal.style.display = "flex";
    modal.innerHTML = `<div class="modal-box">
      <h3>${title}</h3>
      <div class="modal-body">${bodyHTML}</div>
      <div class="modal-options">${options.map((o, i) =>
        o.card
          ? `<button class="modal-card-btn" data-opt="${i}">${cardHTML(o.card)}<span>${esc(o.label)}</span></button>`
          : `<button class="modal-btn ${o.primary ? "primary" : ""}" data-opt="${i}">${esc(o.label)}</button>`
      ).join("")}</div>
    </div>`;
    modal.querySelectorAll("[data-opt]").forEach(b => b.onclick = () => {
      modal.style.display = "none";
      Sound.pick();
      const r = modalResolve; modalResolve = null;
      r(options[+b.dataset.opt].value);
    });
  });
}

// ---------- ゲーム進行 ----------
function log(msg) {
  if (!G) return;
  G.log.unshift(msg);
  G.log = G.log.slice(0, 60);
  const el = $("#log");
  if (el) el.innerHTML = G.log.map(m => `<div>${m}</div>`).join("");
}
function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
async function cpuDelay() {
  while (G && G.paused) await delay(150);
  await delay(setup.speed);
}
function anyHuman() { return G.players.some(p => !p.isCpu); }

function startGame(menu) {
  gameSeq++;
  G = {
    seq: gameSeq,
    menu,
    players: setup.seats.map((isCpu, i) => ({
      name: isCpu ? CPU_NAMES[i] : (setup.names[i] || `プレイヤー${i + 1}`),
      isCpu, color: PLAYER_COLORS[i],
      hand: [], tableau: [], fridge: [], score: 0, uramakiImmediate: 0,
    })),
    round: 0, turn: 0, deck: [],
    dessertReserve: buildDessertDeck(menu.dessert),
    dessertPool: [],
    uramakiPlacesAwarded: 0,
    log: [], paused: false, phase: "準備中",
    reveal: null, selecting: null,
  };
  $("#setup").style.display = "none";
  $("#game").style.display = "";
  renderGame();
  log(`🍞 開店！ メニュー「${esc(menu.name || "自由メニュー")}」で3ラウンド勝負です。`);
  playGame(G.seq);
}

function renderGame() {
  if (!G) return;
  const menuTiles = menuTypes(G.menu).map(t => {
    const info = CARD_TYPES[t];
    return `<span class="menu-tile" style="--card-color:${info.color}" title="${esc(info.desc)}">${info.emoji} ${info.name}<small>${info.short}</small></span>`;
  }).join("");
  const playersHTML = G.players.map((p, i) => {
    const groups = {};
    for (const c of p.tableau) {
      const key = c.flipped ? "flipped" : effType(c);
      (groups[key] = groups[key] || []).push(c);
    }
    const tableauHTML = Object.values(groups).map(cards =>
      `<span class="tableau-group">${cards.map(miniCardHTML).join("")}</span>`).join("");
    const fridgeHTML = p.fridge.length
      ? `<span class="fridge" title="冷蔵庫のデザート">🧁×${p.fridge.length}</span>` : "";
    const revealCard = G.reveal && G.reveal[i] ? `<div class="reveal-slot">${cardHTML(G.reveal[i], { size: "mini" })}</div>` : "";
    return `<section class="player ${G.selecting === i ? "active" : ""}" style="--seat-color:${p.color}">
      <header>
        <span class="seat-dot"></span><b>${esc(p.name)}</b>
        <span class="kind">${p.isCpu ? "CPU" : "プレイヤー"}</span>
        <span class="score">${p.score}点</span>${fridgeHTML}
        <span class="hand-count">手札${p.hand.length}枚</span>
      </header>
      <div class="tableau">${tableauHTML || '<span class="empty">まだ何も出ていません</span>'}${revealCard}</div>
    </section>`;
  }).join("");
  $("#game").innerHTML = `
    <div class="game-head">
      <h1>🍞 マルナゲット工房</h1>
      <div class="phase">ラウンド ${Math.max(G.round, 1)} / 3　・　${esc(G.phase)}</div>
      <div class="game-tools">
        ${anyHuman() ? "" : `<button id="pause-btn">${G.paused ? "▶ 再開" : "⏸ 一時停止"}</button>`}
        <button id="sound-btn">${Sound.enabled ? "🔊" : "🔇"}</button>
        <button id="bgm-btn">${Sound.bgmOn ? "🎵停止" : "🎵BGM"}</button>
        <button id="rules-btn">📖</button>
        <button id="quit-btn">準備に戻る</button>
      </div>
    </div>
    <div class="menu-tiles">${menuTiles}</div>
    <div class="players">${playersHTML}</div>
    <div id="action-area"></div>
    <div class="log-wrap"><h3>工房日誌</h3><div id="log">${G.log.map(m => `<div>${m}</div>`).join("")}</div></div>
  `;
  const pauseBtn = $("#pause-btn");
  if (pauseBtn) pauseBtn.onclick = () => { G.paused = !G.paused; renderGame(); };
  $("#sound-btn").onclick = () => { Sound.enabled = !Sound.enabled; renderGame(); };
  $("#bgm-btn").onclick = () => { Sound.ensure(); Sound.toggleBgm(); renderGame(); };
  $("#rules-btn").onclick = showRules;
  $("#quit-btn").onclick = async () => {
    const ok = await showModal("準備に戻りますか？", "<p>いまの対戦は終了します。</p>",
      [{ label: "戻る", value: true, primary: true }, { label: "続ける", value: false }]);
    if (ok) { gameSeq++; G = null; $("#modal").style.display = "none"; renderSetup(); }
  };
}

async function playGame(seq) {
  const alive = () => G && G.seq === seq;
  for (let round = 1; round <= 3; round++) {
    if (!alive()) return;
    setupRound(round);
    while (alive() && G.players[0].hand.length > 0) {
      await playTurn(seq);
    }
    if (!alive()) return;
    await endRound(seq, round);
  }
  if (!alive()) return;
  await endGame(seq);
}

function setupRound(round) {
  G.round = round;
  G.turn = 0;
  G.uramakiPlacesAwarded = 0;
  G.reveal = null;
  const dessertAdd = [5, 3, 2][round - 1];
  for (let i = 0; i < dessertAdd && G.dessertReserve.length; i++)
    G.dessertPool.push(G.dessertReserve.pop());
  const deck = shuffle(buildNonDessertDeck(G.menu).concat(G.dessertPool));
  G.dessertPool = [];
  for (const p of G.players) {
    p.hand = deck.splice(0, 9);
    p.tableau = [];
    p.uramakiImmediate = 0;
  }
  G.deck = deck;
  G.phase = `ラウンド${round}開始（デザート${dessertAdd}枚入り）`;
  log(`🌅 ラウンド${round}開始。デザートを${dessertAdd}枚混ぜて、9枚ずつ配りました。`);
  renderGame();
}

// 人間のカード選択
function humanSelect(playerIdx) {
  return new Promise(resolve => {
    const p = G.players[playerIdx];
    let selectedId = null;
    let targetId = null;
    const bonusCards = p.tableau.filter(c => !c.flipped && c.playedTurn < G.turn && ["chopsticks", "spoon"].includes(effType(c)));
    const declared = new Set();
    const render = () => {
      G.selecting = playerIdx;
      renderGame();
      const selected = p.hand.find(c => c.id === selectedId);
      const needTarget = selected && effType(selected) === "specialOrder" && p.tableau.some(c => !c.flipped);
      const area = $("#action-area");
      area.innerHTML = `
        <section class="action panel" style="--seat-color:${p.color}">
          <h2><span class="seat-dot"></span>${esc(p.name)} の番です</h2>
          <p class="hint">手札から1枚選んでください。全員が選んだら同時に公開します。手札は左の人へ回ります。</p>
          <div class="hand">${p.hand.map(c =>
            cardHTML(c, { clickable: true, selected: c.id === selectedId, attrs: `data-hand-card="${c.id}"` })).join("")}</div>
          ${bonusCards.length ? `<div class="bonus-declare">
            ${bonusCards.map(c => `<label><input type="checkbox" data-bonus="${c.id}" ${declared.has(c.id) ? "checked" : ""}>
              ${CARD_TYPES[effType(c)].emoji} ${CARD_TYPES[effType(c)].name}を使うと宣言する</label>`).join("")}
          </div>` : ""}
          ${needTarget ? `<div class="target-select"><p>⭐ 特別注文：コピーする自分のカードを選んでください</p>
            <div class="hand small">${p.tableau.filter(c => !c.flipped).map(c =>
              cardHTML(c, { size: "mini", clickable: true, selected: c.id === targetId, attrs: `data-target-card="${c.id}"` })).join("")}</div></div>` : ""}
          ${selected && effType(selected) === "specialOrder" && !needTarget ? `<p class="warn">コピー先がまだないので、特別注文は捨て札になります。</p>` : ""}
          <button id="confirm-pick" class="start-btn" ${selected && (!needTarget || targetId) ? "" : "disabled"}>
            ${selected ? `「${esc(cardLabel(selected))}」を出す` : "カードを選んでください"}</button>
        </section>`;
      area.querySelectorAll("[data-hand-card]").forEach(el => el.onclick = () => {
        selectedId = +el.dataset.handCard; targetId = null; Sound.pick(); render();
      });
      area.querySelectorAll("[data-target-card]").forEach(el => el.onclick = () => {
        targetId = +el.dataset.targetCard; Sound.pick(); render();
      });
      area.querySelectorAll("[data-bonus]").forEach(el => el.onchange = () => {
        const id = +el.dataset.bonus;
        el.checked ? declared.add(id) : declared.delete(id);
      });
      const btn = $("#confirm-pick");
      if (btn) btn.onclick = () => {
        G.selecting = null;
        resolve({ cardId: selectedId, targetId, bonusIds: [...declared] });
      };
    };
    render();
  });
}

async function gateScreen(playerIdx) {
  const p = G.players[playerIdx];
  G.phase = `${p.name} の番`;
  renderGame();
  $("#action-area").innerHTML = `
    <section class="action panel gate" style="--seat-color:${p.color}">
      <h2>次は <span class="seat-dot"></span>${esc(p.name)} の番です</h2>
      <p>画面を渡してから押してください（手札が見えないようにするためです）。</p>
      <button id="gate-btn" class="start-btn">${esc(p.name)} の手札を見る</button>
    </section>`;
  await new Promise(r => { $("#gate-btn").onclick = () => { Sound.pick(); r(); }; });
}

function cpuSelect(playerIdx) {
  const p = G.players[playerIdx];
  const card = cpuChooseCard(G, playerIdx, p.hand);
  let targetId = null;
  if (effType(card) === "specialOrder" && p.tableau.some(c => !c.flipped)) {
    const targets = p.tableau.filter(c => !c.flipped);
    targetId = targets.reduce((best, c) =>
      cpuCardValueShallow(G, playerIdx, c) > cpuCardValueShallow(G, playerIdx, best) ? c : best, targets[0]).id;
  }
  const bonusIds = [];
  for (const c of p.tableau.filter(c => !c.flipped && c.playedTurn < G.turn)) {
    const t = effType(c);
    if (t === "chopsticks" && p.hand.length > 2) {
      const rest = p.hand.filter(h => h.id !== card.id);
      const bestVal = Math.max(...rest.map(h => cpuCardValue(G, playerIdx, h)));
      if (bestVal >= 3.2 || p.hand.length <= 3) bonusIds.push(c.id);
    }
    if (t === "spoon" && p.hand.length > 1 && p.hand.length <= 6) bonusIds.push(c.id);
  }
  return { cardId: card.id, targetId, bonusIds };
}

function placeCard(playerIdx, card, playedThisTurn) {
  const p = G.players[playerIdx];
  card.playedTurn = G.turn;
  // パンは空いているバターの上に必ず乗る
  if (effType(card) === "nigiri" && !card.onWasabi) {
    const butter = p.tableau.find(c => effType(c) === "wasabi" && !c.flipped && !c.hasNigiri);
    if (butter) {
      butter.hasNigiri = true;
      card.onWasabi = true;
      log(`🧈 ${esc(p.name)} の${esc(cardLabel(card))}がバターに乗って3倍！`);
    }
  }
  p.tableau.push(card);
  playedThisTurn.push({ playerIdx, card });
}

async function playTurn(seq) {
  const alive = () => G && G.seq === seq;
  G.turn++;
  G.reveal = null;
  G.phase = `ターン${G.turn}：カード選択中`;
  renderGame();
  const humanCount = G.players.filter(p => !p.isCpu).length;
  const picks = [];
  for (let i = 0; i < 4; i++) {
    if (!alive()) return;
    const p = G.players[i];
    if (p.isCpu) {
      picks[i] = cpuSelect(i);
    } else {
      if (humanCount >= 2) await gateScreen(i);
      if (!alive()) return;
      picks[i] = await humanSelect(i);
    }
  }
  if (!alive()) return;
  // 同時公開
  const playedThisTurn = [];
  const actions = []; // {order, kind, playerIdx, card, targetId}
  G.reveal = picks.map((pick, i) => {
    const p = G.players[i];
    const idx = p.hand.findIndex(c => c.id === pick.cardId);
    return p.hand.splice(idx, 1)[0];
  });
  G.phase = `ターン${G.turn}：公開！`;
  renderGame();
  $("#action-area").innerHTML = `<section class="action panel"><h2>公開！</h2>
    <div class="reveal-row">${G.reveal.map((c, i) =>
      `<div class="reveal-cell" style="--seat-color:${G.players[i].color}"><span class="seat-dot"></span>${esc(G.players[i].name)}${cardHTML(c)}</div>`).join("")}</div></section>`;
  Sound.reveal();
  log(`👀 ターン${G.turn}公開：` + G.reveal.map((c, i) => `${esc(G.players[i].name)}「${esc(cardLabel(c))}」`).join("、"));
  await cpuDelay();
  if (!alive()) return;

  G.reveal.forEach((card, i) => {
    placeCard(i, card, playedThisTurn);
    const t = effType(card);
    if (["menu", "takeout", "specialOrder"].includes(t))
      actions.push({ order: card.order || 99, kind: t, playerIdx: i, card, targetId: picks[i].targetId });
    for (const bonusId of picks[i].bonusIds) {
      const bonusCard = G.players[i].tableau.find(c => c.id === bonusId);
      if (bonusCard) actions.push({ order: eff(bonusCard).order || 99, kind: effType(bonusCard), playerIdx: i, card: bonusCard });
    }
  });
  G.reveal = null;
  renderGame();

  while (actions.length && alive()) {
    actions.sort((a, b) => a.order - b.order);
    const action = actions.shift();
    await resolveAction(seq, action, actions, playedThisTurn);
    renderGame();
  }
  if (!alive()) return;

  // コーンポタージュ（味噌汁）：同じターンに複数出たら全部捨て札
  const misos = playedThisTurn.filter(x => effType(x.card) === "miso" && G.players[x.playerIdx].tableau.includes(x.card));
  if (misos.length > 1) {
    for (const m of misos) {
      const p = G.players[m.playerIdx];
      p.tableau = p.tableau.filter(c => c !== m.card);
    }
    log(`🌽 コーンポタージュが${misos.length}枚かぶったので、全部捨て札になりました。`);
    Sound.bad();
    renderGame();
    await cpuDelay();
  }

  // 抹茶プリン（裏巻き）10個レース
  await checkUramaki(seq);
  if (!alive()) return;

  // 手札を左へ
  const hands = G.players.map(p => p.hand);
  G.players.forEach((p, i) => { p.hand = hands[(i + 3) % 4]; });
  G.phase = `ターン${G.turn}終了：手札を左へ`;
  renderGame();
  if (!anyHuman()) await cpuDelay();
}

async function chooseCardFor(playerIdx, title, cards, bodyText) {
  const p = G.players[playerIdx];
  if (p.isCpu) {
    await cpuDelay();
    return cpuChooseCard(G, playerIdx, cards);
  }
  const id = await showModal(title, `<p>${bodyText}</p>`,
    cards.map(c => ({ label: cardLabel(c), value: c.id, card: c })));
  return cards.find(c => c.id === id);
}

async function resolveAction(seq, action, actions, playedThisTurn) {
  const p = G.players[action.playerIdx];
  const enqueueIfSpecial = (playerIdx, card, targetId) => {
    const t = effType(card);
    if (["menu", "takeout", "specialOrder"].includes(t))
      actions.push({ order: card.order || 99, kind: t, playerIdx, card, targetId });
  };

  if (action.kind === "chopsticks") {
    const tong = action.card;
    if (!p.tableau.includes(tong)) return;
    if (p.hand.length === 0) { log(`🥢 ${esc(p.name)} のトングは手札がなくて使えませんでした。`); return; }
    log(`🥢 ${esc(p.name)}「トング！」もう1枚出します。`);
    Sound.special();
    const extra = await chooseCardFor(action.playerIdx, `🥢 ${p.name}：トング`, p.hand, "手札からもう1枚選んでください。トングは手札に戻ります。");
    p.hand = p.hand.filter(c => c !== extra);
    p.tableau = p.tableau.filter(c => c !== tong);
    p.hand.push(tong);
    let targetId = null;
    if (effType(extra) === "specialOrder") targetId = await askCopyTarget(action.playerIdx);
    placeCard(action.playerIdx, extra, playedThisTurn);
    log(`🥢 ${esc(p.name)} は「${esc(cardLabel(extra))}」も出しました。`);
    enqueueIfSpecial(action.playerIdx, extra, targetId);
  }
  else if (action.kind === "spoon") {
    const spoon = action.card;
    if (!p.tableau.includes(spoon)) return;
    const named = await askSpoonName(action.playerIdx);
    log(`🥄 ${esc(p.name)}「スプーン！ ${esc(named.label)}ください！」`);
    Sound.special();
    let found = null;
    for (let step = 1; step <= 3 && !found; step++) {
      const victimIdx = (action.playerIdx + step) % 4;
      const victim = G.players[victimIdx];
      const matches = victim.hand.filter(c => named.match(c));
      if (matches.length) found = { victimIdx, matches };
    }
    p.tableau = p.tableau.filter(c => c !== spoon);
    if (!found) {
      log(`🥄 誰も持っていなかったので、スプーンは捨て札になりました。`);
      Sound.bad();
      return;
    }
    const victim = G.players[found.victimIdx];
    let taken;
    if (found.matches.length === 1) taken = found.matches[0];
    else if (victim.isCpu) {
      taken = found.matches.reduce((worst, c) =>
        cpuCardValue(G, found.victimIdx, c) < cpuCardValue(G, found.victimIdx, worst) ? c : worst, found.matches[0]);
    } else {
      const id = await showModal(`🥄 ${victim.name}：渡すカードを選んでください`,
        `<p>${esc(p.name)} が「${esc(named.label)}」を指定しました。手札にある該当カードから1枚渡します。代わりにスプーンが手札に入ります。</p>`,
        found.matches.map(c => ({ label: cardLabel(c), value: c.id, card: c })));
      taken = found.matches.find(c => c.id === id);
    }
    victim.hand = victim.hand.filter(c => c !== taken);
    victim.hand.push(spoon);
    let targetId = null;
    if (effType(taken) === "specialOrder") targetId = await askCopyTarget(action.playerIdx);
    placeCard(action.playerIdx, taken, playedThisTurn);
    log(`🥄 ${esc(victim.name)} から「${esc(cardLabel(taken))}」をもらって出しました。スプーンは${esc(victim.name)}の手札へ。`);
    enqueueIfSpecial(action.playerIdx, taken, targetId);
  }
  else if (action.kind === "menu") {
    const menuCard = action.card;
    if (!p.tableau.includes(menuCard)) return;
    const drawn = G.deck.splice(0, Math.min(4, G.deck.length));
    const choices = drawn.filter(c => effType(c) !== "menu");
    p.tableau = p.tableau.filter(c => c !== menuCard);
    if (!choices.length) {
      G.deck.push(...drawn); shuffle(G.deck);
      log(`📋 ${esc(p.name)} のメニュー表：出せるカードがなかったので何も起きませんでした。`);
      return;
    }
    log(`📋 ${esc(p.name)} がメニュー表で山札から${drawn.length}枚見ています。`);
    Sound.special();
    const chosen = await chooseCardFor(action.playerIdx, `📋 ${p.name}：メニュー表`, choices,
      "山札から見たカードです。1枚選んで即出してください（残りは山札に戻ります）。");
    G.deck.push(...drawn.filter(c => c !== chosen));
    shuffle(G.deck);
    let targetId = null;
    if (effType(chosen) === "specialOrder") targetId = await askCopyTarget(action.playerIdx);
    placeCard(action.playerIdx, chosen, playedThisTurn);
    log(`📋 ${esc(p.name)} は「${esc(cardLabel(chosen))}」を注文しました。`);
    enqueueIfSpecial(action.playerIdx, chosen, targetId);
  }
  else if (action.kind === "takeout") {
    const bag = action.card;
    if (!p.tableau.includes(bag)) return;
    const candidates = p.tableau.filter(c => c !== bag && !c.flipped && c.playedTurn < G.turn);
    p.tableau = p.tableau.filter(c => c !== bag);
    if (!candidates.length) {
      log(`🛍️ ${esc(p.name)} のお持ち帰り袋：裏返せるカードがありませんでした。`);
      return;
    }
    let toFlip = [];
    if (p.isCpu) {
      await cpuDelay();
      toFlip = candidates.filter(c => {
        const t = effType(c);
        if (t === "tempura") return countBy(p.tableau.filter(x => !x.flipped), "tempura") % 2 === 1;
        if (t === "sashimi") return countBy(p.tableau.filter(x => !x.flipped), "sashimi") % 3 !== 0;
        if (t === "eel") return countBy(p.tableau.filter(x => !x.flipped), "eel") === 1;
        if (t === "tofu") return countBy(p.tableau.filter(x => !x.flipped), "tofu") >= 3;
        if (t === "wasabi") return !c.hasNigiri && p.hand.length <= 2;
        if (t === "chopsticks" || t === "spoon") return p.hand.length <= 1;
        return false;
      });
      // 裏返しすぎ防止：セットを壊す分は戻す（簡易）
      toFlip = toFlip.slice(0, 3);
    } else {
      toFlip = await askTakeoutFlip(action.playerIdx, candidates);
    }
    for (const c of toFlip) c.flipped = true;
    if (toFlip.length) {
      log(`🛍️ ${esc(p.name)} は${toFlip.length}枚お持ち帰りにしました（1枚2点）。`);
      Sound.special();
    } else {
      log(`🛍️ ${esc(p.name)} は何もお持ち帰りしませんでした。`);
    }
  }
  else if (action.kind === "specialOrder") {
    const orderCard = action.card;
    if (!p.tableau.includes(orderCard)) return;
    const target = p.tableau.find(c => c.id === action.targetId && c !== orderCard);
    if (!target) {
      p.tableau = p.tableau.filter(c => c !== orderCard);
      log(`⭐ ${esc(p.name)} の特別注文はコピー先がなく、捨て札になりました。`);
      return;
    }
    const te = eff(target);
    orderCard.copyOf = {
      type: te.type, variant: te.variant, points: te.points, icons: te.icons,
      shape: te.shape, fruits: te.fruits ? te.fruits.slice() : undefined, order: te.order,
    };
    orderCard.flipped = !!target.flipped;
    // コピーしたパン：元がバター上でもコピーは乗っていない。空きバターがあれば乗る
    orderCard.onWasabi = false;
    if (te.type === "nigiri") {
      const butter = p.tableau.find(c => c !== orderCard && effType(c) === "wasabi" && !c.flipped && !c.hasNigiri);
      if (butter) { butter.hasNigiri = true; orderCard.onWasabi = true; }
    }
    if (te.type === "wasabi") orderCard.hasNigiri = false;
    log(`⭐ ${esc(p.name)} の特別注文は「${esc(cardLabel(orderCard))}」のコピーになりました。`);
    Sound.special();
  }
}

async function askCopyTarget(playerIdx) {
  const p = G.players[playerIdx];
  const targets = p.tableau.filter(c => !c.flipped);
  if (!targets.length) return null;
  if (p.isCpu) {
    return targets.reduce((best, c) =>
      cpuCardValueShallow(G, playerIdx, c) > cpuCardValueShallow(G, playerIdx, best) ? c : best, targets[0]).id;
  }
  return showModal(`⭐ ${p.name}：特別注文`,
    "<p>コピーする自分のカードを選んでください。</p>",
    targets.map(c => ({ label: cardLabel(c), value: c.id, card: c })));
}

function spoonNameOptions() {
  const opts = [];
  for (const t of menuTypes(G.menu)) {
    opts.push({ label: CARD_TYPES[t].name, match: c => effType(c) === t });
    if (t === "nigiri") for (const v of NIGIRI_VARIANTS)
      opts.push({ label: v.name, match: c => effType(c) === "nigiri" && eff(c).variant === v.variant });
    if (t === "maki") for (const n of [1, 2, 3])
      opts.push({ label: `プリン（${n}個）`, match: c => effType(c) === "maki" && eff(c).icons === n });
    if (t === "uramaki") for (const n of [3, 4, 5])
      opts.push({ label: `抹茶プリン（${n}個）`, match: c => effType(c) === "uramaki" && eff(c).icons === n });
    if (t === "onigiri") for (const s of ONIGIRI_SHAPES)
      opts.push({ label: `かたちパン・${s.name}`, match: c => effType(c) === "onigiri" && eff(c).shape === s.shape });
  }
  return opts;
}
async function askSpoonName(playerIdx) {
  const p = G.players[playerIdx];
  const opts = spoonNameOptions();
  if (p.isCpu) {
    await cpuDelay();
    // 自分が欲しい種類を指定（手札は見ない）
    const wanted = menuTypes(G.menu)
      .map(t => ({ t, v: cpuCardValue(G, playerIdx, { id: -1, type: t, icons: 3, points: 2, variant: "shokupan", shape: "circle", fruits: ["strawberry", "orange"] }) }))
      .sort((a, b) => b.v - a.v)[0].t;
    return opts.find(o => o.label === CARD_TYPES[wanted].name);
  }
  const idx = await showModal(`🥄 ${p.name}：スプーン`,
    "<p>欲しいカードの名前を指定してください。左の人から順に手札を探します。</p>",
    opts.map((o, i) => ({ label: o.label, value: i })));
  return opts[idx];
}

function askTakeoutFlip(playerIdx, candidates) {
  return new Promise(resolve => {
    const chosen = new Set();
    const modal = $("#modal");
    const render = () => {
      modal.style.display = "flex";
      modal.innerHTML = `<div class="modal-box">
        <h3>🛍️ ${esc(G.players[playerIdx].name)}：お持ち帰り袋</h3>
        <div class="modal-body"><p>裏返すカードを選んでください（何枚でも可・1枚2点になります。選ばなければそのままです）。</p>
        <div class="hand small">${candidates.map(c =>
          cardHTML(c, { size: "mini", clickable: true, selected: chosen.has(c.id), attrs: `data-flip="${c.id}"` })).join("")}</div></div>
        <div class="modal-options"><button class="modal-btn primary" id="flip-done">${chosen.size}枚お持ち帰りする</button></div>
      </div>`;
      modal.querySelectorAll("[data-flip]").forEach(el => el.onclick = () => {
        const id = +el.dataset.flip;
        chosen.has(id) ? chosen.delete(id) : chosen.add(id);
        Sound.pick(); render();
      });
      $("#flip-done").onclick = () => {
        modal.style.display = "none";
        resolve(candidates.filter(c => chosen.has(c.id)));
      };
    };
    render();
  });
}

async function checkUramaki(seq) {
  if (G.menu.roll !== "uramaki") return;
  const icons = G.players.map(p =>
    p.tableau.filter(c => !c.flipped && effType(c) === "uramaki").reduce((s, c) => s + eff(c).icons, 0));
  const reached = icons.map((v, i) => ({ v, i })).filter(x => x.v >= 10).sort((a, b) => b.v - a.v);
  if (!reached.length) return;
  const placePts = [8, 5, 2];
  let place = G.uramakiPlacesAwarded;
  let idx = 0;
  while (idx < reached.length && place < 3) {
    const group = reached.filter(x => x.v === reached[idx].v);
    for (const x of group) {
      const p = G.players[x.i];
      p.score += placePts[place];
      p.uramakiImmediate += placePts[place];
      p.tableau = p.tableau.filter(c => !(effType(c) === "uramaki" && !c.flipped));
      log(`🍮 ${esc(p.name)} が抹茶プリン${x.v}個に到達！ ${place + 1}位で${placePts[place]}点（カードは捨て札）。`);
    }
    idx += group.length;
    place += group.length; // 同点なら次の順位は飛ばす
  }
  // 順位が尽きた到達者もカードは捨てる
  while (idx < reached.length) {
    const p = G.players[reached[idx].i];
    p.tableau = p.tableau.filter(c => !(effType(c) === "uramaki" && !c.flipped));
    log(`🍮 ${esc(p.name)} も10個に到達しましたが、順位はもうありませんでした。`);
    idx++;
  }
  G.uramakiPlacesAwarded = Math.min(place, 3);
  Sound.fanfare();
  renderGame();
  await cpuDelay();
}

function scoreTableHTML(title, perPlayerLines, totals) {
  return `<h4>${title}</h4><table class="score-table">
    <tr><th></th>${G.players.map(p => `<th style="color:${p.color}">${esc(p.name)}</th>`).join("")}</tr>
    ${perPlayerLines}
    <tr class="total-row"><td>合計</td>${totals.map(t => `<td>${t}点</td>`).join("")}</tr>
  </table>`;
}

async function endRound(seq, round) {
  const simPlayers = G.players.map(p => ({ tableau: p.tableau, uramakiImmediate: p.uramakiImmediate }));
  simPlayers._temakiInMenu = G.menu.roll === "temaki";
  simPlayers._uramakiPlacesAwarded = G.uramakiPlacesAwarded;
  const results = scoreRound(simPlayers);
  results.forEach((r, i) => { G.players[i].score += r.rest; });
  // デザートを冷蔵庫へ、裏返したデザートと山札のデザートはプールへ戻す
  for (const p of G.players) {
    for (const c of p.tableau) {
      if (CARD_TYPES[effType(c)].cat === "dessert" && !c.flipped) p.fridge.push(c);
      else if (CARD_TYPES[effType(c)].cat === "dessert" && c.flipped && !c.copyOf) G.dessertPool.push(c);
    }
    p.tableau = [];
  }
  for (const c of G.deck) if (CARD_TYPES[effType(c)].cat === "dessert") G.dessertPool.push(c);
  G.deck = [];
  G.phase = `ラウンド${round}終了`;
  renderGame();
  const labels = [...new Set(results.flatMap(r => r.lines.map(l => l[0])))];
  const rows = labels.map(label =>
    `<tr><td>${esc(label)}</td>${results.map(r => {
      const line = r.lines.find(l => l[0] === label);
      return `<td>${line ? line[1] : "−"}</td>`;
    }).join("")}</tr>`).join("");
  const body = scoreTableHTML(`ラウンド${round}の得点`, rows, results.map(r => r.total)) +
    `<p>現在の合計：${G.players.map(p => `${esc(p.name)} ${p.score}点`).join("／")}</p>` +
    (round < 3 ? `<p>デザートは冷蔵庫へ。次のラウンドへ進みます。</p>` : `<p>最後にデザートの得点を計算します。</p>`);
  log(`🧾 ラウンド${round}終了：` + G.players.map((p, i) => `${esc(p.name)} +${results[i].total}点（合計${p.score}点）`).join("、"));
  Sound.fanfare();
  if (anyHuman()) {
    await showModal(`ラウンド${round}終了`, body, [{ label: round < 3 ? "次のラウンドへ" : "デザート得点へ", value: true, primary: true }]);
  } else {
    $("#action-area").innerHTML = `<section class="action panel">${body}</section>`;
    await cpuDelay(); await cpuDelay();
  }
}

async function endGame(seq) {
  const dessertResults = scoreDesserts(G.players, G.menu.dessert);
  dessertResults.forEach((r, i) => { G.players[i].score += r.pts; });
  const maxScore = Math.max(...G.players.map(p => p.score));
  let winners = G.players.filter(p => p.score === maxScore);
  if (winners.length > 1) {
    const maxDessert = Math.max(...winners.map(p => p.fridge.length));
    winners = winners.filter(p => p.fridge.length === maxDessert);
  }
  G.phase = "ゲーム終了";
  renderGame();
  const labels = [...new Set(dessertResults.flatMap(r => r.lines.map(l => l[0])))];
  const rows = labels.map(label =>
    `<tr><td>${esc(label)}</td>${dessertResults.map(r => {
      const line = r.lines.find(l => l[0] === label);
      return `<td>${line ? line[1] : "−"}</td>`;
    }).join("")}</tr>`).join("");
  const ranking = G.players.slice().sort((a, b) => b.score - a.score || b.fridge.length - a.fridge.length);
  const body = scoreTableHTML("デザートの得点", rows, dessertResults.map(r => r.pts)) +
    `<div class="final-ranking">${ranking.map((p, i) =>
      `<div>${i + 1}位　<b style="color:${p.color}">${esc(p.name)}</b>　${p.score}点（デザート${p.fridge.length}枚）</div>`).join("")}</div>
     <p class="winner">🏆 優勝は ${winners.map(p => esc(p.name)).join(" と ")} です！</p>`;
  log(`🏆 ゲーム終了。優勝は ${winners.map(p => esc(p.name)).join(" と ")}（${maxScore}点）です！`);
  Sound.fanfare();
  const again = await showModal("🏆 ゲーム終了", body, [
    { label: "もう一回（同じ設定）", value: "again", primary: true },
    { label: "準備に戻る", value: "setup" },
  ]);
  if (!G || G.seq !== seq) return;
  if (again === "again") startGame(G.menu);
  else { G = null; renderSetup(); }
}

renderSetup();
}
