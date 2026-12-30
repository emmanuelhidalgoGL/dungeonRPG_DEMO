import { useFrame } from "@react-three/fiber";
import { MathUtils, Vector3 } from "three";
import { useMemo, type RefObject } from "react";
import { directions } from "../data/rooms";
import { gate, type Point } from "../domain/game";

export function Tracking({
  hero,
  labels,
}: {
  hero: RefObject<Point>;
  labels: RefObject<Record<string, HTMLSpanElement | null>>;
}) {
  const v = useMemo(() => new Vector3(), []);
  useFrame(({ camera, size }, dt) => {
    const { x, z } = hero.current;
    const cx = MathUtils.damp(camera.position.x, x * 0.37, 5, dt);
    const cz = MathUtils.damp(camera.position.z, 16 + z * 0.34, 5, dt);
    camera.position.set(cx, 12, cz);
    camera.lookAt(cx, 0, cz - 16);
    const zoom = Math.min(1.035, (size.width / size.height) * 0.61);
    if (zoom !== camera.zoom) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    for (const d of directions) {
      const el = labels.current[d];
      if (!el) continue;
      const p = gate(d);
      v.set(
        p.x,
        d === "north" ? 4.25 : d === "south" ? -0.9 : 2.55,
        p.z,
      ).project(camera);
      el.style.left =
        MathUtils.clamp(((1 + v.x) * size.width) / 2, 90, size.width - 90) +
        "px";
      el.style.top =
        MathUtils.clamp(((1 - v.y) * size.height) / 2, 25, size.height - 86) +
        "px";
    }
  });
  return null;
}
