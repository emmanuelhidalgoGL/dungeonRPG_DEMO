import { pending } from "../domain/encounter";
import { enemies } from "../data/enemies";
import { spriteUrl } from "../scene/spriteUrl";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Game } from "../domain/game";
import {
  limit,
  potions,
  useReason,
  purchaseReason,
  type Potion,
  type Hero,
} from "../domain/potions";
import type { Room } from "../data/rooms";
import "./pack.css";

const objectives: Record<Room, string> = {
  R01: "Enter Echo Passage",
  R02: "Choose the mine or crypt",
  R03: "Reach Broken Bridge",
  R04: "Find the bridge or hidden cache",
  R05: "Return to the crypt",
  R06: "Cross to the Sanctuary",
  R07: "Enter the Ashen Throne",
  R08: "Inspect the obsidian altar",
};
export function Gold({ hero }: { hero: Hero }) {
  return (
    <span className="gold">
      <svg width="19" height="19" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="8" fill="#a75917" stroke="#e9aa39" />
        <circle cx="9" cy="8" r="6" fill="#ffd477" />
        <path fill="#c27a25" d="M9 3L12 8 9 13 6 8Z" />
      </svg>
      {hero.gold} gold
    </span>
  );
}
export function Hud({ game }: { game: Game }) {
  const h = game.hero;
  const marker = pending(game);
  return (
    <section className="vitals" aria-label="Player status">
      <div
        className="portrait"
        style={{
          backgroundImage: "url(" + spriteUrl(h.appearance) + ")",
        }}
      />
      <div className="readout">
        <bdi className="player-name" title={h.name}>
          {h.name}
        </bdi>
        <div className="objective">
          ◆　
          {marker
            ? "Defeat " + enemies[game.assignments[marker.id]].name
            : objectives[game.room]}
        </div>
        {(["hp", "mp"] as const).map((stat) => {
          const max = stat === "hp" ? h.maxHp : h.maxMp;
          return (
            <div className={"meter " + stat} key={stat}>
              <b>{stat.toUpperCase()}</b>
              <span>
                <i style={{ width: (h[stat] / max) * 100 + "%" }} />
              </span>
              <strong>
                {h[stat]} / {max}
              </strong>
            </div>
          );
        })}
      </div>
      <Gold hero={h} />
    </section>
  );
}
export function Panel({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null!);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="pack"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (
          !["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)
        )
          return;
        e.preventDefault();
        const buttons = Array.from(
          e.currentTarget.querySelectorAll("button:not(:disabled)"),
        ) as HTMLButtonElement[];
        const index = buttons.indexOf(
          document.activeElement as HTMLButtonElement,
        );
        const delta = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : -1;
        buttons[(index + buttons.length + delta) % buttons.length]?.focus();
      }}
    >
      <small>◆　 E M B E R D E E P　 ◆</small>
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}
function Flask({ id }: { id: Potion }) {
  return (
    <svg
      className="flask"
      viewBox="0 0 16 18"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="#f5dfb2" d="M5 2h6v4h2v2h2v7h-2v2H3v-2H1V8h2V6h2z" />
      <path fill="#413953" d="M6 3h4v4h2v2h2v5h-2v2H4v-2H2V9h2V7h2z" />
      <path
        fill={id === "healing" ? "#ec4869" : "#509bf7"}
        d="M3 10h10v4h-2v1H5v-1H3z"
      />
      <path fill="#ffd88a" d="M5 0h6v3H5z" />
      <path fill="white" d="M4 9h2v3H4zM6 8h2v1H6z" />
    </svg>
  );
}
export function Pack({
  shop,
  hero,
  close,
  apply,
}: {
  hero: Hero;
  close: () => void;
  shop: boolean;
  apply: (id: Potion) => void;
}) {
  const [selection, select] = useState<Potion | null>(null);
  const [message, announce] = useState("");
  const item = selection && potions[selection];
  const back = () => (selection ? select(null) : close());
  return (
    <Panel
      key={selection ?? "items"}
      close={back}
      title={
        item
          ? (shop ? "Buy " : "Use ") + item.name + "?"
          : shop
            ? "Cavern merchant"
            : "Inventory"
      }
    >
      <Gold hero={hero} />
      {shop && !item && (
        <div className="greeting">
          <img src={import.meta.env.BASE_URL + "sprites/merchant.svg"} alt="" />
          <p>
            “Heading to the Ashen Throne? Take the mine to the west or the crypt
            to the east. Both lead to Broken Bridge.”
          </p>
        </div>
      )}
      {item && selection ? (
        <>
          {shop ? (
            <p>
              Buy one for {item.price} gold? You’ll have{" "}
              {hero.gold - item.price} gold left.
            </p>
          ) : (
            <p>
              Restore {Math.min(item.amount, hero[item.max] - hero[item.stat])}{" "}
              {item.stat.toUpperCase()} now?
            </p>
          )}
          <button
            className="primary"
            onClick={(event) => {
              if (event.detail > 1) return;
              apply(selection);
              announce(item.name + (shop ? " purchased." : " used."));
              select(null);
            }}
          >
            {shop ? "Confirm purchase" : "Use potion"}
          </button>
          <button onClick={back}>Cancel</button>
        </>
      ) : (
        <>
          <div className="choices">
            {(["healing", "mana"] as const).map((id) => {
              const potion = potions[id],
                reason = shop ? purchaseReason(hero, id) : useReason(hero, id);
              return (
                <button
                  key={id}
                  disabled={!!reason}
                  onClick={(e) => {
                    if (e.detail <= 1) select(id);
                  }}
                >
                  <Flask id={id} />
                  <span>
                    {potion.name}
                    <em>
                      Restores {potion.amount} {potion.stat.toUpperCase()}
                      {shop && " · " + potion.price + " gold"}
                    </em>
                  </span>
                  <span className="stock">
                    <span>
                      {hero.items[id]} / {limit}
                    </span>
                    <em>{reason || (shop ? "Buy" : "Use")}</em>
                  </span>
                </button>
              );
            })}
          </div>
          <p role="status">
            {message ||
              (shop
                ? "Select a potion to buy one."
                : "Select a potion to use it.")}
          </p>
          {shop && (
            <p className="saveNote">
              Retrying a checkpoint rolls back later purchases and item use.
              Saving is coming soon. Reloading resets this run.
            </p>
          )}
          <button onClick={close}>
            {shop ? "Leave shop" : "Close inventory"}
          </button>
        </>
      )}
    </Panel>
  );
}
