import { expect, it } from "vitest";
import { fresh, move, type Game } from "./game";
import { meetBat, commit, settle } from "./encounter";
const room: Game = { ...fresh(), room: "R02" };
const center = { x: 0, z: 0 };
const start = meetBat(room, center);
it("guards both routes, allows retreat, and clears the marker on victory", () => {
  for (const exit of ["R03", "R04"] as const) {
    const edge = { x: exit === "R03" ? -7.5 : 7.5, z: 0 };
    expect(meetBat(room, edge, exit)).toEqual(start);
    expect(meetBat(room, edge, "R01")).toBe(room);
    const one = commit(start, start, "attack");
    expect(one.hero.hp).toBe(112);
    expect(one.bat?.hp).toBe(18);
    expect(one.bat).toMatchObject({ hit: 18, bite: 8 });
    expect(commit(one, one, "attack")).toBe(one);
    expect(settle(one, start)).toBe(one);
    const ready = settle(one, one);
    expect(commit(ready, start, "attack")).toBe(ready);
    const two = commit(ready, ready, "attack");
    const win = settle(two, two);
    expect(two.bat).toMatchObject({ hit: 18, bite: 0 });
    expect(win.mode).toBe("exploration");
    expect(win.hero.hp).toBe(112);
    expect(meetBat(win, center)).toBe(win);
    expect(meetBat(win, edge, exit)).toBe(win);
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
  expect(last.bat).toMatchObject({ hit: 0, bite: 4 });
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
  expect(dose.bat?.message).toContain("restores 8 HP");
});
