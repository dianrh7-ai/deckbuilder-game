// Run + battle rules. Pure state transitions; rendering lives in render.js/main.js.
import { CARDS, ENEMIES, HERO, MAP_EDGES, MAP_NODES, POTIONS, POTION_POOL, RARE_POOL, RELIC_POOL, RELICS, REWARD_POOL, STARTER_DECK } from "./data.js";

// Deterministic RNG so screenshots and playtests are reproducible.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// A card instance: definition id + upgrade flag. Upgraded = +3 on its main number.
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  const d = { ...base, name: base.name + "+" };
  if (d.dmg) d.dmg += 3;
  if (d.block) d.block += 3;
  if (d.heal) d.heal += 3;
  if (d.poison) d.poison += 3;
  d.text = describe(d);
  return d;
}
function describe(d) {
  const parts = [];
  if (d.dmg) parts.push(`Deal ${d.dmg} damage${d.hits ? " twice" : ""}.`);
  if (d.block) parts.push(`Gain ${d.block} Block.`);
  if (d.heal) parts.push(`Heal ${d.heal} HP.`);
  if (d.energy) parts.push(`Gain ${d.energy} Energy.`);
  if (d.strength) parts.push(`Gain ${d.strength} Strength.`);
  if (d.vulnerable) parts.push(`Enemy takes +50% damage for ${d.vulnerable} turns.`);
  if (d.weak) parts.push(`Enemy attacks −25% for ${d.weak} turns.`);
  if (d.poison) parts.push(`Apply ${d.poison} Poison. Ticks every enemy turn.`);
  if (d.draw) parts.push(`Draw ${d.draw} card${d.draw > 1 ? "s" : ""}.`);
  return parts.join(" ");
}

export function newRun(seed) {
  return {
    rng: makeRng(seed),
    hp: HERO.maxHp,
    maxHp: HERO.maxHp,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    currentNode: -1,          // last cleared node id, -1 = at the door
    cleared: new Set(),
    stats: { rooms: 0, cardsPlayed: 0, damageDealt: 0, battlesWon: 0, bestCombo: 0, potionsUsed: 0 },
    relics: [],
    potions: ["tunaTonic"],   // 3-slot belt; Elite/Treasure drop more
    battle: null,
    rewardChoices: [],
    log: "Mochi slips into the haunted toy house...",
  };
}

// Rooms the player may enter next: layer 0 at start, else edge targets.
export function availableNodes(run) {
  if (run.currentNode < 0) return MAP_NODES.filter((n) => n.layer === 0).map((n) => n.id);
  return MAP_EDGES.filter(([a]) => a === run.currentNode).map(([, b]) => b);
}

// Grant the next unowned relic (Treasure / Elite). Returns its key or null.
export function grantRelic(run) {
  const left = RELIC_POOL.filter((k) => !run.relics.includes(k));
  if (!left.length) return null;
  const key = left[Math.floor(run.rng() * left.length)];
  run.relics.push(key);
  if (key === "yarnHeart") { run.maxHp += 10; run.hp = Math.min(run.maxHp, run.hp + 10); }
  return key;
}
export function relicDef(key) { return RELICS[key]; }

// Drop a potion into the belt (Elite / Treasure). Returns its key or null if full.
export function grantPotion(run) {
  if (run.potions.length >= 3) return null;
  const key = POTION_POOL[Math.floor(run.rng() * POTION_POOL.length)];
  run.potions.push(key);
  return key;
}
export function potionDef(key) { return POTIONS[key]; }

// Drink a potion in battle: free, no Energy cost. Returns event or null.
export function usePotion(run, index) {
  const b = run.battle;
  if (!b || b.over) return null;
  const key = run.potions[index];
  if (!key) return null;
  const def = POTIONS[key];
  run.potions.splice(index, 1);
  run.stats.potionsUsed++;
  b.floaters = [];
  let event = "heal";
  if (def.heal) {
    run.hp = Math.min(run.maxHp, run.hp + def.heal);
    b.floaters.push({ side: "hero", text: `♥ +${def.heal}`, cls: "heal" });
  }
  if (def.energy) {
    b.energy += def.energy;
    b.floaters.push({ side: "hero", text: `⚡ +${def.energy} ENERGY`, cls: "buff" });
    event = "buff";
  }
  if (def.block) {
    b.heroBlock += def.block;
    b.floaters.push({ side: "hero", text: `⬢ +${def.block}`, cls: "block" });
    event = "block";
  }
  if (def.draw) drawCards(run, def.draw);
  b.message = `Mochi drinks ${def.name}: ${def.text}!`;
  return event;
}

// Boss phase 2: The Great Vacuum below half HP goes into SUCTION OVERDRIVE.
function checkOverdrive(b) {
  if (ENEMIES[b.enemyKey].boss && !b.overdrive && b.enemyHp > 0 && b.enemyHp <= b.enemyMaxHp / 2) {
    b.overdrive = true;
    b.floaters.push({ side: "enemy", text: "⚠ SUCTION OVERDRIVE!", cls: "overdrive" });
    b.message += "  ⚠ SUCTION OVERDRIVE: Vacuum attacks +4!";
    return true;
  }
  return false;
}

export function startBattle(run, node) {
  const def = ENEMIES[node.enemy];
  const drawPile = shuffle(run.deck, run.rng);
  run.battle = {
    node,
    enemyKey: node.enemy,
    enemyName: def.name,
    enemyHp: def.hp,
    enemyMaxHp: def.hp,
    enemyBlock: 0,
    strength: 0,          // enemy strength
    heroStrength: 0,
    vulnerable: 0,        // turns enemy takes +50% damage
    weak: 0,              // turns enemy attacks deal −25%
    poison: 0,            // stacks; ticks at end of enemy turn, then −1
    overdrive: false,     // boss phase 2 below half HP: attacks +4
    combo: 0,             // cards played this turn; every 3rd refunds 1 Energy
    floaters: [],         // {side, text, cls} big numbers over the fighters
    intentIndex: 0,
    heroBlock: run.relics.includes("cardboardCrown") ? 6 : 0,
    energy: HERO.energy + (run.relics.includes("luckyBell") ? 1 : 0),
    energyPenalty: 0,
    drawPile,
    hand: [],
    discardPile: [],
    turn: 1,
    over: false,
    message: `${def.name} blocks the doorway!`,
  };
  drawCards(run, HERO.handSize);
  return run.battle;
}

export function currentIntent(battle) {
  const pattern = ENEMIES[battle.enemyKey].pattern;
  const step = pattern[battle.intentIndex % pattern.length];
  let value = step.kind === "attack" ? step.value + battle.strength + (battle.overdrive ? 4 : 0) : step.value;
  if (step.kind === "attack" && battle.weak > 0) value = Math.floor(value * 0.75);
  return { kind: step.kind, value };
}

export function drawCards(run, n) {
  const b = run.battle;
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= 10) return;
    if (b.drawPile.length === 0) {
      if (b.discardPile.length === 0) return;
      b.drawPile = shuffle(b.discardPile, run.rng);   // reshuffle discard into deck
      b.discardPile = [];
      b.message = "Discard shuffled back into the deck!";
    }
    b.hand.push(b.drawPile.pop());
  }
}

// Returns an event string for sound/feedback, or null if the play is illegal.
export function playCard(run, handIndex) {
  const b = run.battle;
  if (!b || b.over) return null;
  const inst = b.hand[handIndex];
  if (!inst) return null;
  const def = cardDef(inst);
  if (def.cost > b.energy) { b.message = "Not enough Energy!"; return "denied"; }
  b.energy -= def.cost;
  b.hand.splice(handIndex, 1);
  b.discardPile.push(inst);
  run.stats.cardsPlayed++;
  b.combo++;
  run.stats.bestCombo = Math.max(run.stats.bestCombo, b.combo);
  b.floaters = [];
  let event = "card";
  if (def.strength) {
    b.heroStrength += def.strength;
    b.floaters.push({ side: "hero", text: `▲ +${def.strength} STR`, cls: "buff" });
    b.message = `Catnip! Mochi gains ${def.strength} Strength — every attack hits harder.`;
    event = "buff";
  }
  if (def.vulnerable) {
    b.vulnerable = Math.max(b.vulnerable, def.vulnerable);
    b.floaters.push({ side: "enemy", text: "◉ VULNERABLE", cls: "debuff" });
    b.message = `${b.enemyName} is Vulnerable: +50% damage taken!`;
  }
  if (def.weak) {
    b.weak = Math.max(b.weak, def.weak);
    b.floaters.push({ side: "enemy", text: "≋ WEAK", cls: "debuff" });
    b.message = `${b.enemyName} is Weak: its attacks deal −25%.`;
  }
  if (def.poison) {
    b.poison += def.poison;
    b.floaters.push({ side: "enemy", text: `☠ POISON +${def.poison}`, cls: "poison" });
    b.message = `${def.name}! ${b.enemyName} is Poisoned (${b.poison} stacks, ticks every turn).`;
    event = "buff";
  }
  if (def.dmg) {
    const hits = def.hits || 1;
    let total = 0;
    for (let h = 0; h < hits; h++) {
      let raw = def.dmg + b.heroStrength;
      if (b.vulnerable > 0) raw = Math.floor(raw * 1.5);
      const dealt = Math.max(0, raw - b.enemyBlock);
      b.enemyBlock = Math.max(0, b.enemyBlock - raw);
      b.enemyHp -= dealt;
      run.stats.damageDealt += dealt;
      total += dealt;
    }
    event = "hit";
    b.floaters.push({ side: "enemy", text: `−${total}`, cls: "dmg" });
    b.message = `${def.name} hits ${b.enemyName} for ${total}!${b.vulnerable > 0 ? " (Vulnerable bonus!)" : ""}`;
  }
  if (def.block) {
    b.heroBlock += def.block;
    if (!def.dmg) event = "block";
    b.floaters.push({ side: "hero", text: `⬢ +${def.block}`, cls: "block" });
    if (!def.weak) b.message = `Mochi gains ${def.block} Block.`;
  }
  if (def.heal) {
    run.hp = Math.min(run.maxHp, run.hp + def.heal);
    b.floaters.push({ side: "hero", text: `♥ +${def.heal}`, cls: "heal" });
    if (!def.dmg && !def.block) event = "heal";
  }
  if (def.energy) b.energy += def.energy;
  if (def.draw) drawCards(run, def.draw);
  if (b.combo % 3 === 0) {           // combo reward: every 3rd card refunds 1
    b.energy += 1;
    b.message += `  COMBO ×${b.combo}: +1 Energy!`;
  }
  if (b.enemyHp <= 0) { b.enemyHp = 0; b.over = true; }
  else checkOverdrive(b);
  return event;
}

// End player turn: discard hand, enemy acts on its intent, fresh turn begins.
// Returns "hurt" | "blocked" | "enemy" | "dead" for feedback.
export function endTurn(run) {
  const b = run.battle;
  if (!b || b.over) return null;
  b.discardPile.push(...b.hand);
  b.hand = [];
  b.floaters = [];
  const intent = currentIntent(b);
  b.intentIndex++;
  let event = "enemy";
  if (intent.kind === "attack") {
    const dealt = Math.max(0, intent.value - b.heroBlock);
    b.heroBlock = Math.max(0, b.heroBlock - intent.value);
    run.hp -= dealt;
    event = dealt > 0 ? "hurt" : "blocked";
    b.floaters.push({ side: "hero", text: dealt > 0 ? `−${dealt}` : "⬢ BLOCKED", cls: dealt > 0 ? "dmg" : "block" });
    b.message = dealt > 0
      ? `${b.enemyName} hits Mochi for ${dealt}!`
      : `Mochi's Block stops the ${intent.value} damage!`;
  } else if (intent.kind === "block") {
    b.enemyBlock += intent.value;
    b.message = `${b.enemyName} gains ${intent.value} Block.`;
  } else if (intent.kind === "buff") {
    b.strength += intent.value;
    b.message = `${b.enemyName} grows stronger (+${intent.value} Strength)!`;
  } else if (intent.kind === "debuff") {
    b.energyPenalty = intent.value;
    b.message = `Suction! Mochi loses ${intent.value} Energy next turn!`;
  }
  if (run.hp <= 0) { run.hp = 0; b.over = true; return "dead"; }
  // Poison ticks at the end of the enemy turn, then loses 1 stack.
  if (b.poison > 0) {
    const tick = b.poison;
    b.enemyHp -= tick;
    run.stats.damageDealt += tick;
    b.floaters.push({ side: "enemy", text: `☠ −${tick} POISON`, cls: "poison" });
    b.poison = Math.max(0, b.poison - 1);
    b.message += `  ☠ Poison ticks for ${tick}!`;
    if (b.enemyHp <= 0) { b.enemyHp = 0; b.over = true; return "poisonkill"; }
    checkOverdrive(b);
  }
  // New turn: block expires, statuses tick down, energy refills, fresh hand.
  b.turn++;
  b.combo = 0;
  if (b.vulnerable > 0) b.vulnerable--;
  if (b.weak > 0) b.weak--;
  b.heroBlock = 0;
  b.enemyBlock = 0;
  b.energy = Math.max(0, HERO.energy - b.energyPenalty);
  b.energyPenalty = 0;
  drawCards(run, HERO.handSize);
  return event;
}

export function rollReward(run, rare) {
  const pool = rare ? RARE_POOL : REWARD_POOL;
  const picks = shuffle(pool, run.rng).slice(0, 3);
  run.rewardChoices = picks.map((id) => ({ id, up: false }));
  return run.rewardChoices;
}

export function clearNode(run, node) {
  run.currentNode = node.id;
  run.cleared.add(node.id);
  run.stats.rooms++;
}
