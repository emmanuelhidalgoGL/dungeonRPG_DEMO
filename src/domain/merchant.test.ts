import { it, expect } from "vitest";
import { fresh, move, blocked, merchant, interaction, type Game } from "./game";
import { buyPotion, purchaseReason } from "./potions";
function shop(): Game {
  return { ...fresh(), mode: "shop" };
}
for (const [id, cost] of [
  ["healing", 20],
  ["mana", 25],
] as const) {
  it(id + " accepts exact funds once and rejects repeated confirmation", () => {
    const g = shop();
    g.hero.gold = cost;
    const next = buyPotion(g, g, id);
    expect(next.hero).toEqual({
      ...g.hero,
      gold: 0,
      items: { ...g.hero.items, [id]: g.hero.items[id] + 1 },
    });
    expect(g.hero.gold).toBe(cost);
    expect(buyPotion(next, g, id)).toBe(next);
  });
  it(
    id + " rejects insufficient funds, full stacks and cancelled quotes",
    () => {
      const g = shop();
      g.hero.gold = cost - 1;
      expect(purchaseReason(g.hero, id)).toBe("Not enough gold");
      expect(buyPotion(g, g, id)).toBe(g);
      g.hero.gold = 100;
      g.hero.items[id] = 9;
      expect(purchaseReason(g.hero, id)).toBe("Stack full");
      expect(buyPotion(g, g, id)).toBe(g);
      g.hero.items[id] = 8;
      const closed: Game = { ...g, mode: "exploration" };
      expect(buyPotion(closed, g, id)).toBe(closed);
      const reopened = shop();
      expect(buyPotion(reopened, g, id)).toBe(reopened);
      const next = buyPotion(g, g, id);
      expect(next.hero.items[id]).toBe(9);
      expect(buyPotion(next, next, id)).toBe(next);
    },
  );
}
it("requires a new quote for another purchase even with sufficient gold", () => {
  const g = shop();
  const first = buyPotion(g, g, "healing");
  expect(buyPotion(first, g, "healing")).toBe(first);
  const second = buyPotion(first, first, "healing");
  expect([second.hero.gold, second.hero.items.healing]).toEqual([20, 4]);
});
it("only offers the merchant within range in the entrance and blocks movement in the shop", () => {
  const p = { x: 1.7, z: 0 };
  expect(interaction(p, "R01")).toBe("shop");
  expect(interaction(p, "R02")).toBe(null);
  expect(interaction({ x: 0, z: 0 }, "R01")).toBe(null);
  expect(interaction({ x: -1.7, z: 0 }, "R01")).toBe("dialogue");
  expect(blocked(merchant.x, merchant.z, "R01")).toBe(true);
  expect(blocked(merchant.x, merchant.z, "R02")).toBe(false);
  move(p, -1, 0, 0.04, shop());
  expect(p.x).toBe(1.7);
});
