// Mochi's Card Quest — screens, input, and wiring between engine and render.
import { ENEMIES, HERO, MAP_EDGES, MAP_NODES, NODE_ICON, NODE_LABEL, POTIONS, RELICS } from "./data.js";
import {
  availableNodes, clearNode, currentIntent, endTurn, grantPotion, grantRelic, newRun,
  playCard, rollReward, startBattle, usePotion,
} from "./engine.js";
import { cardElement, drawEnemy, drawMochi, hpBar } from "./render.js";
import { sound } from "./sound.js";
import { applyShot } from "./shots.js";

const screen = document.getElementById("screen");
const runstats = document.getElementById("runstats");
const toast = document.getElementById("toast");
const muteBtn = document.getElementById("muteBtn");

const params = new URLSearchParams(location.search);
const SEED = parseInt(params.get("seed") || "20261213", 10);

let run = newRun(SEED);
let phase = "title"; // title | map | battle | reward | rest | upgrade | treasure | end
let pendingNode = null;
let pendingRelic = null;   // relic just granted, banner on the reward screen
let pendingPotion = null;  // potion just dropped, banner on the reward screen
let toastTimer = 0;

// Relic chips shown on map / battle / reward / end so the build reads fast.
function relicBar() {
  if (!run.relics.length)
    return `<div class="relicbar empty">◆ RELICS: none yet — Treasure &amp; Elite rooms grant relics</div>`;
  const chips = run.relics.map((k) =>
    `<span class="relic-chip" title="${RELICS[k].text}">${RELICS[k].icon} ${RELICS[k].name}<small>${RELICS[k].text}</small></span>`).join("");
  return `<div class="relicbar">◆ RELICS ${chips}</div>`;
}

// 3-slot potion belt. Clickable in battle (free to drink), shown on the map.
function potionBar(inBattle) {
  const slots = [0, 1, 2].map((i) => {
    const key = run.potions[i];
    if (!key) return `<span class="potion-slot empty">· EMPTY SLOT ·</span>`;
    const d = POTIONS[key];
    return `<button class="potion-slot" data-potion="${i}" ${inBattle ? "" : "disabled"}
      title="Drink in battle — free, no Energy">${d.icon} ${d.name}<small>${d.text}</small></button>`;
  }).join("");
  return `<div class="potionbar"><span class="potion-label">⚗ POTIONS</span>${slots}</div>`;
}
function topBars(inBattle) {
  return `<div class="topbars">${relicBar()}${potionBar(inBattle)}</div>`;
}
function wirePotions() {
  screen.querySelectorAll("[data-potion]").forEach((el) => {
    el.addEventListener("click", () => drinkPotion(Number(el.dataset.potion)));
  });
}
function drinkPotion(i) {
  if (phase !== "battle") return;
  sound.unlock();
  const ev = usePotion(run, i);
  if (!ev) return;
  sound[ev] ? sound[ev]() : sound.heal();
  showBattle();
}

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById("stage").style.transform = `scale(${s})`;
}
addEventListener("resize", fitStage);
fitStage();

function showToast(text) {
  toast.textContent = text;
  toast.style.opacity = "1";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.opacity = "0"; }, 1400);
}

function updateTopbar() {
  runstats.innerHTML =
    `<span class="hp">♥ HP ${run.hp} / ${run.maxHp}</span>` +
    ` &nbsp;·&nbsp; <span class="deck">DECK ${run.deck.length} CARDS</span>` +
    ` &nbsp;·&nbsp; ROOMS ${run.stats.rooms} / ${MAP_NODES.length}`;
}

muteBtn.addEventListener("click", () => {
  sound.unlock();
  muteBtn.textContent = sound.toggleMute() ? "SOUND OFF" : "SOUND ON";
});

// ------------------------------------------------------------------ title
function showTitle() {
  phase = "title";
  updateTopbar();
  screen.innerHTML = `
    <div class="title-wrap">
      <div class="title-left">
        <div class="game-title">MOCHI'S<br>CARD QUEST</div>
        <div class="game-sub">A roguelike deckbuilder in a haunted toy house</div>
        <div class="win-box">
          Cross <b>${MAP_NODES.length} rooms</b> on the map and beat
          <b>The Great Vacuum</b> at the end.<br>
          Each turn: <b>3 Energy</b>, draw <b>5 cards</b>. Watch the enemy
          <b>INTENT</b> — then play your hand!<br>
          Build your deck, stack <b>Strength / Vulnerable / ☠ Poison</b>, chain
          <b>COMBO ×3 = +1 Energy</b>, collect <b>relics</b> and drink
          <b>⚗ potions</b> from Treasure &amp; Elite rooms. Beware the boss
          below half HP: <b>SUCTION OVERDRIVE!</b>
        </div>
        <button class="bigbtn" id="startBtn">▶ START RUN</button>
        <div style="margin-top:16px;font-size:20px;font-weight:700;color:#d9ccff">
          Click cards or press 1–5 · End Turn: Space · Mute: M
        </div>
      </div>
      <div class="title-right">
        <canvas id="titleCat" width="380" height="420"></canvas>
        <div class="cap">Mochi, hero cat · HP ${HERO.maxHp}</div>
      </div>
    </div>`;
  drawMochi(document.getElementById("titleCat"));
  document.getElementById("startBtn").addEventListener("click", () => {
    sound.unlock(); sound.click();
    run = newRun(SEED);
    showMap();
  });
}

// -------------------------------------------------------------------- map
function showMap() {
  phase = "map";
  updateTopbar();
  const avail = new Set(availableNodes(run));
  const lines = MAP_EDGES.map(([a, b]) => {
    const A = MAP_NODES[a], B = MAP_NODES[b];
    const live = run.cleared.has(a) && avail.has(b);
    return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"
      stroke="${live ? "#ffd98a" : "#6a5aa8"}" stroke-width="${live ? 9 : 6}"
      stroke-dasharray="14 10" stroke-linecap="round"/>`;
  }).join("");
  const nodes = MAP_NODES.map((n) => {
    const cls = ["map-node", "t-" + n.type,
      run.cleared.has(n.id) ? "done" : avail.has(n.id) ? "avail" : "locked"].join(" ");
    const sub = n.enemy ? ENEMIES[n.enemy].name : n.type === "rest" ? "Heal / Upgrade" : "Rare card + Relic";
    const icon = run.cleared.has(n.id) ? "✓" : NODE_ICON[n.type];
    const tag = avail.has(n.id) && !run.cleared.has(n.id) ? `<span class="open-tag">OPEN</span>` : "";
    return `<button class="${cls}" data-node="${n.id}" style="left:${n.x}px;top:${n.y}px">
      ${tag}<span class="ic">${icon}</span><span class="lb">${NODE_LABEL[n.type]}</span>
      <span class="sub">${sub}</span></button>`;
  }).join("");
  screen.innerHTML = `
    <div class="map-head">
      <h2>CHOOSE YOUR NEXT ROOM</h2>
      <p>Glowing rooms are open · every path ends at The Great Vacuum</p>
      ${topBars(false)}
    </div>
    <svg class="map-svg" viewBox="0 0 1280 668">${lines}</svg>
    ${nodes}
    <div class="map-legend">⚔ <b>BATTLE</b> win a card &nbsp;·&nbsp; ★ <b>ELITE</b> rare card + relic
      &nbsp;·&nbsp; ☾ <b>REST</b> heal or upgrade &nbsp;·&nbsp; ◆ <b>TREASURE</b> rare card + relic
      &nbsp;·&nbsp; ♛ <b>BOSS</b> win the run</div>`;
  screen.querySelectorAll(".map-node.avail").forEach((el) => {
    el.addEventListener("click", () => enterNode(MAP_NODES[Number(el.dataset.node)]));
  });
}

function enterNode(node) {
  sound.unlock(); sound.click();
  pendingNode = node;
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    startBattle(run, node);
    showBattle();
  } else if (node.type === "rest") {
    showRest();
  } else if (node.type === "treasure") {
    pendingRelic = grantRelic(run);
    pendingPotion = grantPotion(run);
    rollReward(run, true);
    showReward(true);
  }
}

// ----------------------------------------------------------------- battle
const INTENT_VIEW = {
  attack: (v) => ({ icon: "⚔", label: `ATTACK ${v}`, cls: "" }),
  block: (v) => ({ icon: "⬢", label: `BLOCK ${v}`, cls: "block" }),
  buff: (v) => ({ icon: "▲", label: `BUFF +${v}`, cls: "buff" }),
  debuff: (v) => ({ icon: "◎", label: `SUCTION −${v} ENERGY`, cls: "debuff" }),
};

function showBattle() {
  phase = "battle";
  updateTopbar();
  const b = run.battle;
  const intent = currentIntent(b);
  const iv = INTENT_VIEW[intent.kind](intent.value);
  const chip = (cls, text) => `<span class="status-chip ${cls}">${text}</span>`;
  const heroChips =
    chip("block", `⬢ BLOCK ${b.heroBlock}`) +
    (b.heroStrength > 0 ? chip("buff", `▲ STRENGTH +${b.heroStrength}`) : "");
  const enemyChips =
    (b.enemyBlock > 0 ? chip("block", `⬢ BLOCK ${b.enemyBlock}`) : "") +
    (b.strength > 0 ? chip("buff", `▲ STRENGTH +${b.strength}`) : "") +
    (b.vulnerable > 0 ? chip("debuff", `◉ VULNERABLE ${b.vulnerable}`) : "") +
    (b.weak > 0 ? chip("weak", `≋ WEAK ${b.weak}`) : "") +
    (b.poison > 0 ? chip("poison", `☠ POISON ${b.poison}`) : "");
  const floaters = (side) => (b.floaters || []).filter((f) => f.side === side)
    .map((f, i) => `<div class="floater ${f.cls}" style="animation-delay:${i * 0.12}s;top:${2 - i * 16}%">${f.text}</div>`).join("");
  const pips = Array.from({ length: Math.max(3, b.energy) }, (_, i) =>
    `<span class="pip${i < b.energy ? " on" : ""}"></span>`).join("");
  screen.innerHTML = `
    <div class="room-bg"><div class="moon"></div><div class="shelf left"></div>
      <div class="shelf right"></div><div class="rug"></div></div>
    ${topBars(true)}
    <div class="battle-top">
      <div class="fighter hero">
        <div class="intent-spacer"></div>
        <div class="fname">MOCHI</div>
        <div class="portrait"><canvas id="heroCanvas" width="300" height="300"></canvas>${floaters("hero")}</div>
        ${hpBar(run.hp, run.maxHp, "hero")}
        <div class="chip-row">${heroChips}</div>
      </div>
      <div class="vs-badge">VS<div class="turn-badge">TURN ${b.turn}</div>
        <div class="combo-badge${b.combo >= 2 ? " hot" : ""}">COMBO ×${b.combo}<small>×3 = +1 ⚡</small></div>
      </div>
      <div class="fighter enemy">
        <div class="intent ${iv.cls}${b.overdrive ? " overdrive" : ""}"><span>${iv.icon}</span> INTENT: ${iv.label}${b.overdrive ? " <small>⚠ OVERDRIVE +4</small>" : ""}</div>
        <div class="fname">${ENEMIES[b.enemyKey].boss ? (b.overdrive ? "♛ GREAT VACUUM — ⚠ OVERDRIVE!" : "♛ THE GREAT VACUUM — BOSS") : b.enemyName.toUpperCase() + (ENEMIES[b.enemyKey].elite ? " ★ ELITE" : "")}</div>
        <div class="portrait"><canvas id="enemyCanvas" width="300" height="300"></canvas>${floaters("enemy")}</div>
        ${hpBar(b.enemyHp, b.enemyMaxHp, "enemy")}
        <div class="chip-row">${enemyChips || chip("none", "no status")}</div>
      </div>
    </div>
    <div class="battle-mid"><span class="battle-msg">${b.message}</span></div>
    <div class="battle-bottom">
      <div class="pile"><span class="n">${b.drawPile.length}</span><span class="t">DECK</span></div>
      <div class="energy">
        <div class="orb">${b.energy}</div><div class="pips">${pips}</div><div class="t">ENERGY</div>
      </div>
      <div class="hand" id="hand"></div>
      <button class="endturn" id="endBtn">END<br>TURN<small>Space</small></button>
      <div class="pile discard"><span class="n">${b.discardPile.length}</span><span class="t">DISCARD</span></div>
    </div>`;
  drawMochi(document.getElementById("heroCanvas"));
  drawEnemy(document.getElementById("enemyCanvas"), b.enemyKey, b.overdrive);
  wirePotions();
  const hand = document.getElementById("hand");
  b.hand.forEach((inst, i) => {
    hand.appendChild(cardElement(inst, {
      key: i + 1,
      dim: undefined, // set below once cost known
      onClick: () => playFromHand(i),
    }));
  });
  // Dim cards Mochi cannot afford right now.
  [...hand.children].forEach((el, i) => {
    const cost = Number(el.querySelector(".card-cost").textContent);
    if (cost > b.energy) el.classList.add("dim");
    el.dataset.index = i;
  });
  document.getElementById("endBtn").addEventListener("click", doEndTurn);
}

function playFromHand(i) {
  sound.unlock();
  const ev = playCard(run, i);
  if (!ev) return;
  if (ev === "denied") { sound.hurt(); showBattle(); return; }
  sound[ev] ? sound[ev]() : sound.card();
  if (run.battle.over) { onBattleWon(); return; }
  showBattle();
}

function doEndTurn() {
  sound.unlock();
  const ev = endTurn(run);
  if (!ev) return;
  if (ev === "hurt") sound.hurt(); else if (ev === "blocked") sound.block(); else sound.click();
  if (ev === "dead" || run.hp <= 0) { showEnd(false); return; }
  if (ev === "poisonkill" || run.battle.over) { onBattleWon(); return; }
  showBattle();
}

function onBattleWon() {
  const node = pendingNode;
  run.stats.battlesWon++;
  clearNode(run, node);
  if (run.relics.includes("fishCharm")) run.hp = Math.min(run.maxHp, run.hp + 4);
  pendingRelic = node.type === "elite" ? grantRelic(run) : null;
  pendingPotion = node.type === "elite" ? grantPotion(run) : null;
  sound.win();
  showToast("PURR-FECT PLAY!");
  if (node.type === "boss") { showEnd(true); return; }
  rollReward(run, node.type === "elite");
  showReward(false);
}

// ----------------------------------------------------------------- reward
function showReward(fromTreasure, relicKey) {
  if (relicKey) pendingRelic = relicKey;
  phase = fromTreasure ? "treasure" : "reward";
  updateTopbar();
  const relicBanner = pendingRelic
    ? `<div class="relic-banner">◆ RELIC GAINED: ${RELICS[pendingRelic].icon} ${RELICS[pendingRelic].name} — ${RELICS[pendingRelic].text}</div>`
    : "";
  const potionBanner = pendingPotion
    ? `<div class="relic-banner potion-banner">⚗ POTION FOUND: ${POTIONS[pendingPotion].icon} ${POTIONS[pendingPotion].name} — ${POTIONS[pendingPotion].text} (click it in battle, free!)</div>`
    : "";
  screen.innerHTML = `
    <div class="center-wrap">
      <h2>${fromTreasure ? "◆ TREASURE! ◆" : "VICTORY! CHOOSE A CARD"}</h2>
      ${relicBanner}
      ${potionBanner}
      <div class="sub">${fromTreasure ? "Pick 1 rare card for your deck" : "Add 1 card to your deck — or skip"} · Deck: ${run.deck.length} → ${run.deck.length + 1} cards</div>
      <div class="choice-row" id="choices"></div>
      <button class="skipbtn" id="skipBtn">SKIP — keep deck lean</button>
    </div>`;
  pendingRelic = null;
  pendingPotion = null;
  const row = document.getElementById("choices");
  run.rewardChoices.forEach((inst) => {
    row.appendChild(cardElement(inst, {
      big: true,
      onClick: () => {
        sound.unlock(); sound.heal();
        run.deck.push(inst);
        showToast("Card added to your deck!");
        finishRoom();
      },
    }));
  });
  document.getElementById("skipBtn").addEventListener("click", () => { sound.click(); finishRoom(); });
}

function finishRoom() {
  if (pendingNode && !run.cleared.has(pendingNode.id)) clearNode(run, pendingNode);
  showMap();
}

// ------------------------------------------------------------------- rest
function showRest() {
  phase = "rest";
  updateTopbar();
  const healAmt = Math.round(run.maxHp * 0.3);
  screen.innerHTML = `
    <div class="center-wrap">
      <h2>☾ REST ROOM ☾</h2>
      <div class="sub">Mochi curls up in a cardboard box. Choose one:</div>
      <div class="rest-row">
        <button class="rest-opt" id="healOpt">
          <div class="ic">♥</div><h3>HEAL ${healAmt} HP</h3>
          <p>Recover 30% of max HP.<br>Now: ${run.hp} / ${run.maxHp} HP</p>
        </button>
        <button class="rest-opt" id="upgradeOpt">
          <div class="ic">▲</div><h3>UPGRADE A CARD</h3>
          <p>Pick 1 card in your deck.<br>Its numbers grow by +3 forever.</p>
        </button>
      </div>
    </div>`;
  document.getElementById("healOpt").addEventListener("click", () => {
    sound.unlock(); sound.heal();
    run.hp = Math.min(run.maxHp, run.hp + healAmt);
    showToast(`Healed ${healAmt} HP!`);
    finishRoom();
  });
  document.getElementById("upgradeOpt").addEventListener("click", () => { sound.click(); showUpgrade(); });
}

function showUpgrade() {
  phase = "upgrade";
  screen.innerHTML = `
    <div class="center-wrap">
      <h2>UPGRADE WHICH CARD?</h2>
      <div class="sub">The chosen card gains +3 to its main number</div>
      <div class="upgrade-grid" id="grid"></div>
    </div>`;
  const grid = document.getElementById("grid");
  run.deck.forEach((inst, i) => {
    grid.appendChild(cardElement(inst, {
      dim: inst.up,
      onClick: () => {
        if (inst.up) return;
        sound.unlock(); sound.win();
        run.deck[i] = { id: inst.id, up: true };
        showToast("Card upgraded!");
        finishRoom();
      },
    }));
  });
}

// -------------------------------------------------------------------- end
function showEnd(won) {
  phase = "end";
  updateTopbar();
  if (won) sound.win(); else sound.lose();
  const s = run.stats;
  screen.innerHTML = `
    <div class="center-wrap">
      <h2>${won ? "♛ THE VACUUM IS DEFEATED! ♛" : "MOCHI IS TUCKERED OUT..."}</h2>
      <canvas class="end-canvas" id="endCanvas" width="300" height="300"></canvas>
      <div class="sub">${won
        ? "The toy house is quiet again. Mochi naps like a champion. Meow!"
        : "The run ends here — but every hero cat naps, then tries again."}</div>
      ${relicBar()}
      <div class="end-stats">
        <span>ROOMS<br><b>${s.rooms}</b></span>
        <span>BATTLES WON<br><b>${s.battlesWon}</b></span>
        <span>CARDS PLAYED<br><b>${s.cardsPlayed}</b></span>
        <span>DAMAGE DEALT<br><b>${s.damageDealt}</b></span>
        <span>BEST COMBO<br><b>×${s.bestCombo || 0}</b></span>
        <span>DECK SIZE<br><b>${run.deck.length}</b></span>
        <span>POTIONS DRUNK<br><b>${s.potionsUsed || 0}</b></span>
      </div>
      <button class="bigbtn" id="againBtn">↻ NEW RUN</button>
    </div>`;
  if (won) drawMochi(document.getElementById("endCanvas"));
  else drawEnemy(document.getElementById("endCanvas"), "greatVacuum");
  document.getElementById("againBtn").addEventListener("click", () => {
    sound.unlock(); sound.click();
    run = newRun(SEED + Math.floor(Math.random() * 100000));
    showMap();
  });
}

// --------------------------------------------------------------- keyboard
addEventListener("keydown", (e) => {
  if (e.key === "m" || e.key === "M") { muteBtn.click(); return; }
  if (phase === "title" && (e.key === "Enter" || e.key === " ")) {
    document.getElementById("startBtn")?.click(); return;
  }
  if (phase !== "battle") return;
  if (e.key === " " || e.key === "e" || e.key === "E" || e.key === "Enter") {
    e.preventDefault(); doEndTurn(); return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 6 && n <= 8) { drinkPotion(n - 6); return; }
  if (n >= 1 && n <= 9) playFromHand(n - 1);
});

// Exposed for the headless playtest harness (read-only state + real actions).
window.__game = {
  get phase() { return phase; },
  get run() { return run; },
  start() { document.getElementById("startBtn")?.click(); },
  enterNodeById(id) { enterNode(MAP_NODES[id]); },
};

showTitle();
applyShot(params.get("shot"), { getRun: () => run, setRun: (r) => { run = r; },
  showTitle, showMap, showBattle, showReward, showEnd, enterNode });
