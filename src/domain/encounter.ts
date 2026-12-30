import type { Game, Point } from "./game";
import type { Room } from "../data/rooms";
import { resolveTurn, type Command } from "./combat";
import { potions } from "./potions";

export const batHp = 36;
const bite = { damage: 8 };

export function meetBat(game: Game, p: Point, exit?: Room): Game {
  if (game.mode !== "exploration" || game.room !== "R02" || game.bat)
    return game;
  if (Math.hypot(p.x, p.z) > 1.75 && exit !== "R03" && exit !== "R04")
    return game;
  return {
    ...game,
    mode: "battle",
    bat: {
      hp: batHp,
      resolving: false,
      message: "A cave bat blocks the fork. You move first.",
    },
  };
}

export function commit(game: Game, quote: Game, command: Command): Game {
  const { bat, hero } = game;
  if (game !== quote || game.mode !== "battle" || !bat || bat.resolving)
    return game;
  const before = { hero, enemy: { hp: bat.hp } };
  const next = resolveTurn(before, command, bite);
  if (next === before) return game;
  const hp = next.enemy.hp;
  let action;
  if (typeof command === "object") {
    const { stat, max, amount, name } = potions[command.item];
    action =
      name +
      " restores " +
      Math.min(amount, hero[max] - hero[stat]) +
      " " +
      stat.toUpperCase() +
      ".";
  } else if (command === "defend") action = "You brace for impact.";
  else {
    const label =
      command === "ember"
        ? "Ember"
        : command === "frost"
          ? "Frost Shard"
          : "Attack";
    action = label + " deals " + (bat.hp - hp) + " damage.";
  }
  const incoming =
    hp === 0 ? 0 : command === "defend" ? bite.damage / 2 : bite.damage;
  const reply = hp === 0 ? "Victory!" : "Bite deals " + incoming + " damage.";
  return {
    ...game,
    hero: next.hero,
    bat: {
      hp,
      hit: bat.hp - hp,
      bite: incoming,
      resolving: true,
      message: action + " " + reply,
    },
  };
}

export function settle(game: Game, quote: Game): Game {
  if (game !== quote || game.mode !== "battle" || !game.bat?.resolving)
    return game;
  return {
    ...game,
    mode:
      game.hero.hp === 0
        ? "gameOver"
        : game.bat.hp === 0
          ? "exploration"
          : "battle",
    bat: { ...game.bat, resolving: false },
  };
}
