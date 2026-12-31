import type { Room } from "./rooms";

export const enemies = {
  bat: {
    name: "Cave Bat",
    hp: 36,
    damage: 8,
    gold: 8,
    attack: "Bite",
    multipliers: {},
  },
  undead: {
    name: "Shambling Undead",
    hp: 72,
    damage: 12,
    gold: 12,
    attack: "Claw",
    multipliers: { fire: 1.5 },
  },
  ghost: {
    name: "Restless Ghost",
    hp: 54,
    damage: 10,
    gold: 15,
    attack: "Chill",
    multipliers: { physical: 0.5, fire: 1.5, ice: 1.5 },
  },
  demon: {
    name: "Lesser Demon",
    hp: 90,
    damage: 14,
    gold: 20,
    attack: "Rend",
    multipliers: { fire: 0.5, ice: 1.5 },
  },
};
export type Species = keyof typeof enemies;

export const nodes = [
  { id: "echo", room: "R02", x: 0, z: 0 },
  { id: "mineEntry", room: "R03", x: 3, z: 0 },
  { id: "mineGuard", room: "R03", x: 0, z: -1.5 },
  { id: "cryptEntry", room: "R04", x: -1, z: 1.5 },
  { id: "cryptGuard", room: "R04", x: 0, z: -1.5 },
  { id: "cache", room: "R05", x: -1.5, z: 0 },
  { id: "bridge", room: "R06", x: 0, z: 0 },
] as const;
export type EnemyNode = (typeof nodes)[number];
export type NodeId = EnemyNode["id"];
export type Assignments = Record<NodeId, Species>;
export const guardedExits: Partial<Record<Room, Room[]>> = {
  R02: ["R03", "R04"],
  R03: ["R06"],
  R04: ["R06"],
  R06: ["R07"],
};
export function assignEnemies(mine: number, crypt: number): Assignments {
  return {
    echo: "bat",
    mineEntry: mine < 0.5 ? "bat" : "undead",
    mineGuard: "undead",
    cryptEntry: crypt < 0.5 ? "undead" : "ghost",
    cryptGuard: "ghost",
    cache: "ghost",
    bridge: "demon",
  };
}
