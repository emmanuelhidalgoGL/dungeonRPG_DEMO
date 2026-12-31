import { useState } from "react";
import {
  appearances,
  begin,
  heroName,
  nameLimit,
  type Appearance,
  type Game,
} from "../domain/game";
import { spriteUrl } from "../scene/spriteUrl";
import "./choose.css";
const outfits = { hero: "Teal scarf", "hero-2": "Crimson hood" };
export function ChooseHero({ start }: { start: (game: Game) => void }) {
  const [look, choose] = useState<Appearance>("hero");
  const [name, rename] = useState("");
  const valid = heroName(name);
  const length = [...name.trim().normalize("NFC")].length;
  return (
    <main className="creation">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const g = begin(look, name, Math.random);
          if (g) start(g);
        }}
      >
        <small>◆　 E M B E R D E E P　 ◆</small>
        <h1>Choose your hero</h1>
        <fieldset aria-label="Hero appearance">
          {appearances.map((id) => (
            <label key={id} className="outfit">
              <input
                type="radio"
                name="outfit"
                checked={look === id}
                value={id}
                onChange={() => choose(id)}
              />
              <span
                className="outfit-sprite"
                style={{ backgroundImage: "url(" + spriteUrl(id) + ")" }}
              />
              <span className="outfit-title">{outfits[id]}</span>
            </label>
          ))}
        </fieldset>
        <p>Both heroes wield the same sword and spells.</p>
        <label htmlFor="hero-name">
          Hero name{" "}
          <span aria-hidden="true">
            {length} / {nameLimit}
          </span>
        </label>
        <input
          id="hero-name"
          autoComplete="off"
          placeholder="Enter a name"
          value={name}
          onChange={(e) => rename(e.target.value)}
          aria-describedby="name-help"
          aria-invalid={!!name && !valid}
          required
        />
        <div id="name-help" aria-live="polite">
          {length > nameLimit
            ? "Use 16 characters or fewer."
            : name && !valid
              ? "Include a letter or number."
              : ""}
        </div>
        <button type="submit" disabled={!valid}>
          Begin journey　›
        </button>
      </form>
    </main>
  );
}
