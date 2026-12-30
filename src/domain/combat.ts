import { usePotion, useReason, type Hero, type Potion } from "./potions";

type Spell = Hero["spells"][number];
type Element = "physical" | "fire" | "ice";
export type Command = "attack" | Spell | "defend" | { item: Potion } | "cancel";
export type Response = "charge" | { damage: number; multiplier?: number };
export type Battle = {
  hero: Hero;
  enemy: { hp: number; multipliers?: Partial<Record<Element, number>> };
};

const elements = { attack: "physical", ember: "fire", frost: "ice" } as const;
const spellCost = 6;

export function phase({ hero, enemy }: Battle) {
  if (hero.hp <= 0) return "defeat";
  if (enemy.hp <= 0) return "victory";
  return "player";
}

export function unavailable(battle: Battle, command: Command) {
  if (phase(battle) !== "player") return "Battle over";
  const { hero } = battle;
  if (typeof command === "object") return useReason(hero, command.item);
  if (command === "ember" || command === "frost") {
    if (!hero.spells.includes(command)) return "Spell not learned";
    if (hero.mp < spellCost) return "Not enough MP";
  }
  return "";
}

function damage(base: number, multiplier = 1, defending = false) {
  return Math.max(1, Math.floor((base * multiplier) / (defending ? 2 : 1)));
}

// A rejected turn returns the original battle. A committed Charge always
// returns a new battle, even when neither combatant's HP changes.
export function resolveTurn(
  battle: Battle,
  command: Command,
  response: Response,
): Battle {
  if (command === "cancel" || unavailable(battle, command)) return battle;
  let { hero, enemy } = battle;
  if (typeof command === "object") {
    hero = usePotion(hero, command.item);
  } else if (command !== "defend") {
    const spell = command !== "attack";
    if (spell) hero = { ...hero, mp: hero.mp - spellCost };
    const hit = damage(spell ? 30 : 18, enemy.multipliers?.[elements[command]]);
    enemy = { ...enemy, hp: Math.max(0, enemy.hp - hit) };
  }

  // Guard lasts for this response only, including a non-damaging Charge.
  if (enemy.hp > 0 && response !== "charge") {
    const hit = damage(
      response.damage,
      response.multiplier,
      command === "defend",
    );
    hero = { ...hero, hp: Math.max(0, hero.hp - hit) };
  }
  return { hero, enemy };
}
