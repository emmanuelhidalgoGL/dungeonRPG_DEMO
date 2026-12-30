import { Flow, Dust, Glow, Torch, Gem, rock } from "./Atmosphere";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useMemo, useEffect } from "react";
import {
  BoxGeometry,
  Color,
  Float32BufferAttribute,
  DodecahedronGeometry,
  CylinderGeometry,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { directions, links, type Room } from "../data/rooms";
import { gate } from "../domain/game";
import { Sprite } from "./Sprite";
const accentColors = {
  R01: "#45fff2",
  R02: "#77d8ff",
  R03: "#ffb451",
  R04: "#9677ff",
  R05: "#ffcb61",
  R06: "#ff5015",
  R07: "#60ffca",
  R08: "#ff3405",
};
function terrain(room: Room) {
  let seed = Number(room.slice(1)) * 233;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const parts: BufferGeometry[] = [];
  function add(
    shape: BufferGeometry,
    x: number,
    y: number,
    z: number,
    c: string,
  ) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.translate(x, y, z);
    const { position, normal, uv } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      const horizontal = Math.abs(normal.getY(i)) > 0.65;
      const u =
        Math.abs(normal.getX(i)) > 0.65 ? position.getZ(i) : position.getX(i);
      uv.setXY(
        i,
        u * 0.34,
        (horizontal ? position.getZ(i) : position.getY(i)) * 0.34,
      );
    }
    const rgb = new Color(c).multiplyScalar(0.88 + rand() * 0.24);
    const colors = [];
    for (let i = 0; i < g.attributes.position.count; i++)
      colors.push(rgb.r, rgb.g, rgb.b);
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    parts.push(g);
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    r = 0,
  ) {
    add(new BoxGeometry(w, h, d).rotateZ(r), x, y, z, c);
  }
  const stone = {
    R01: "#8b8293",
    R02: "#758597",
    R03: "#987c68",
    R04: "#747490",
    R05: "#928477",
    R06: "#775d62",
    R07: "#92a1a1",
    R08: "#644754",
  }[room];
  // Staggered courses of chipped stone with sloping shoulders.
  const slab = new RoundedBoxGeometry(1, 1, 1, 1, 0.056);
  for (let j = -5; j <= 5; j++) {
    let left = -8.5;
    while (left < 8.49) {
      let w = 1.2 + rand() * 1.35;
      if (room === "R06") w = 1;
      if (left + w > 7.9) w = 8.5 - left;
      const x = left + w / 2;
      left += w;
      if (room === "R06" && Math.abs(j) > 1 && Math.abs(x) > 1) continue;
      add(
        slab.clone().scale(w - 0.012, 1, 0.99),
        x,
        -0.51 - rand() * 0.02,
        j,
        stone,
      );
    }
  }
  const basalt = room === "R08" ? "#52303d" : "#41415b";
  for (let i = 0; i < 390; i++) {
    const side = rand() < 0.5 ? -1 : 1;
    const edge = i % 2 === 0;
    const x = edge ? side * (9.55 + rand() * 4) : rand() * 26 - 13;
    const z = edge ? rand() * 17 - 9 : side * (6.65 + rand() * 4);
    if (
      (Math.abs(x) < 1.85 && links[room][z > 0 ? "south" : "north"]) ||
      (Math.abs(z) < 1.9 && links[room][x > 0 ? "east" : "west"])
    )
      continue;
    const h = z > 4 ? 0.3 + rand() * 0.8 : 1.8 + rand() * 4.7;
    const r = 0.5 + rand() * 0.95;
    add(
      new CylinderGeometry(r * 0.65, r, h + 1, 6)
        .rotateY(rand() * 4)
        .rotateZ((rand() - 0.5) * 0.18),
      x,
      h * 0.5 - 1,
      z,
      basalt,
    );
    if (i % 3 === 0 && z < 0) {
      add(
        new CylinderGeometry(0.025, 0.54, 2 + rand() * 3, 6).rotateX(Math.PI),
        x,
        5 + rand() * 2,
        z,
        "#252639",
      );
    }
  }
  for (let i = 0; i < 260; i++) {
    const x = rand() * 16 - 8,
      z = rand() * 10 - 5;
    if ((Math.abs(x) < 5.6 && Math.abs(z) < 4.1) || room === "R06") continue;
    const r = rand() * 0.13 + 0.025;
    add(new DodecahedronGeometry(r).scale(1, 0.7, 1), x, 0, z, stone);
  }
  // Stone buttresses frame the far wall.
  for (const side of [-1, 1]) {
    for (const depth of [0, 1, 2]) {
      const x = side * (3.1 + depth * 2.1);
      const h = 3 + rand() * 2;
      for (let i = 0; i < 7; i++)
        add(
          slab.clone().scale(1, h / 7, 0.95),
          x,
          ((i + 0.5) * h) / 7,
          -5.96,
          "#736578",
        );
      for (const y of [0.2, 0.64, h - 0.5, h])
        box(x, y, -5.96, 1.26, 0.23, 1.25, "#ac9474");
    }
  }
  for (const sign of [-1, 1])
    for (const side of [-1, 1]) {
      if (room === "R06") continue;
      for (let i = 0; i < 23; i++) {
        const size = 0.12 + rand() * 0.65;
        add(
          new DodecahedronGeometry(size).scale(1, 1.1, 1),
          sign * (6.2 + rand() * 2),
          0,
          side * (3.2 + rand() * 2),
          "#373850",
        );
      }
      for (let i = 0; i < 5; i++) {
        const h = 1.2 + rand() * 1.8;
        add(
          new CylinderGeometry(0.025, 0.32, h, 5).rotateZ(rand() - 0.5),
          sign * (6.4 + rand()),
          h * 0.46,
          side * (3.3 + rand()),
          room === "R01" ? "#62faff" : accentColors[room],
        );
      }
    }
  for (const d of directions) {
    if (!links[room][d]) continue;
    const { x, z } = gate(d);
    if (d === "north") {
      for (const sign of [-1, 1])
        for (let k = 0; k < 5; k++)
          box(sign * 1.35, k * 0.47 + 0.24, -5, 0.66, 0.45, 0.85, "#807680");
      for (let j = -5; j <= 5; j++) {
        const a = (j * Math.PI) / 10;
        box(
          Math.sin(a) * 1.35,
          2.36 + Math.cos(a) * 1.35,
          -5,
          0.43,
          0.68,
          0.85,
          j === 0 ? "#daa75e" : "#978981",
          -a,
        );
      }
      box(0, 1.27, -5.5, 2.4, 2.65, 0.1, "#070b18");
    }
    for (const sign of [-1, 1]) {
      const tx = x ? x : sign * 1.35,
        tz = z ? z : sign * 1.35;
      box(tx, 0.52, tz + (z < 0 ? 0.47 : 0), 0.44, 1.1, 0.44, "#493444");
      box(tx, 1.1, tz + (z < 0 ? 0.47 : 0), 0.58, 0.18, 0.58, "#e4a15c");
    }
  }
  if (room === "R01" || room === "R08" || room === "R04") {
    const cloth =
      room === "R01" ? "#187273" : room === "R04" ? "#503584" : "#9c1e2b";
    for (const side of [-1, 1]) {
      const x = side * 3.1;
      box(x, 3.5, -5.33, 1.32, 0.1, 0.14, "#ffbe58");
      box(x, 2.32, -5.32, 0.89, 2.35, 0.08, cloth);
      box(x, 1.15, -5.32, 0.63, 0.63, 0.08, cloth, Math.PI / 4);
      for (const edge of [-0.386, 0.386])
        box(x + edge, 2.32, -5.26, 0.035, 2.32, 0.03, "#e8b765");
      box(x, 2.14, -5.25, 0.43, 0.43, 0.04, "#ffcc7c", Math.PI / 4);
      box(x, 2.14, -5.22, 0.28, 0.28, 0.04, cloth, Math.PI / 4);
      box(x, 2.14, -5.19, 0.055, 1.33, 0.04, "#ffcc7c");
    }
  }
  if (room === "R03") {
    for (let i = -1; i <= 1; i++) {
      const x = i * 5;
      for (const side of [-1, 1]) {
        box(x + side * 1.9, 2, -5.43, 0.38, 4, 0.42, "#855336");
        box(
          x + side * 1.42,
          3,
          -5.37,
          0.28,
          1.56,
          0.36,
          "#a06d42",
          side * 0.78,
        );
      }
      box(x, 3.7, -5.37, 4.55, 0.45, 0.46, "#b07b45");
    }
  }
  if (room === "R05") {
    for (let i = 0; i < 260; i++) {
      const side = rand() > 0.5 ? 1 : -1;
      add(
        new CylinderGeometry(0.13, 0.13, 0.09, 8).rotateZ(rand() * 0.5),
        side * (5.8 + rand() * 2),
        rand() * 0.6,
        rand() * 1.8 - 4.9,
        "#ffb539",
      );
    }
  }
  // Brass inlay around the arrival point.
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    add(
      new BoxGeometry(0.21, 0.014, 0.045).rotateY(a),
      Math.sin(a) * 1.8,
      0.002,
      Math.cos(a) * 1.8,
      "#b39462",
    );
  }
  if (room !== "R08" && room !== "R03") {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      add(
        new BoxGeometry(0.11, 0.02, 0.11).rotateY(a + Math.PI / 4),
        Math.sin(a) * 1.8,
        0.019,
        Math.cos(a) * 1.8,
        "#fac778",
      );
      add(
        new BoxGeometry(0.038, 0.016, i % 3 === 0 ? 0.66 : 0.24).rotateY(a),
        Math.sin(a) * 1.55,
        0.013,
        Math.cos(a) * 1.55,
        "#d6a04a",
      );
    }
  }
  box(-3, 0.16, 0, 1.3, 0.32, 1.25, stone);
  box(-3, 0.44, 0, 1, 0.26, 1, "#aba088");
  if (room === "R05" || room === "R03") {
    box(-3, 0.91, 0, 1.35, 0.7, 0.85, "#9d5128");
    for (const x of [-3.43, -2.57])
      box(x, 0.91, 0, 0.12, 0.77, 0.91, "#efae48");
  } else {
    box(-3, 1.05, 0, 0.7, 1, 0.65, room === "R08" ? "#21172b" : stone);
    box(-3, 1.55, 0, 0.88, 0.14, 0.8, "#d4a361");
  }

  if (room === "R03") {
    for (const x of [-0.55, 0.55]) box(x, 0.025, 0, 0.08, 0.05, 10, "#ac9d7a");
    for (let z = -4; z <= 4; z++) box(0, 0, z, 1.65, 0.04, 0.17, "#714530");
    for (const x of [-3.44, -2.56])
      add(
        new CylinderGeometry(0.23, 0.23, 0.12, 10).rotateX(Math.PI / 2),
        x,
        0.57,
        0.49,
        "#211824",
      );
  }
  if (room === "R04") {
    for (const x of [-6.2, 6.2])
      for (const z of [-3, 3]) {
        box(x, 1, z, 1, 2, 0.55, "#9698aa");
        box(x, 1.35, z + 0.32, 0.65, 0.14, 0.1, "#444561");
        box(x, 1.28, z + 0.32, 0.14, 0.8, 0.1, "#444561");
      }
  }
  if (room === "R07")
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        box(sign * (6 + i * 0.7), 1.7, -3.1, 0.52, 3.4, 0.52, "#c9ceb4");
      box(sign * 6.7, 3.5, -3.1, 2.4, 0.35, 0.9, "#a1834f");
    }
  if (room === "R08") {
    box(0, 0.002, 0, 2.5, 0.04, 10, "#7e1733");
    for (const x of [-1.2, 1.2]) box(x, 0.025, 0, 0.06, 0.02, 10, "#e8a343");
    box(0, 2, -5.75, 3, 4, 0.6, "#372030");
    box(0, 0.75, -5.35, 3, 1.5, 1.1, "#552939");
    for (const x of [-1.6, 1.6]) box(x, 2.2, -5.75, 0.32, 4.4, 0.6, "#dd844e");
  }
  return mergeGeometries(parts);
}
export function Cavern({
  room,
  low,
  showBat,
}: {
  room: Room;
  low: boolean;
  showBat: boolean;
}) {
  const geo = useMemo(() => terrain(room), [room]);
  useEffect(() => () => geo.dispose(), [geo]);
  const accent = accentColors[room];
  return (
    <>
      <color attach="background" args={["#0e1124"]} />
      <fog
        attach="fog"
        args={[room === "R08" ? "#421a25" : "#232342", 19, 34]}
      />
      <hemisphereLight args={["#babcea", "#60466a", 0.97]} />
      {!low && <Dust hot={room === "R06" || room === "R08"} />}
      <directionalLight
        castShadow={!low}
        key={room + low}
        shadow-autoUpdate={false}
        shadow-needsUpdate={true}
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.035}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        position={[-3, 12, -4]}
        intensity={1.65}
        color="#ffe6c1"
      />
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          flatShading
          map={rock}
          bumpMap={low ? null : rock}
          bumpScale={0.038}
          roughness={0.83}
        />
      </mesh>
      {room === "R06" && <Flow lava />}
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <group key={x + "," + z}>
            <group position={[x * 6.55, 1.55, z * 3.25]}>
              <Glow color={accent} size={4} />
            </group>
            <pointLight
              position={[x * 6, 1.6, z * 3]}
              color={accent}
              intensity={31}
              distance={7}
            />
          </group>
        )),
      )}
      <pointLight
        position={[-3, 2, 0.4]}
        color={accent}
        intensity={8}
        distance={4}
      />
      <Gem color={accent} />
      {room === "R08" && (
        <pointLight
          position={[0, 3, -4]}
          intensity={58}
          color="#ff6928"
          distance={7}
        />
      )}
      {(room === "R02" || room === "R07") &&
        [-1, 1].map((sign) => (
          <group
            key={sign}
            position={[sign * (room === "R02" ? 2 : 4.2), 0, -5.32]}
          >
            <Flow />
            <group position-y={0.4}>
              <Glow color={accent} size={3.6} />
            </group>
          </group>
        ))}
      {room === "R02" && showBat && (
        <group position={[0, 1.6, 0]}>
          <Sprite kind="bat" pose={{ moving: true, facing: "south" }} />
        </group>
      )}
      {directions.map((d) => {
        if (!links[room][d]) return null;
        const { x, z } = gate(d);
        return (
          <group key={d} position={[x, 0, z]}>
            {[-1, 1].map((s) => (
              <group
                key={s}
                position={[
                  x ? 0 : s * 1.35,
                  1.48,
                  (z ? 0 : s * 1.35) + (z < 0 ? 0.47 : 0),
                ]}
              >
                <Torch phase={x + z + s} />
              </group>
            ))}
            <mesh
              position={[0, 0.18, 0]}
              rotation-x={-Math.PI / 2}
              rotation-z={Math.PI / 4}
            >
              <ringGeometry args={[0.24, 0.36, 4]} />
              <meshBasicMaterial color="#ffdc83" />
            </mesh>
          </group>
        );
      })}
    </>
  );
}
