import { useLayoutEffect, useRef, useState } from "react";
import { unavailable, type Command } from "../domain/combat";
import { batHp } from "../domain/encounter";
import type { Game } from "../domain/game";
import { spriteUrl } from "../scene/spriteUrl";
import "./battle.css";

type Menu = "root" | "Spell" | "Item";
type Option = [string, string, Command | Menu];

function Gauge({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  return (
    <div className="gauge">
      <b>{label}</b>
      <i>
        <em style={{ width: (100 * value) / max + "%" }} />
      </i>
      <span>
        {value} / {max}
      </span>
    </div>
  );
}

export function Battle({
  hero,
  bat,
  entering,
  defeated,
  act,
  title,
}: {
  hero: Game["hero"];
  bat: NonNullable<Game["bat"]>;
  entering: boolean;
  defeated: boolean;
  act: (command: Command) => void;
  title: () => void;
}) {
  const stage = useRef<HTMLElement>(null);
  const [menu, setMenu] = useState<Menu>("root");
  const opener = useRef("Attack");
  const locked = entering || bat.resolving;
  const options: Option[] =
    menu === "Spell"
      ? [
          ["Ember", "Fire · 6 MP", "ember"],
          ["Frost Shard", "Ice · 6 MP", "frost"],
          ["Back", "Esc", "root"],
        ]
      : menu === "Item"
        ? [
            [
              "Healing Potion ×" + hero.items.healing,
              "+50 HP",
              { item: "healing" },
            ],
            ["Mana Potion ×" + hero.items.mana, "+20 MP", { item: "mana" }],
            ["Back", "Esc", "root"],
          ]
        : [
            ["Attack", "Physical", "attack"],
            ["Spell", "Fire / Ice", "Spell"],
            ["Defend", "Half damage", "defend"],
            ["Item", "Potions", "Item"],
          ];
  useLayoutEffect(() => {
    const el = stage.current!;
    if (locked) {
      el.focus();
      return;
    }
    const preferred =
      menu === "root"
        ? el.querySelector<HTMLButtonElement>(
            'button[data-label="' + opener.current + '"]',
          )
        : null;
    (
      preferred ?? el.querySelector<HTMLButtonElement>("button:enabled")
    )?.focus();
  }, [menu, locked, defeated]);
  return (
    <section
      tabIndex={-1}
      ref={stage}
      className="duel"
      aria-labelledby="battle-heading"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          if (!locked) setMenu("root");
          return;
        }
        if (locked || (e.repeat && (e.key === "Enter" || e.key === " "))) {
          e.preventDefault();
          return;
        }
        const buttons = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"),
        );
        const delta = ["ArrowRight", "ArrowDown"].includes(e.key)
          ? 1
          : ["ArrowLeft", "ArrowUp"].includes(e.key)
            ? -1
            : e.key === "Tab"
              ? e.shiftKey
                ? -1
                : 1
              : 0;
        if (delta) {
          e.preventDefault();
          buttons[
            (buttons.indexOf(document.activeElement as HTMLButtonElement) +
              delta +
              buttons.length) %
              buttons.length
          ]?.focus();
        }
      }}
    >
      <div className="arena" aria-hidden="true">
        <div className="foe" data-dead={!bat.hp}>
          <div
            className="figure"
            style={{ backgroundImage: "url(" + spriteUrl("bat") + ")" }}
          />
          {locked && !!bat.hit && <b className="damage">−{bat.hit}</b>}
        </div>
        <div className="champion" data-dead={!hero.hp}>
          <div
            className="figure"
            style={{
              backgroundImage: "url(" + spriteUrl(hero.appearance) + ")",
            }}
          />
          {locked && !!bat.bite && <b className="damage">−{bat.bite}</b>}
        </div>
      </div>
      <div className="enemy-strip">
        <strong>Cave Bat</strong>
        <Gauge label="HP" value={bat.hp} max={batHp} />
      </div>
      <div className="battle-hud">
        <div className="turn-line">
          <h2 id="battle-heading">
            {defeated
              ? "Defeat"
              : !bat.hp
                ? "Victory"
                : bat.resolving
                  ? "Resolving…"
                  : menu === "root"
                    ? "Your turn"
                    : "Choose " + (menu === "Spell" ? "a spell" : "an item")}
          </h2>
          <p role="status">{bat.message}</p>
        </div>
        <div className="battle-row">
          <div className="hero-strip">
            <div
              className="face"
              style={{
                backgroundImage: "url(" + spriteUrl(hero.appearance) + ")",
              }}
            />
            <div>
              <strong>{hero.name}</strong>
              <Gauge label="HP" value={hero.hp} max={hero.maxHp} />
              <Gauge label="MP" value={hero.mp} max={hero.maxMp} />
            </div>
          </div>
          <div className="commands">
            {defeated ? (
              <button onClick={title}>Return to title</button>
            ) : (
              options.map(([label, hint, value]) => {
                const navigation =
                  value === "root" || value === "Spell" || value === "Item";
                const reason = navigation
                  ? ""
                  : unavailable({ hero, enemy: { hp: bat.hp } }, value);
                return (
                  <button
                    key={label}
                    data-label={label}
                    disabled={locked || !!reason}
                    onClick={(e) => {
                      if (e.detail > 1 || locked) return;
                      if (navigation) {
                        if (value !== "root") opener.current = value;
                        setMenu(value);
                      } else {
                        opener.current = "Attack";
                        setMenu("root");
                        act(value);
                      }
                    }}
                  >
                    {label}
                    <span>{reason || hint}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
