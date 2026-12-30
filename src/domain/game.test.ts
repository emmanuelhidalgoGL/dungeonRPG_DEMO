import { it, expect } from "vitest";
import { fresh, enter } from "./game";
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
