// Screenshot staging: ?shot=battle|map|reward|end drives the real game code
// into a fixed, readable mid-run state. Cards are really played through
// playCard(), so floaters / status / combo on screen are genuine.
import { MAP_NODES } from "./data.js";
import { clearNode, playCard, rollReward, startBattle } from "./engine.js";

const inst = (id, up = false) => ({ id, up });

export function applyShot(shot, api) {
  if (!shot) return;
  const run = api.getRun();
  if (shot === "battle") {
    // Boss fight, turn 3: two relics earned, Strength + Vulnerable stacked,
    // a 3-card combo just landed for a big floating number.
    run.hp = 38;
    run.deck.push(inst("catnipRush"), inst("stinkEye"), inst("sharpClaws", true));
    run.relics = ["luckyBell", "cardboardCrown"];
    [0, 3, 5, 7].forEach((id) => clearNode(run, MAP_NODES[id]));
    startBattle(run, MAP_NODES[9]);
    const b = run.battle;
    b.turn = 3;
    b.enemyHp = 80;
    b.hand = [inst("catnipRush"), inst("stinkEye"), inst("sharpClaws", true),
      inst("purrShield"), inst("zoomies"), inst("hairball"), inst("scratch")];
    b.drawPile = [inst("scratch"), inst("pounce"), inst("catnap"), inst("scratch")];
    b.discardPile = [inst("scratch"), inst("purrShield"), inst("yarnBall")];
    playCard(run, 0);            // Catnip Rush: +2 Strength
    playCard(run, 0);            // Stink Eye: Vulnerable
    playCard(run, 0);            // Sharp Claws+: (11+2) x1.5 = 19, combo x3
    b.message = "COMBO ×3! Sharp Claws+ smashes The Great Vacuum for 19!";
    api.showBattle();
  } else if (shot === "map") {
    // Mid-run: Treasure + Elite cleared (2 relics), Rest/Battle open, Boss ahead.
    run.hp = 44;
    run.deck.push(inst("catnipRush"), inst("stinkEye"), inst("sharpClaws", true));
    run.relics = ["luckyBell", "cardboardCrown"];
    [0, 3, 5].forEach((id) => clearNode(run, MAP_NODES[id]));
    api.showMap();
  } else if (shot === "reward") {
    // Elite victory: rare choices plus the relic banner.
    run.hp = 44;
    run.deck.push(inst("catnipRush"), inst("stinkEye"));
    run.relics = ["luckyBell", "cardboardCrown"];
    [0, 3, 5].forEach((id) => clearNode(run, MAP_NODES[id]));
    rollReward(run, true);
    run.rewardChoices = [inst("thunderPaw"), inst("catnipRush"), inst("royalTuna")];
    api.showReward(false, "cardboardCrown");
  } else if (shot === "end") {
    run.hp = 23;
    run.deck.push(inst("sharpClaws", true), inst("catnipRush"), inst("thunderPaw"));
    run.relics = ["luckyBell", "cardboardCrown"];
    MAP_NODES.forEach((n) => run.cleared.add(n.id));
    run.currentNode = 9;
    run.stats = { rooms: 6, cardsPlayed: 41, damageDealt: 248, battlesWon: 5, bestCombo: 5 };
    api.showEnd(true);
  }
}
