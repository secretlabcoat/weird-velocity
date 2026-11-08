import { cargoUsed } from "./trade.js";
import { SHIPS, shipById, shipTradeInValue } from "./data/ships.js";

export function purchaseShip(game, shipId) {
  const next = SHIPS.find((ship) => ship.id === shipId);
  if (!next) return { ok: false, reason: "unknown" };
  if (game.mode !== "dock" || !game.player) return { ok: false, reason: "notDocked" };
  if (next.id === game.shipId) return { ok: false, reason: "current" };
  if (cargoUsed(game) > next.holdMax) return { ok: false, reason: "hold" };

  const current = shipById(game.shipId);
  const tradeIn = shipTradeInValue(current.id);
  const cost = next.price - tradeIn;
  if (game.credits < Math.max(0, cost)) return { ok: false, reason: "credits" };

  const player = game.player;
  const shieldRatio = player.shieldMax > 0 ? player.shield / player.shieldMax : 1;
  const armorRatio = player.armorMax > 0 ? player.armor / player.armorMax : 1;
  game.credits -= cost;
  game.shipId = next.id;
  game.holdMax = next.holdMax;
  game.fuelMax = next.fuelMax;
  game.fuel = Math.min(game.fuel, next.fuelMax);
  player.shipId = next.id;
  player.spec = next;
  player.radius = next.radius;
  player.shieldMax = next.shieldMax;
  player.shield = Math.round(next.shieldMax * shieldRatio);
  player.armorMax = next.armorMax;
  player.armor = Math.round(next.armorMax * armorRatio);

  return { ok: true, ship: next, cost, tradeIn };
}
