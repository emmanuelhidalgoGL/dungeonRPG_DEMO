import { expect, it } from "vitest";
import {
  phase,
  resolveTurn,
  unavailable,
  type Battle,
  type Command,
} from "./combat";
import { fresh } from "./game";

const hit = { damage: 8 };
function battle(hp = 100): Battle {
  return { hero: fresh().hero, enemy: { hp } };
}

it("kills a bat in two attacks with only one response", () => {
  const start = battle(36);
  const first = resolveTurn(start, "attack", hit);
  expect(first.enemy.hp).toBe(18);
  expect(first.hero.hp).toBe(112);
  expect(start).toEqual(battle(36));
  const win = resolveTurn(first, "attack", hit);
  expect(phase(win)).toBe("victory");
  expect(win.hero.hp).toBe(112);
  expect(resolveTurn(win, "ember", hit)).toBe(win);
});

it.each([
  ["attack", "physical", 0.5, 9],
  ["ember", "fire", 1.5, 45],
  ["frost", "ice", 0.5, 15],
  ["ember", "fire", 0.25, 7],
  ["frost", "ice", 0.01, 1],
] as const)(
  "applies %s against %s x%s",
  (command, element, multiplier, expected) => {
    const start = battle();
    start.hero.mp = 6;
    start.enemy.multipliers = { [element]: multiplier };
    const next = resolveTurn(start, command, hit);
    expect(next.enemy.hp).toBe(100 - expected);
    expect(next.hero.mp).toBe(command === "attack" ? 6 : 0);
    expect(next.hero.hp).toBe(112);
  },
);

it("spends MP on a lethal cast and skips retaliation", () => {
  const win = resolveTurn(battle(1), "frost", hit);
  expect(win.enemy.hp).toBe(0);
  expect(win.hero).toMatchObject({ mp: 24, hp: 120 });
});

it("applies one guard per hit and consumes guard on charge", () => {
  const first = resolveTurn(battle(), "defend", hit);
  const second = resolveTurn(first, "defend", { damage: 16, multiplier: 0.5 });
  expect(first.hero.hp).toBe(116);
  expect(second.hero.hp).toBe(112);
  const charged = resolveTurn(second, "defend", "charge");
  expect(charged).not.toBe(second);
  expect(charged).toEqual(second);
  expect(resolveTurn(charged, "attack", hit).hero.hp).toBe(104);
  expect(resolveTurn(charged, "defend", { damage: 1 }).hero.hp).toBe(111);
});

it("rejects unavailable actions and cancellation without advancing", () => {
  const start = battle();
  start.hero.mp = 5;
  start.hero.items.mana = 0;
  start.hero.spells = ["ember"];
  const invalid: Command[] = [
    "ember",
    "frost",
    { item: "healing" },
    { item: "mana" },
  ];
  for (const command of invalid) {
    expect(unavailable(start, command)).toBeTruthy();
    expect(resolveTurn(start, command, hit)).toBe(start);
  }
  start.hero.mp = 30;
  expect(resolveTurn(start, "frost", hit)).toBe(start);
  expect(resolveTurn(start, "cancel", hit)).toBe(start);
  expect(start.hero.hp).toBe(120);
});

it("uses a single capped dose before retaliation", () => {
  const start = battle();
  start.hero.hp = 5;
  start.hero.mp = 20;
  const healed = resolveTurn(start, { item: "healing" }, hit);
  expect(healed.hero).toMatchObject({ hp: 47, items: { healing: 1 } });
  const restored = resolveTurn(healed, { item: "mana" }, hit);
  expect(restored.hero).toMatchObject({ hp: 39, mp: 30, items: { mana: 0 } });
  expect(start.hero.items).toEqual({ healing: 2, mana: 1 });
});

it("halts after a lethal response", () => {
  const lost = resolveTurn(battle(), "attack", { damage: 150 });
  expect(lost.enemy.hp).toBe(82);
  expect(lost.hero.hp).toBe(0);
  expect(phase(lost)).toBe("defeat");
  expect(resolveTurn(lost, { item: "healing" }, hit)).toBe(lost);
});
