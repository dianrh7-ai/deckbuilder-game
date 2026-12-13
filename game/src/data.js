// Mochi's Card Quest — all tuning data: cards, enemies, map layout.
export const HERO = { name: "Mochi", maxHp: 60, energy: 3, handSize: 5 };

// Card definition: cost, kind for colour/icon, effect fields the engine reads.
// dmg = damage (hits = number of hits), block, heal, draw, energy gain.
export const CARDS = {
  scratch:      { name: "Scratch",       cost: 1, kind: "attack", icon: "⚔", dmg: 6,  text: "Deal 6 damage." },
  purrShield:   { name: "Purr Shield",   cost: 1, kind: "block",  icon: "⬢", block: 5, text: "Gain 5 Block." },
  pounce:       { name: "Pounce",        cost: 2, kind: "attack", icon: "⚔", dmg: 9,  text: "Deal 9 damage." },
  catnap:       { name: "Catnap",        cost: 2, kind: "block",  icon: "☾", block: 8, heal: 2, text: "Gain 8 Block. Heal 2." },
  quickPaw:     { name: "Quick Paw",     cost: 0, kind: "attack", icon: "✦", dmg: 3, draw: 1, text: "Deal 3 damage. Draw 1." },
  yarnBall:     { name: "Yarn Ball",     cost: 1, kind: "attack", icon: "◎", dmg: 4, draw: 1, text: "Deal 4 damage. Draw 1." },
  fishFeast:    { name: "Fish Feast",    cost: 1, kind: "heal",   icon: "♥", heal: 5, text: "Heal 5 HP." },
  sharpClaws:   { name: "Sharp Claws",   cost: 1, kind: "attack", icon: "⚔", dmg: 8,  text: "Deal 8 damage." },
  cardboardFort:{ name: "Cardboard Fort",cost: 2, kind: "block",  icon: "⬢", block: 12, text: "Gain 12 Block." },
  zoomies:      { name: "Zoomies",       cost: 0, kind: "skill",  icon: "≫", draw: 2, text: "Draw 2 cards." },
  hairball:     { name: "Hairball",      cost: 2, kind: "attack", icon: "●", dmg: 12, text: "Deal 12 damage." },
  milkBreak:    { name: "Milk Break",    cost: 1, kind: "skill",  icon: "⚡", energy: 1, draw: 1, text: "Gain 1 Energy. Draw 1." },
  purrfectGuard:{ name: "Purrfect Guard",cost: 1, kind: "block",  icon: "⬢", block: 7, text: "Gain 7 Block." },
  doubleScratch:{ name: "Double Scratch",cost: 2, kind: "attack", icon: "⚔⚔", dmg: 5, hits: 2, text: "Deal 5 damage twice." },
  royalTuna:    { name: "Royal Tuna",    cost: 1, kind: "heal",   icon: "♥", heal: 8, draw: 1, rare: true, text: "Heal 8 HP. Draw 1." },
  thunderPaw:   { name: "Thunder Paw",   cost: 2, kind: "attack", icon: "⚡", dmg: 10, draw: 1, rare: true, text: "Deal 10 damage. Draw 1." },
  catnipRush:   { name: "Catnip Rush",   cost: 1, kind: "power",  icon: "▲", strength: 2, text: "Gain 2 Strength. Attacks hit harder." },
  stinkEye:     { name: "Stink Eye",     cost: 1, kind: "skill",  icon: "◉", vulnerable: 2, text: "Enemy takes +50% damage for 2 turns." },
  hiss:         { name: "Hiss!",         cost: 1, kind: "skill",  icon: "≋", weak: 2, block: 3, text: "Enemy attacks −25% for 2 turns. Gain 3 Block." },
  sardineStink: { name: "Sardine Stink", cost: 1, kind: "poison", icon: "☠", poison: 4, text: "Apply 4 Poison. Ticks every enemy turn." },
  rottenTuna:   { name: "Rotten Tuna",   cost: 1, kind: "poison", icon: "☠", poison: 7, rare: true, text: "Apply 7 Poison. Ticks every enemy turn." },
};

// Potions: 3-slot belt, free to use in battle. Drop from Elite / Treasure.
export const POTIONS = {
  tunaTonic:  { name: "Tuna Tonic",  icon: "♥", heal: 10,  text: "Heal 10 HP" },
  catnipFlask:{ name: "Catnip Flask",icon: "⚡", energy: 2, text: "+2 Energy" },
  milkShield: { name: "Milk Shield", icon: "⬢", block: 10, draw: 1, text: "+10 Block, draw 1" },
};
export const POTION_POOL = ["tunaTonic", "catnipFlask", "milkShield"];

// Relics: permanent run bonuses from Treasure and Elite rooms, shown as
// chips on every screen so the build is visible at a glance.
export const RELICS = {
  luckyBell:      { name: "Lucky Bell",      icon: "♪", text: "+1 Energy on turn 1 of each battle" },
  cardboardCrown: { name: "Cardboard Crown", icon: "♛", text: "Start each battle with 6 Block" },
  fishCharm:      { name: "Fish Charm",      icon: "♥", text: "Heal 4 HP after each battle won" },
  yarnHeart:      { name: "Yarn Heart",      icon: "✦", text: "+10 Max HP, heal 10 now" },
};
export const RELIC_POOL = ["luckyBell", "cardboardCrown", "fishCharm", "yarnHeart"];

export const STARTER_DECK = [
  "scratch", "scratch", "scratch", "scratch",
  "purrShield", "purrShield", "purrShield", "purrShield",
  "pounce", "catnap",
];

// Reward pool after normal battles; treasure uses the rare pool.
export const REWARD_POOL = [
  "quickPaw", "yarnBall", "fishFeast", "sharpClaws", "cardboardFort",
  "zoomies", "hairball", "milkBreak", "purrfectGuard", "doubleScratch",
  "catnipRush", "stinkEye", "hiss", "sardineStink",
];
export const RARE_POOL = ["royalTuna", "thunderPaw", "hairball", "cardboardFort", "catnipRush", "rottenTuna"];

// Enemy intent patterns cycle in order. kind: attack | block | buff | debuff.
// attack value = damage, block value = block gained, buff value = +strength,
// debuff value = energy Mochi loses next turn (Vacuum suction).
export const ENEMIES = {
  dustBunny:   { name: "Dust Bunny",      hp: 26, color: "#b8a6c9", pattern: [
    { kind: "attack", value: 6 }, { kind: "attack", value: 8 }, { kind: "block", value: 6 } ] },
  yarnSnake:   { name: "Yarn Snake",      hp: 32, color: "#e86a92", pattern: [
    { kind: "attack", value: 7 }, { kind: "buff", value: 2 }, { kind: "attack", value: 7 } ] },
  sockGremlin: { name: "Sock Gremlin",    hp: 38, color: "#5fb878", pattern: [
    { kind: "attack", value: 9 }, { kind: "block", value: 8 }, { kind: "attack", value: 11 } ] },
  toyMouse:    { name: "Toy Mouse",       hp: 30, color: "#f2b544", pattern: [
    { kind: "attack", value: 5 }, { kind: "attack", value: 5 }, { kind: "attack", value: 10 } ] },
  grumpyTabby: { name: "Grumpy Tabby",    hp: 62, color: "#e07b39", elite: true, pattern: [
    { kind: "attack", value: 12 }, { kind: "buff", value: 3 }, { kind: "attack", value: 12 }, { kind: "block", value: 10 } ] },
  greatVacuum: { name: "The Great Vacuum", hp: 95, color: "#7d8590", boss: true, pattern: [
    { kind: "attack", value: 13 }, { kind: "debuff", value: 1 }, { kind: "attack", value: 16 },
    { kind: "block", value: 14 }, { kind: "attack", value: 13 } ] },
};

// Branching map: layers of rooms, edges connect each room to rooms ahead.
// x/y are stage coordinates (1280x720) for drawing nodes and paths.
export const MAP_NODES = [
  { id: 0, type: "battle",   enemy: "dustBunny",   layer: 0, x: 150, y: 215 },
  { id: 1, type: "battle",   enemy: "toyMouse",    layer: 0, x: 150, y: 475 },
  { id: 2, type: "battle",   enemy: "yarnSnake",   layer: 1, x: 400, y: 165 },
  { id: 3, type: "treasure", layer: 1, x: 400, y: 345 },
  { id: 4, type: "battle",   enemy: "sockGremlin", layer: 1, x: 400, y: 525 },
  { id: 5, type: "elite",    enemy: "grumpyTabby", layer: 2, x: 650, y: 215 },
  { id: 6, type: "rest",     layer: 2, x: 650, y: 475 },
  { id: 7, type: "rest",     layer: 3, x: 900, y: 215 },
  { id: 8, type: "battle",   enemy: "sockGremlin", layer: 3, x: 900, y: 475 },
  { id: 9, type: "boss",     enemy: "greatVacuum", layer: 4, x: 1130, y: 345 },
];
export const MAP_EDGES = [
  [0, 2], [0, 3], [1, 3], [1, 4],
  [2, 5], [3, 5], [3, 6], [4, 6],
  [5, 7], [6, 7], [6, 8], [5, 8],
  [7, 9], [8, 9],
];

export const NODE_LABEL = {
  battle: "BATTLE", elite: "ELITE", rest: "REST", treasure: "TREASURE", boss: "BOSS",
};
export const NODE_ICON = {
  battle: "⚔", elite: "★", rest: "☾", treasure: "◆", boss: "♛",
};
