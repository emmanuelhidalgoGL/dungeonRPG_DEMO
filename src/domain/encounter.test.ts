import { expect, it } from "vitest";
import {
  fresh,
  move,
  begin,
  blocked,
  enter,
  gate,
  spawn,
  type Game,
} from "./game";
import {
  meetEnemy,
  commit,
  settle,
  pending,
  victoryPosition,
} from "./encounter";
import { assignEnemies, enemies, nodes } from "../data/enemies";
import { directions, type Room } from "../data/rooms";
const room: Game = { ...fresh(), room: "R02" };
const center = { x: 0, z: 0 };
const start = meetEnemy(room, center);
it("guards both routes, allows retreat, and clears the marker on victory", () => {
  for (const exit of ["R03", "R04"] as const) {
    const edge = { x: exit === "R03" ? -7.5 : 7.5, z: 0 };
    expect(meetEnemy(room, edge, exit)).toEqual(start);
    expect(meetEnemy(room, edge, "R01")).toBe(room);
    const one = commit(start, start, "attack");
    expect(one.hero.hp).toBe(112);
    expect(one.battle?.hp).toBe(18);
    expect(one.battle).toMatchObject({ hit: 18, incoming: 8 });
    expect(commit(one, one, "attack")).toBe(one);
    expect(settle(one, start)).toBe(one);
    const ready = settle(one, one);
    expect(commit(ready, start, "attack")).toBe(ready);
    const two = commit(ready, ready, "attack");
    const win = settle(two, two);
    expect(two.battle).toMatchObject({ hit: 18, incoming: 0 });
    expect(win.mode).toBe("exploration");
    expect(win.hero.hp).toBe(112);
    expect(meetEnemy(win, center)).toBe(win);
    expect(meetEnemy(win, edge, exit)).toBe(win);
  }
});
it("locks movement, rejects full potions and resolves defeat once", () => {
  const p = { ...center };
  move(p, 1, 0, 1, start);
  expect(p).toEqual(center);
  expect(commit(start, start, { item: "healing" })).toBe(start);
  const low = { ...start, hero: { ...start.hero, hp: 4 } };
  const last = commit(low, low, "defend");
  const lost = settle(last, last);
  expect(last.battle).toMatchObject({ hit: 0, incoming: 4 });
  expect(lost.hero.gold).toBe(start.hero.gold);
  expect(lost.cleared).toEqual([]);
  expect(lost.mode).toBe("gameOver");
  expect(commit(lost, lost, "attack")).toBe(lost);
  expect(settle(lost, lost)).toBe(lost);
});
it("preserves costs and reports healing separately from the bite", () => {
  const cast = commit(start, start, "ember");
  expect(cast.hero.mp).toBe(24);
  const ready = settle(cast, cast);
  const dose = commit(ready, ready, { item: "healing" });
  expect(dose.hero.hp).toBe(112);
  expect(dose.hero.items.healing).toBe(1);
  expect(dose.battle?.message).toContain("restores 8 HP");
});

it("rolls two independent choices only for a valid new run", () => {
  const rolls = [0.49999, 0.5, 0.5, 0];
  const roll = () => rolls.shift()!;
  expect(begin("hero", "", roll)).toBeNull();
  const first = begin("hero", "Eve", roll)!;
  expect(first.assignments).toMatchObject({
    mineEntry: "bat",
    cryptEntry: "ghost",
  });
  expect(begin("hero", "Eve", roll)?.assignments).toMatchObject({
    mineEntry: "undead",
    cryptEntry: "undead",
  });
  expect(rolls).toEqual([]);
  expect(JSON.parse(JSON.stringify(first)).assignments).toEqual(
    first.assignments,
  );
});

function travel(game: Game, to: Room): Game {
  const next = enter(game, to);
  expect(next.mode).toBe("transition");
  const arrived: Game = { ...next, mode: "exploration" };
  expect(meetEnemy(arrived, spawn(game.room, to))).toBe(arrived);
  return arrived;
}

function chooseAction({
  hero,
  battle,
  assignments,
}: Game): import("./combat").Command {
  if (!battle) throw Error("Expected an active battle");
  const kind = assignments[battle.node];
  if (hero.hp <= 45 && hero.items.healing) return { item: "healing" };
  if (kind === "bat" || battle.hp <= 9) return "attack";
  if (hero.mp < 6) return hero.items.mana ? { item: "mana" } : "attack";
  return kind === "demon" ? "frost" : "ember";
}

function clearRoom(game: Game) {
  let current = game;
  for (let node = pending(current); node; node = pending(current)) {
    const enemy = enemies[current.assignments[node.id]];
    const gold = current.hero.gold;
    let fight = meetEnemy(current, node);
    expect(fight.battle?.node).toBe(node.id);
    const safe = victoryPosition(fight);
    expect(blocked(safe.x, safe.z, game.room)).toBe(false);
    for (const d of directions)
      expect(
        Math.hypot(safe.x - gate(d).x, safe.z - gate(d).z),
      ).toBeGreaterThan(0.88);
    for (let i = 0; fight.mode === "battle" && i < 10; i++) {
      const command = chooseAction(fight);
      const turn = commit(fight, fight, command);
      expect(turn.hero.gold).toBe(gold);
      fight = settle(turn, turn);
      expect(settle(fight, turn)).toBe(fight);
    }
    expect(fight.mode).toBe("exploration");
    expect(fight.hero.gold).toBe(gold + enemy.gold);
    expect(fight.cleared).toEqual([...current.cleared, node.id]);
    expect(meetEnemy(fight, safe)).toBe(fight);
    current = fight;
  }
  return current;
}
for (const route of ["R03", "R04"] as const)
  for (const roll of [0, 0.5]) {
    it("requires four fights via " + route + " roll " + roll, () => {
      let g = fresh(assignEnemies(roll, roll));
      for (const [room, exit] of [
        ["R02", route],
        [route, "R06"],
        ["R06", "R07"],
      ] as const) {
        g = travel(g, room);
        expect(meetEnemy(g, { x: 0, z: -4.5 }, exit).mode).toBe("battle");
        g = clearRoom(g);
        expect(meetEnemy(g, { x: 0, z: -4.5 }, exit)).toBe(g);
      }
      expect(travel(g, "R07").cleared).toHaveLength(4);
    });
  }

it("clears seven distinct nodes even with repeated species and never pays twice", () => {
  let g = fresh(assignEnemies(0.5, 0.5));
  const assignments = g.assignments;
  for (const dest of [
    "R02",
    "R03",
    "R06",
    "R04",
    "R05",
    "R04",
    "R02",
    "R03",
    "R06",
  ] as const) {
    g = travel(g, dest);
    g = clearRoom(g);
    expect(g.assignments).toBe(assignments);
  }
  expect(g.cleared.slice().sort()).toEqual(nodes.map((n) => n.id).sort());
  expect(g.hero.gold).toBe(60 + 8 + 12 + 12 + 15 + 15 + 15 + 20);
});

it("applies species damage and weaknesses through the encounter resolver", () => {
  for (const [room, command, hit, damage] of [
    ["R03", "ember", 45, 12],
    ["R04", "attack", 9, 10],
    ["R04", "ember", 45, 10],
    ["R04", "frost", 45, 10],
    ["R06", "ember", 15, 14],
    ["R06", "frost", 45, 14],
  ] as const) {
    const game = { ...fresh(assignEnemies(0.5, 0.5)), room };
    const battle = meetEnemy(game, pending(game)!);
    const turn = commit(battle, battle, command);
    expect(turn.battle?.hit).toBe(hit);
    expect(turn.hero.hp).toBe(120 - damage);
  }
});
