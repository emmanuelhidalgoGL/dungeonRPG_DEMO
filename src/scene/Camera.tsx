import { useFrame } from "@react-three/fiber";
import { MathUtils, Vector3 } from "three";
import { useMemo, type RefObject } from "react";
import { directions } from "../data/rooms";
import { gate, type Point } from "../domain/game";

export function Tracking({
  fighting,
  hero,
  labels,
}: {
  fighting: boolean;
  hero: RefObject<Point>;
  labels: RefObject<Record<string, HTMLSpanElement | null>>;
}) {
  const v = useMemo(() => new Vector3(), []);
  useFrame(({ camera, size }, dt) => {
    const { x, z } = hero.current;
    // Look across the open floor to the right of the pedestal during combat.
    // Keep the exploration follow position independent of the battle camera.
    const aspect = size.width / size.height;
    if (fighting) {
      camera.position.set(1.9, 5, 8.25);
      camera.lookAt(1.9, 0, 0.75);
    } else {
      const returning = camera.position.y !== 12;
      const cx = returning
        ? x * 0.37
        : MathUtils.damp(camera.position.x, x * 0.37, 5, dt);
      const cz = returning
        ? 16 + z * 0.34
        : MathUtils.damp(camera.position.z, 16 + z * 0.34, 5, dt);
      camera.position.set(cx, 12, cz);
      camera.lookAt(cx, 0, cz - 16);
    }
    const zoom = fighting
      ? Math.min(1, aspect / 1.5)
      : Math.min(1.035, aspect * 0.61);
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
