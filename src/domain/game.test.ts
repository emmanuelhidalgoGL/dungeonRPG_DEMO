import { it, expect } from "vitest";
import {
  fresh,
  enter,
  move,
  spawn,
  blocked,
  gate,
  animation,
  near,
  vectors,
} from "./game";
import { directions, links, names, type Room } from "../data/rooms";
it("initializes independent runs and locks overlapping travel", () => {
  const g = fresh();
  expect(g.hero).toMatchObject({
    hp: 120,
    mp: 30,
    gold: 60,
    items: { healing: 2, mana: 1 },
  });
  expect(g.hero.items).not.toBe(fresh().hero.items);
  expect(enter(g, "R08")).toBe(g);
  const t = enter(g, "R02");
  expect(enter(t, "R03")).toBe(t);
});
it("uses equal speeds at 30 and 120 fps", () => {
  for (const rate of [30, 120])
    for (const x of [0, 1]) {
      const p = { x: 0, z: 0 };
      for (let i = 0; i < rate / 2; i++) move(p, x, 1, 1 / rate, fresh());
      expect(Math.hypot(p.x, p.z)).toBeCloseTo(2.25);
    }
});
it("blocks props, corners, edges and modal input", () => {
  const p = { x: 0, z: 0 };
  for (let i = 0; i < 80; i++) move(p, -1, 0, 0.04, fresh());
  expect(p.x).toBeGreaterThan(-2);
  expect(near(p)).toBe(true);
  expect(blocked(6, 4, "R01")).toBe(true);
  expect(blocked(8, 0, "R01")).toBe(true);
  const before = { ...p };
  for (const mode of ["paused", "transition", "dialogue"] as const)
    move(p, 1, 1, 0.04, { ...fresh(), mode });
  expect(p).toEqual(before);
});
it("loops four frames and resets when idle", () => {
  expect(animation("south", 0.125, true)).toEqual({ row: 0, frame: 1 });
  expect(animation("east", 0.5, true)).toEqual({ row: 2, frame: 0 });
  expect(animation("north", 0.3, false)).toEqual({ row: 3, frame: 0 });
});
