import type { Game } from "./game";
export type Hero = Game["hero"];
export type Potion = keyof Hero["items"];
export const limit = 9;
export const potions = {
  healing: { name: "Healing Potion", stat: "hp", max: "maxHp", amount: 50 },
  mana: { name: "Mana Potion", stat: "mp", max: "maxMp", amount: 20 },
} as const;

export function canCarry(hero: Hero, id: Potion) {
  return hero.items[id] < limit;
}
export function useReason(hero: Hero, id: Potion) {
  const { stat, max } = potions[id];
  if (hero.items[id] <= 0) return "None left";
  if (hero[stat] >= hero[max]) return stat.toUpperCase() + " is full";
  return "";
}
// A battle caller spends a turn only when the hero changes.
export function usePotion(hero: Hero, id: Potion): Hero {
  if (useReason(hero, id)) return hero;
  const { stat, max, amount } = potions[id];
  return {
    ...hero,
    [stat]: Math.min(hero[max], hero[stat] + amount),
    items: { ...hero.items, [id]: hero.items[id] - 1 },
  };
}
