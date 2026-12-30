import { it, expect } from "vitest";
import { fresh, enter, animation } from "./game";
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
it("loops four frames and resets when idle", () => {
  expect(animation("south", 0.125, true)).toEqual({ row: 0, frame: 1 });
  expect(animation("east", 0.5, true)).toEqual({ row: 2, frame: 0 });
  expect(animation("north", 0.3, false)).toEqual({ row: 3, frame: 0 });
});
