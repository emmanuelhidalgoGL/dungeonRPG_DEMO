import { links, directions, type Room, type Direction } from "../data/rooms";
export type Mode =
  | "title"
  | "exploration"
  | "dialogue"
  | "shop"
  | "inventory"
  | "battle"
  | "paused"
  | "complete"
  | "gameOver"
  | "transition";
export type Game = {
  room: Room;
  mode: Mode;
  visited: Room[];
  hero: {
    id: "spellblade";
    hp: number;
    maxHp: number;
    mp: number;
    maxMp: number;
    gold: number;
    items: Record<"healing" | "mana", number>;
    spells: ("ember" | "frost")[];
  };
};
export function fresh(): Game {
  return {
    room: "R01",
    mode: "exploration",
    visited: ["R01"],
    hero: {
      id: "spellblade",
      hp: 120,
      maxHp: 120,
      mp: 30,
      maxMp: 30,
      gold: 60,
      items: { healing: 2, mana: 1 },
      spells: ["ember", "frost"],
    },
  };
}
export function enter(g: Game, to: Room): Game {
  if (g.mode !== "exploration" || !Object.values(links[g.room]).includes(to))
    return g;
  return {
    ...g,
    mode: "transition",
    room: to,
    visited: g.visited.includes(to) ? g.visited : [...g.visited, to],
  };
}
export function animation(row: Direction, elapsed: number, moving: boolean) {
  return {
    row: directions.indexOf(row),
    frame: moving ? Math.floor(elapsed * 8) % 4 : 0,
  };
}
