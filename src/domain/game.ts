import { assignEnemies, type Assignments, type NodeId } from "../data/enemies";
import { links, directions, type Room, type Direction } from "../data/rooms";
export const appearances = ["hero", "hero-2"] as const;
export type Appearance = (typeof appearances)[number];
export const nameLimit = 16;
export function heroName(raw: string) {
  const name = raw.trim().normalize("NFC");
  return [...name].length <= nameLimit && /[\p{L}\p{N}]/u.test(name)
    ? name
    : null;
}
export type Mode =
  | "intro"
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
  assignments: Assignments;
  cleared: NodeId[];
  battle?: {
    node: NodeId;
    hp: number;
    resolving: boolean;
    message: string;
    hit?: number;
    incoming?: number;
  };
  room: Room;
  mode: Mode;
  visited: Room[];
  hero: {
    id: "spellblade";
    appearance: Appearance;
    name: string;
    hp: number;
    maxHp: number;
    mp: number;
    maxMp: number;
    gold: number;
    items: Record<"healing" | "mana", number>;
    spells: ("ember" | "frost")[];
  };
};
export function fresh(assignments = assignEnemies(0, 0)): Game {
  return {
    assignments,
    cleared: [],
    room: "R01",
    mode: "exploration",
    visited: ["R01"],
    hero: {
      id: "spellblade",
      name: "Spellblade",
      appearance: "hero",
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
export function begin(
  appearance: Appearance,
  raw: string,
  roll: () => number = () => 0,
): Game | null {
  const name = heroName(raw);
  if (!name) return null;
  const g = fresh(assignEnemies(roll(), roll()));
  return { ...g, mode: "intro", hero: { ...g.hero, appearance, name } };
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
export type Point = { x: number; z: number };
export const vectors = {
  north: [0, -1],
  south: [0, 1],
  east: [1, 0],
  west: [-1, 0],
} as const;
export function gate(d: Direction) {
  const [x, z] = vectors[d];
  return { x: x * 8, z: z * 5 };
}
export function spawn(from: Room, to: Room) {
  const d = directions.find((k) => links[to][k] === from);
  if (!d) throw Error("No return exit");
  const [x, z] = vectors[d];
  return { x: x * 6.5, z: z * 3.5 };
}
export const merchant = { x: 3, z: 0 };
export function interaction(p: Point, room: Room) {
  if (room === "R01" && Math.hypot(p.x - merchant.x, p.z - merchant.z) < 2)
    return "shop";
  return near(p) ? "dialogue" : null;
}
export const landmark = { x: -3, z: 0 };
export function near(p: Point) {
  return Math.hypot(p.x - landmark.x, p.z - landmark.z) < 1.95;
}
export function blocked(x: number, z: number, room: Room) {
  for (const dir of directions) {
    if (!links[room][dir]) continue;
    const gatePoint = gate(dir);
    const along = gatePoint.x
      ? x - gatePoint.x
      : z - gatePoint.z - (dir === "north" ? 0.47 : 0);
    const across = Math.abs(gatePoint.x ? z : x);
    if (Math.abs(along) < 0.64 && Math.abs(across - 1.35) < 0.61) return true;
  }
  return (
    Math.abs(x) > 7.8 ||
    Math.abs(z) > 4.8 ||
    Math.hypot(x + 3, z) < 1.03 ||
    (room === "R01" && Math.hypot(x - merchant.x, z - merchant.z) < 1.05) ||
    (Math.abs(x) > 5.35 && Math.abs(z) > 2.35) ||
    (room === "R06" && Math.abs(z) > 1.35 && Math.abs(x) > 1.35)
  );
}
export function move(p: Point, x: number, z: number, dt: number, g: Game) {
  if (g.mode !== "exploration" || (!x && !z)) return;
  const scale = (Math.min(dt, 0.05) * 4.5) / Math.hypot(x, z);
  const nx = p.x + x * scale,
    nz = p.z + z * scale;
  if (!blocked(nx, p.z, g.room)) p.x = nx;
  if (!blocked(p.x, nz, g.room)) p.z = nz;
  for (const dir of directions) {
    const dest = links[g.room][dir],
      q = gate(dir);
    if (dest && Math.hypot(q.x - p.x, q.z - p.z) < 0.88) return dest;
  }
}
export function animation(row: Direction, elapsed: number, moving: boolean) {
  return {
    row: directions.indexOf(row),
    frame: moving ? Math.floor(elapsed * 8) % 4 : 0,
  };
}
