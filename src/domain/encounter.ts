import type { Game, Point } from "./game";
import type { Room } from "../data/rooms";
import { resolveTurn, type Command } from "./combat";
import { potions } from "./potions";

import { enemies, nodes, guardedExits } from "../data/enemies";

export function pending(game: Game) {
  return nodes.find(
    (n) => n.room === game.room && !game.cleared.includes(n.id),
  );
}

export function meetEnemy(game: Game, p: Point, exit?: Room): Game {
  if (game.mode !== "exploration") return game;
  const node = pending(game);
  if (!node) return game;
  const contact = Math.hypot(p.x - node.x, p.z - node.z) <= 1.75;
  if (!contact && !(exit && guardedExits[game.room]?.includes(exit)))
    return game;
  const enemy = enemies[game.assignments[node.id]];
  return {
    ...game,
    mode: "battle",
    battle: {
      node: node.id,
      hp: enemy.hp,
      resolving: false,
      message: enemy.name + " approaches. You move first.",
    },
  };
}
export function victoryPosition(game: Game): Point {
  const node = nodes.find((n) => n.id === game.battle?.node)!;
  return { x: node.x, z: node.z };
}

export function commit(game: Game, quote: Game, command: Command): Game {
  const { battle, hero } = game;
  if (game !== quote || game.mode !== "battle" || !battle || battle.resolving)
    return game;
  const enemy = enemies[game.assignments[battle.node]];
  const before = {
    hero,
    enemy: { hp: battle.hp, multipliers: enemy.multipliers },
  };
  const next = resolveTurn(before, command, enemy);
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
    action = label + " deals " + (battle.hp - hp) + " damage.";
  }
  const incoming =
    hp === 0 ? 0 : command === "defend" ? enemy.damage / 2 : enemy.damage;
  const reply =
    hp === 0
      ? "Victory! +" + enemy.gold + " gold."
      : enemy.attack + " deals " + incoming + " damage.";
  return {
    ...game,
    hero: next.hero,
    battle: {
      node: battle.node,
      hp,
      hit: battle.hp - hp,
      incoming,
      resolving: true,
      message: action + " " + reply,
    },
  };
}

export function settle(game: Game, quote: Game): Game {
  const { battle, hero } = game;
  if (game !== quote || game.mode !== "battle" || !battle?.resolving)
    return game;
  if (hero.hp > 0 && battle.hp === 0) {
    const id = battle.node;
    const reward = game.cleared.includes(id)
      ? 0
      : enemies[game.assignments[id]].gold;
    return {
      ...game,
      mode: "exploration",
      battle: undefined,
      hero: { ...hero, gold: hero.gold + reward },
      cleared: reward ? [...game.cleared, id] : game.cleared,
    };
  }
  return {
    ...game,
    mode: hero.hp === 0 ? "gameOver" : "battle",
    battle: { ...battle, resolving: false },
  };
}
