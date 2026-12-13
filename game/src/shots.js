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
    // Boss fight, turn 3, phase 2: relics + full potion belt, Strength +
    // Vulnerable + Poison stacked, Sharp Claws+ just pushed the Vacuum
    // below half HP into SUCTION OVERDRIVE (intent ATTACK 17).
    run.hp = 38;
    run.deck.push(inst("catnipRush"), inst("stinkEye"), inst("sardineStink"), inst("sharpClaws", true));
    run.relics = ["luckyBell", "cardboardCrown"];
    run.potions = ["tunaTonic", "catnipFlask", "milkShield"];
    [0, 3, 5, 7].forEach((id) => clearNode(run, MAP_NODES[id]));
    startBattle(run, MAP_NODES[9]);
    const b = run.battle;
    b.turn = 3;
    b.enemyHp = 63;
    b.energy = 6;
    b.hand = [inst("catnipRush"), inst("stinkEye"), inst("sardineStink"), inst("sharpClaws", true),
      inst("purrShield"), inst("zoomies"), inst("hairball"), inst("rottenTuna")];
    b.drawPile = [inst("scratch"), inst("pounce"), inst("catnap"), inst("scratch")];
    b.discardPile = [inst("scratch"), inst("purrShield"), inst("yarnBall")];
    playCard(run, 0);            // Catnip Rush: +2 Strength
    playCard(run, 0);            // Stink Eye: Vulnerable
    playCard(run, 0);            // Sardine Stink: Poison 4, combo x3 refund
    playCard(run, 0);            // Sharp Claws+: 19 dmg -> 44 HP, OVERDRIVE
    b.poison = 7;                // stacked poison from earlier turns
    b.message = "☠ POISON 7 ticks every turn!";
    api.showBattle();
  } else if (shot === "map") {
    // Mid-run: Treasure + Elite cleared (2 relics, 2 potions), Boss ahead.
    run.hp = 44;
    run.deck.push(inst("catnipRush"), inst("stinkEye"), inst("sardineStink"), inst("sharpClaws", true));
    run.relics = ["luckyBell", "cardboardCrown"];
    run.potions = ["tunaTonic", "catnipFlask"];
    [0, 3, 5].forEach((id) => clearNode(run, MAP_NODES[id]));
    api.showMap();
  } else if (shot === "reward") {
    // Elite victory: rare poison card among the choices + relic banner.
    run.hp = 44;
    run.deck.push(inst("catnipRush"), inst("stinkEye"), inst("sardineStink"));
    run.relics = ["luckyBell", "cardboardCrown"];
    run.potions = ["tunaTonic", "milkShield"];
    [0, 3, 5].forEach((id) => clearNode(run, MAP_NODES[id]));
    rollReward(run, true);
    run.rewardChoices = [inst("rottenTuna"), inst("catnipRush"), inst("thunderPaw")];
    api.showReward(false, "cardboardCrown");
  } else if (shot === "end") {
    run.hp = 23;
    run.deck.push(inst("sharpClaws", true), inst("catnipRush"), inst("thunderPaw"), inst("rottenTuna"));
    run.relics = ["luckyBell", "cardboardCrown"];
    run.potions = ["milkShield"];
    MAP_NODES.forEach((n) => run.cleared.add(n.id));
    run.currentNode = 9;
    run.stats = { rooms: 6, cardsPlayed: 41, damageDealt: 248, battlesWon: 5, bestCombo: 5, potionsUsed: 3 };
    api.showEnd(true);
  }
}
