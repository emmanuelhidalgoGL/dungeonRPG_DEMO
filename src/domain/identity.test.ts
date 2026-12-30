import { expect, it } from "vitest";
import { appearances, begin, enter, fresh, heroName, type Game } from "./game";
import { buyPotion } from "./potions";
it("requires a visible name and counts normalized Unicode characters", () => {
  for (const raw of ["", "   ", "---", "\u200b", "a".repeat(17)])
    expect(begin("hero", raw)).toBeNull();
  expect(heroName("  E\u0301owyn  ")).toBe("Éowyn");
  expect(heroName("火".repeat(16))).toHaveLength(16);
});
for (const appearance of appearances)
  it(
    appearance +
      " keeps its identity and normal starting stats through shopping and travel",
    () => {
      const start = begin(appearance, "  Iris  ")!;
      expect(start.mode).toBe("intro");
      expect(start.hero).toEqual({ ...fresh().hero, name: "Iris", appearance });
      const shop: Game = { ...start, mode: "shop" };
      const paid = buyPotion(shop, shop, "mana");
      const travel = enter({ ...paid, mode: "exploration" }, "R02");
      expect(travel.hero).toMatchObject({ name: "Iris", appearance, gold: 35 });
      expect(travel.room).toBe("R02");
    },
  );
