import assert from "node:assert/strict";

globalThis.document = { addEventListener() {} };
globalThis.localStorage = { setItem() {} };
const [{ createGame, createPlayer }, { restore, startNew }, { snapshot }, { tryFire },
  { shipSvg }, { SHIPS, shipById, shipTradeInValue }, { purchaseShip }, { default: copy }] = await Promise.all([
  import("./state.js"),
  import("./sim.js"),
  import("./save.js"),
  import("./combat.js"),
  import("./ship-art.js"),
  import("./data/ships.js"),
  import("./shipyard.js"),
  import("./data/text.js"),
]);

assert.equal(SHIPS.length, 7);
assert.equal(new Set(SHIPS.map((ship) => ship.id)).size, SHIPS.length);
assert.equal(new Set(SHIPS.map((ship) => ship.shape)).size, SHIPS.length);
assert.equal(shipById("missing"), SHIPS[0]);
assert.equal(shipTradeInValue("mule"), 1925);
assert.notEqual(shipSvg("probably"), shipSvg("behemoth"));
assert.equal((shipSvg("bulwark").match(/<path d="M-?4 -10V-20"/g) || []).length, 2);
for (const key of ["chartKicker", "deathTitle", "deathBody", "appeal"]) {
  assert.ok(copy.screens[key], `missing restored screen text: ${key}`);
}
assert.deepEqual(Object.keys(copy.debris).sort(), ["asteroid", "harvested", "salvage", "scrap"]);

const fresh = createGame();
startNew(fresh, { shipId: "farpoint" });
assert.equal(fresh.shipId, "farpoint");
assert.equal(fresh.player.spec, shipById("farpoint"));
assert.equal(fresh.fuelMax, shipById("farpoint").fuelMax);
assert.equal(snapshot(fresh).shipId, "farpoint");
const resumed = createGame();
restore(resumed, snapshot(fresh));
assert.equal(resumed.shipId, "farpoint");
assert.equal(resumed.player.spec, shipById("farpoint"));
assert.equal(resumed.holdMax, shipById("farpoint").holdMax);

const legacy = createGame();
restore(legacy, { credits: 500, systemId: "brine", cargo: { starlight: 2 } });
assert.equal(legacy.shipId, "probably");
assert.equal(legacy.holdMax, 36);
assert.equal(legacy.player.spec, shipById("probably"));

function dockedGame(overrides = {}) {
  const ship = shipById("probably");
  return {
    mode: "dock",
    shipId: ship.id,
    credits: 5000,
    cargo: {},
    missions: [],
    fuel: 80,
    fuelMax: ship.fuelMax,
    holdMax: ship.holdMax,
    player: {
      spec: ship,
      radius: ship.radius,
      shield: ship.shieldMax / 2,
      shieldMax: ship.shieldMax,
      armor: ship.armorMax / 2,
      armorMax: ship.armorMax,
    },
    ...overrides,
  };
}

assert.equal(purchaseShip({ ...dockedGame(), mode: "flight" }, "mule").reason, "notDocked");
assert.equal(purchaseShip(dockedGame(), "probably").reason, "current");
assert.equal(purchaseShip(dockedGame({ credits: 1 }), "behemoth").reason, "credits");
assert.equal(
  purchaseShip(dockedGame({
    cargo: { starlight: 11 },
    missions: [{ type: "delivery", hold: 10 }],
  }), "kite").reason,
  "hold",
);

const buyer = dockedGame();
const purchase = purchaseShip(buyer, "mule");
assert.equal(purchase.ok, true);
assert.equal(purchase.cost, 3500);
assert.equal(buyer.credits, 1500);
assert.equal(buyer.holdMax, 48);
assert.equal(buyer.fuelMax, 130);
assert.equal(buyer.player.radius, shipById("mule").radius);
assert.equal(buyer.player.shield, Math.round(shipById("mule").shieldMax / 2));
assert.equal(buyer.player.armor, Math.round(shipById("mule").armorMax / 2));

const fighter = createPlayer(0, 0, 0, "peregrine");
const shots = { bolts: [] };
assert.equal(tryFire(shots, fighter, true), true);
assert.equal(shots.bolts.length, 2);
assert.equal(shots.bolts[0].dmg, shipById("peregrine").weaponDamage);
assert.notEqual(shots.bolts[0].x, shots.bolts[1].x);

console.log("ship roster tests passed");
