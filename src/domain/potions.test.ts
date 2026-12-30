import { expect, it } from "vitest";
import { fresh, move } from "./game";
import { usePotion, useReason, canCarry, potions } from "./potions";
for (const id of ["healing", "mana"] as const) {
  const { stat, max, amount } = potions[id];
  it(
    id + " restores one dose without changing maximums or the prior snapshot",
    () => {
      const hero = { ...fresh().hero, [stat]: 1 };
      const next = usePotion(hero, id);
      expect(next).toEqual({
        ...hero,
        [stat]: 1 + amount,
        items: { ...hero.items, [id]: hero.items[id] - 1 },
      });
      expect(hero[stat]).toBe(1);
      expect(usePotion({ ...hero, [stat]: hero[max] - 2 }, id)[stat]).toBe(
        hero[max],
      );
    },
  );
  it(
    id + " rejects full resources and empty stacks and enforces capacity",
    () => {
      const hero = fresh().hero;
      expect(usePotion(hero, id)).toBe(hero);
      expect(useReason(hero, id)).toContain("full");
      hero[stat] = 1;
      hero.items[id] = 0;
      expect(useReason(hero, id)).toBe("None left");
      expect(usePotion(hero, id)).toBe(hero);
      hero.items[id] = 8;
      expect(canCarry(hero, id)).toBe(true);
      hero.items[id] = 9;
      expect(canCarry(hero, id)).toBe(false);
    },
  );
}
it("keeps movement and resources unchanged while browsing and cancelling", () => {
  const g = fresh();
  const p = { x: 0, z: 0 };
  const before = structuredClone(g);
  g.mode = "inventory";
  move(p, 1, 1, 0.05, g);
  g.mode = "exploration";
  expect(p).toEqual({ x: 0, z: 0 });
  expect(g).toEqual(before);
});
