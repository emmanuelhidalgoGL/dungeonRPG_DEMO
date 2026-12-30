import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { NearestFilter, TextureLoader, SRGBColorSpace } from "three";
import { animation } from "../domain/game";
import type { Direction } from "../data/rooms";
declare const __LOCAL_SPRITES__: Record<string, string>;
export type Pose = { facing: Direction; moving: boolean };
export function Sprite({ kind, pose }: { kind: "hero" | "bat"; pose: Pose }) {
  const source = useLoader(
    TextureLoader,
    __LOCAL_SPRITES__[kind] ??
      import.meta.env.BASE_URL + "sprites/" + kind + ".png",
  );
  const map = useMemo(() => {
    const t = source.clone();
    t.colorSpace = SRGBColorSpace;
    t.magFilter = t.minFilter = NearestFilter;
    t.generateMipmaps = false;
    t.repeat.set(0.25, 0.25);
    t.needsUpdate = true;
    return t;
  }, [source]);
  useEffect(() => () => map.dispose(), [map]);
  const clock = useRef(0);
  useFrame((_, dt) => {
    clock.current = pose.moving ? clock.current + dt : 0;
    const { frame, row } = animation(pose.facing, clock.current, pose.moving);
    map.offset.set(frame / 4, (3 - row) / 4);
  });
  return (
    <sprite
      scale={kind === "hero" ? [1.95, 1.95, 1] : [2, 2, 1]}
      center={kind === "hero" ? [0.5, 0.0625] : [0.5, 0.5]}
    >
      <spriteMaterial map={map} alphaTest={0.45} toneMapped={false} />
    </sprite>
  );
}
