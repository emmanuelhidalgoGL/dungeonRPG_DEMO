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
it("walks every exit and returns safely", () => {
  for (const room of Object.keys(names) as Room[])
    for (const dir of directions) {
      const dest = links[room][dir];
      if (!dest) continue;
      const p = { x: 0, z: 1.2 };
      const [x, z] = vectors[dir];
      if (z) p.z = 0;
      if (x) {
        p.x = x * 4;
        p.z = 0;
      }
      let hit;
      for (let i = 0; i < 150 && !hit; i++)
        hit = move(p, x, z, 0.02, { ...fresh(), room });
      expect(hit).toBe(dest);
      const q = spawn(room, dest);
      expect(blocked(q.x, q.z, dest)).toBe(false);
      for (const d of directions)
        expect(Math.hypot(q.x - gate(d).x, q.z - gate(d).z)).toBeGreaterThan(1);
    }
});
it("supports either branch and optional cache", () => {
  for (const path of ["123678", "124678", "12454678"]) {
    let g = fresh();
    for (const n of path.slice(1)) {
      const room = ("R0" + n) as Room;
      g = enter(g, room);
      expect(g.room).toBe(room);
      g.mode = "exploration";
    }
  }
});
it("loops four frames and resets when idle", () => {
  expect(animation("south", 0.125, true)).toEqual({ row: 0, frame: 1 });
  expect(animation("east", 0.5, true)).toEqual({ row: 2, frame: 0 });
  expect(animation("north", 0.3, false)).toEqual({ row: 3, frame: 0 });
});
it("blocks gate posts and bridge edges without cutting off the mine route", () => {
  expect(blocked(1.35, -4.55, "R01")).toBe(true);
  expect(blocked(3, 2, "R06")).toBe(true);
  const p = spawn("R03", "R06");
  const g = { ...fresh(), room: "R06" as const };
  for (let i = 0; i < 13; i++) move(p, 0, 1, 0.02, g);
  for (let i = 0; i < 72; i++) move(p, 1, 0, 0.02, g);
  let dest;
  for (let i = 0; i < 80 && !dest; i++) dest = move(p, 0, -1, 0.02, g);
  expect(dest).toBe("R07");
});
