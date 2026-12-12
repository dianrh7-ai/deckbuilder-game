// Run + battle rules. Pure state transitions; rendering lives in render.js/main.js.
import { CARDS, ENEMIES, HERO, MAP_EDGES, MAP_NODES, RARE_POOL, REWARD_POOL, STARTER_DECK } from "./data.js";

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
  d.text = describe(d);
  return d;
}
function describe(d) {
  const parts = [];
  if (d.dmg) parts.push(`Deal ${d.dmg} damage${d.hits ? " twice" : ""}.`);
  if (d.block) parts.push(`Gain ${d.block} Block.`);
  if (d.heal) parts.push(`Heal ${d.heal} HP.`);
  if (d.energy) parts.push(`Gain ${d.energy} Energy.`);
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
    stats: { rooms: 0, cardsPlayed: 0, damageDealt: 0, battlesWon: 0 },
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
    strength: 0,
    intentIndex: 0,
    heroBlock: 0,
    energy: HERO.energy,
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
  const value = step.kind === "attack" ? step.value + battle.strength : step.value;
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
  let event = "card";
  if (def.dmg) {
    const hits = def.hits || 1;
    for (let h = 0; h < hits; h++) {
      const dealt = Math.max(0, def.dmg - b.enemyBlock);
      b.enemyBlock = Math.max(0, b.enemyBlock - def.dmg);
      b.enemyHp -= dealt;
      run.stats.damageDealt += dealt;
    }
    event = "hit";
    b.message = `${def.name} hits ${b.enemyName} for ${def.dmg * hits}!`;
  }
  if (def.block) { b.heroBlock += def.block; if (!def.dmg) event = "block"; b.message = `Mochi gains ${def.block} Block.`; }
  if (def.heal) { run.hp = Math.min(run.maxHp, run.hp + def.heal); if (!def.dmg && !def.block) event = "heal"; }
  if (def.energy) b.energy += def.energy;
  if (def.draw) drawCards(run, def.draw);
  if (b.enemyHp <= 0) { b.enemyHp = 0; b.over = true; }
  return event;
}

// End player turn: discard hand, enemy acts on its intent, fresh turn begins.
// Returns "hurt" | "blocked" | "enemy" | "dead" for feedback.
export function endTurn(run) {
  const b = run.battle;
  if (!b || b.over) return null;
  b.discardPile.push(...b.hand);
  b.hand = [];
  const intent = currentIntent(b);
  b.intentIndex++;
  let event = "enemy";
  if (intent.kind === "attack") {
    const dealt = Math.max(0, intent.value - b.heroBlock);
    b.heroBlock = Math.max(0, b.heroBlock - intent.value);
    run.hp -= dealt;
    event = dealt > 0 ? "hurt" : "blocked";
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
  // New turn: block expires, energy refills, draw a fresh hand.
  b.turn++;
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
