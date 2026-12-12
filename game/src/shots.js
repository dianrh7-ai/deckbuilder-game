// Screenshot staging: ?shot=map|battle|reward|end drives the real game code
// into a fixed, readable state with the default seed. No fake rendering.
import { MAP_NODES } from "./data.js";
import { clearNode, rollReward, startBattle } from "./engine.js";

export function applyShot(shot, api) {
  if (!shot) return;
  const run = api.getRun();
  if (shot === "battle") {
    // First battle vs Dust Bunny: full hand, 3/3 energy, intent showing.
    startBattle(run, MAP_NODES[0]);
    run.battle.message = "Dust Bunny blocks the doorway! Play cards, then End Turn.";
    api.showBattle();
  } else if (shot === "map") {
    // One room cleared, a card won, next rooms glowing.
    run.hp = 52;
    run.deck.push({ id: "sharpClaws", up: false });
    clearNode(run, MAP_NODES[0]);
    api.showMap();
  } else if (shot === "reward") {
    run.hp = 52;
    run.deck.push({ id: "yarnBall", up: false });
    clearNode(run, MAP_NODES[0]);
    rollReward(run, false);
    run.rewardChoices = [
      { id: "sharpClaws", up: false },
      { id: "hairball", up: false },
      { id: "zoomies", up: false },
    ];
    api.showReward(false);
  } else if (shot === "end") {
    run.hp = 23;
    run.deck.push({ id: "sharpClaws", up: true }, { id: "hairball", up: false }, { id: "zoomies", up: false });
    MAP_NODES.forEach((n) => run.cleared.add(n.id));
    run.currentNode = 9;
    run.stats = { rooms: 6, cardsPlayed: 41, damageDealt: 212, battlesWon: 5 };
    api.showEnd(true);
  }
}
