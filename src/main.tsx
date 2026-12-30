import { createRoot } from "react-dom/client";
import { fresh } from "./domain/game";
import { names } from "./data/rooms";
const { room, hero } = fresh();
createRoot(document.getElementById("root")!).render(
  <main>
    <h1>Emberdeep</h1>
    <p>{names[room]}</p>
    <p>
      {hero.hp} HP · {hero.mp} MP · {hero.gold} gold
    </p>
  </main>,
);
