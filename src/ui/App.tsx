import { Battle } from "./Battle";
import {
  meetEnemy,
  pending,
  victoryPosition,
  commit,
  settle,
} from "../domain/encounter";
import { ChooseHero } from "./ChooseHero";
import type { Appearance } from "../domain/game";
import { Merchant } from "../scene/Merchant";
import { Hud, Pack, Panel } from "./Pack";
import { usePotion, buyPotion } from "../domain/potions";
import { Tracking } from "../scene/Camera";
import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";
import {
  enter,
  fresh,
  move,
  interaction,
  spawn,
  vectors,
  type Point,
} from "../domain/game";
import {
  directions,
  landmarks,
  links,
  names,
  type Direction,
  type Room,
} from "../data/rooms";
import { Cavern } from "../scene/Cavern";
import { EnemyMarker, Sprite, type Pose } from "../scene/Sprite";
const keys: Record<string, Direction> = {
  KeyA: "west",
  KeyD: "east",
  KeyW: "north",
  KeyS: "south",
  ArrowUp: "north",
  ArrowDown: "south",
  ArrowLeft: "west",
  ArrowRight: "east",
};
function Actor({
  pose,
  step,
  appearance,
}: {
  appearance: Appearance;
  pose: Pose;
  step: (dt: number) => Point;
}) {
  const ref = useRef<Group>(null!);
  useFrame((_, dt) => {
    const p = step(dt);
    ref.current.position.set(p.x, 0.04, p.z);
  });
  return (
    <group ref={ref}>
      <mesh rotation-x={-Math.PI / 2} scale={[0.63, 0.34, 1]}>
        <circleGeometry />
        <meshBasicMaterial transparent opacity={0.6} color="#0a0717" />
      </mesh>
      <Sprite kind={appearance} pose={pose} />
    </group>
  );
}
function Failure() {
  return (
    <article>
      <h2>Couldn’t open the cavern</h2>Check WebGL and the sprite files, then
      retry.<button onClick={() => location.reload()}>Retry</button>
    </article>
  );
}
export class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Failure /> : this.props.children;
  }
}
function Map({ room, visited }: { room: Room; visited: Room[] }) {
  const nodes = [
    [56, 106],
    [56, 86],
    [32, 66],
    [80, 66],
    [104, 66],
    [56, 46],
    [56, 26],
    [56, 6],
  ];
  return (
    <svg viewBox="0 0 114 114" width="108" aria-label="Cavern map">
      <path
        d="M56 106V86L32 66 56 46 80 66 56 86 M80 66H104 M56 46V6"
        fill="none"
        stroke="#b49b69"
        strokeWidth="1.4"
      />
      {nodes.map(([x, y], i) => {
        const id = ("R0" + (i + 1)) as Room;
        return (
          <rect
            key={id}
            x={x - 4}
            y={y - 4}
            width="8"
            height="8"
            transform={`rotate(45 ${x} ${y})`}
            stroke={id === room ? "#fff4b4" : "#ba9c71"}
            strokeWidth={id === room ? 3 : 1}
            fill={
              room === id
                ? "#ffaa43"
                : visited.includes(id)
                  ? "#927349"
                  : "#242136"
            }
          >
            <title>{names[id]}</title>
          </rect>
        );
      })}
    </svg>
  );
}
export function App() {
  const [low, setLow] = useState(false);
  const game = useRef<ReturnType<typeof fresh>>({ ...fresh(), mode: "title" }),
    pos = useRef({ x: 0, z: 0 }),
    held = useRef(new Set<string>()),
    pose = useRef<Pose>({ moving: false, facing: "south" });
  const [g, set] = useState(game.current),
    [prompt, show] = useState<ReturnType<typeof interaction>>(null),
    [lost, fail] = useState(false);
  const labels = useRef<Record<string, HTMLSpanElement | null>>({});
  function clear() {
    held.current.clear();
    pose.current.moving = false;
  }
  function update(next: typeof g) {
    clear();
    game.current = next;
    set(next);
  }
  function resume() {
    update({ ...game.current, mode: "exploration" });
  }
  function pause() {
    if (game.current.mode === "exploration")
      update({ ...game.current, mode: "paused" });
  }
  function inventory() {
    const state = game.current;
    if (state.mode === "exploration") update({ ...state, mode: "inventory" });
    else if (state.mode === "inventory") resume();
  }
  function inspect() {
    const state = game.current;
    const action = interaction(pos.current, state.room);
    if (state.mode === "exploration" && action)
      update({ ...state, mode: action });
  }
  useEffect(() => {
    function down(e: KeyboardEvent) {
      const code = e.code,
        m = game.current.mode;
      if (m === "title" || e.isComposing || e.metaKey || e.ctrlKey || e.altKey)
        return;
      if (
        keys[code] ||
        (code === "Escape" &&
          m !== "inventory" &&
          m !== "shop" &&
          m !== "intro")
      )
        e.preventDefault();
      if (e.repeat) {
        if (code === "Enter" || code === "Space") e.preventDefault();
        return;
      }
      if (code === "KeyI") {
        inventory();
        return;
      }
      if (m === "inventory" || m === "shop") return;
      if (m === "intro") {
        if (code === "KeyE") {
          e.preventDefault();
          resume();
        }
        return;
      }
      if (code === "Escape") {
        if (m === "exploration") pause();
        else if (m === "paused" || m === "dialogue") resume();
        return;
      }
      if (code === "Enter" || code === "KeyE") {
        if (code === "Enter" && e.target instanceof HTMLButtonElement) return;
        e.preventDefault();
        if (m === "dialogue") resume();
        else inspect();
      } else if (m === "exploration" && keys[code]) held.current.add(code);
    }
    function up(e: KeyboardEvent) {
      held.current.delete(e.code);
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);
  useEffect(() => {
    if (g.mode === "transition") {
      const t = setTimeout(resume, 320);
      return () => clearTimeout(t);
    }
  }, [g]);
  useEffect(() => {
    if (g.mode !== "battle" || !g.battle?.resolving) return;
    const timer = setTimeout(
      () => {
        const next = settle(game.current, g);
        if (next === game.current) return;
        if (next.mode === "exploration") pos.current = victoryPosition(g);
        update(next);
      },
      g.battle.hp && g.hero.hp ? 720 : 1450,
    );
    return () => clearTimeout(timer);
  }, [g]);
  const [wipe, setWipe] = useState<"cover" | "reveal" | null>(null);
  useEffect(() => {
    if (!wipe) return;
    const timer = setTimeout(
      () => setWipe(wipe === "cover" ? "reveal" : null),
      wipe === "cover" ? 340 : 400,
    );
    return () => clearTimeout(timer);
  }, [wipe]);
  function step(dt: number) {
    const state = game.current,
      p = pos.current;
    if (state.mode !== "exploration") return p;
    let x = 0,
      z = 0;
    for (const code of held.current) {
      const d = keys[code];
      pose.current.facing = d;
      x += vectors[d][0];
      z += vectors[d][1];
    }
    const startX = p.x,
      startZ = p.z;
    const to = move(p, x, z, dt, state);
    pose.current.moving = startX !== p.x || startZ !== p.z;
    const encounter = meetEnemy(state, p, to);
    if (encounter !== state) {
      show(null);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        setWipe("cover");
      update(encounter);
      return p;
    }
    if (to) {
      pos.current = spawn(state.room, to);
      show(null);
      update(enter(state, to));
      return pos.current;
    }
    const action = interaction(p, state.room);
    if (action !== prompt) show(action);
    return p;
  }
  const { room, mode } = g;
  const marker = pending(g);
  const fighting =
    (mode === "battle" && wipe !== "cover") || mode === "gameOver";
  if (lost) return <Failure />;
  if (mode === "title") return <ChooseHero start={update} />;
  return (
    <main>
      <Suspense fallback={<article>Lighting the cavern…</article>}>
        <Canvas
          shadows
          camera={{ position: [0, 12, 16], fov: 36, near: 0.1, far: 90 }}
          dpr={low ? 1 : [1, 1.5]}
          fallback={<Failure />}
          onCreated={({ gl, camera }) => {
            camera.lookAt(0, 0, 0);
            gl.domElement.addEventListener("webglcontextlost", () =>
              fail(true),
            );
          }}
        >
          <Tracking fighting={fighting} hero={pos} labels={labels} />
          <Cavern room={room} low={low} />
          {!fighting && marker && (
            <EnemyMarker
              key={marker.id}
              kind={g.assignments[marker.id]}
              node={marker}
            />
          )}
          {room === "R01" && <Merchant />}
          {!fighting && (
            <Actor
              appearance={g.hero.appearance}
              step={step}
              pose={pose.current}
            />
          )}
        </Canvas>
      </Suspense>
      {!fighting && (
        <>
          <div className={low ? "shade low" : "shade"} />
          <header>
            <small>◆　 E M B E R D E E P</small>
            <h1 aria-live="polite">{names[room]}</h1>
            <div className="rule" />
            Area {room.slice(1)}　/　08
          </header>
          <aside>
            <Map room={room} visited={g.visited} />
          </aside>
        </>
      )}
      {wipe && <div className={"battle-wipe " + wipe} aria-hidden="true" />}
      {fighting && g.battle ? (
        <Battle
          hero={g.hero}
          battle={g.battle}
          species={g.assignments[g.battle.node]}
          entering={wipe === "reveal"}
          defeated={mode === "gameOver"}
          act={(command) => {
            const next = commit(game.current, g, command);
            if (next !== game.current) update(next);
          }}
          title={() => {
            pos.current = { x: 0, z: 0 };
            pose.current.facing = "south";
            show(null);
            update({ ...fresh(), mode: "title" });
          }}
        />
      ) : (
        <Hud game={g} />
      )}
      {mode === "intro" && (
        <Panel title="Into the cavern" close={resume}>
          <p>
            Stock up at the merchant on your right. Follow the gold diamonds
            through the mine or the crypt to reach the Ashen Throne.
          </p>
          <div className="lesson">
            <span>
              <kbd>WASD</kbd> or arrows to move
            </span>
            <span>
              <kbd>E</kbd> or Enter to inspect
            </span>
            <span>
              <kbd>I</kbd> Inventory　 <kbd>Esc</kbd> Pause
            </span>
          </div>
          <button className="primary" onClick={resume}>
            Begin exploration
          </button>
          <button onClick={resume}>Skip</button>
        </Panel>
      )}
      {(mode === "inventory" || mode === "shop") && (
        <Pack
          hero={g.hero}
          shop={mode === "shop"}
          close={resume}
          apply={(id) => {
            if (game.current !== g) return;
            update(
              mode === "shop"
                ? buyPotion(game.current, g, id)
                : { ...g, hero: usePotion(g.hero, id) },
            );
          }}
        />
      )}
      {mode === "exploration" && (
        <>
          {directions.map((d) => {
            const target = links[room][d];
            if (!target) return null;
            return (
              <span
                className="exit"
                key={d}
                ref={(el) => {
                  labels.current[d] = el;
                }}
              >
                {names[target]}
              </span>
            );
          })}
          {prompt && (
            <button className="inspect" onClick={inspect}>
              <kbd>E</kbd>{" "}
              {prompt === "shop"
                ? "Trade with merchant"
                : "Inspect " + landmarks[room][0]}
            </button>
          )}
          <footer>
            <button onClick={inventory}>
              <kbd>I</kbd> Inventory
            </button>
            <button onClick={pause}>
              <kbd>Esc</kbd> Pause
            </button>
          </footer>
        </>
      )}
      {mode === "transition" && <div className="fade" />}
      {(mode === "paused" || mode === "dialogue") && (
        <div className="veil">
          <article role="dialog" aria-modal="true">
            <small>◆　EMBERDEEP　◆</small>
            <h2>{mode === "paused" ? "Paused" : landmarks[room][0]}</h2>
            <p>
              {mode === "paused"
                ? "Use WASD or arrow keys to move. Follow the gold diamonds to travel. Press E or Enter to inspect nearby objects."
                : landmarks[room][1]}
            </p>
            <button autoFocus onClick={resume}>
              {mode === "paused" ? "Resume" : "Continue"}
            </button>
            {mode === "paused" && (
              <button aria-pressed={low} onClick={() => setLow((v) => !v)}>
                Low effects {low ? "on" : "off"}
              </button>
            )}
          </article>
        </div>
      )}
    </main>
  );
}
