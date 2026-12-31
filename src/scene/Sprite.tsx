import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { NearestFilter, TextureLoader, SRGBColorSpace } from "three";
import { animation } from "../domain/game";
import type { Direction } from "../data/rooms";
import { spriteUrl } from "./spriteUrl";
import type { Appearance } from "../domain/game";
import type { EnemyNode, Species } from "../data/enemies";
import type { Group } from "three";
export type Pose = { facing: Direction; moving: boolean };
export function Sprite({
  kind,
  pose,
}: {
  kind: Appearance | "bat";
  pose: Pose;
}) {
  const source = useLoader(TextureLoader, spriteUrl(kind));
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
      scale={kind !== "bat" ? [1.95, 1.95, 1] : [2, 2, 1]}
      center={kind !== "bat" ? [0.5, 0.0625] : [0.5, 0.5]}
    >
      <spriteMaterial map={map} alphaTest={0.45} toneMapped={false} />
    </sprite>
  );
}

export function EnemyMarker({
  node,
  kind,
}: {
  node: EnemyNode;
  kind: Species;
}) {
  return (
    <group position={[node.x, kind === "bat" ? 1.6 : 0.04, node.z]}>
      {kind === "bat" ? (
        <Sprite kind="bat" pose={{ moving: true, facing: "south" }} />
      ) : (
        <IdleEnemy kind={kind} />
      )}
    </group>
  );
}

function IdleEnemy({ kind }: { kind: Exclude<Species, "bat"> }) {
  const texture = useLoader(TextureLoader, spriteUrl(kind));
  const body = useRef<Group>(null!);
  const size = kind === "demon" ? 1.95 : 1.55;
  const floating = kind === "ghost";
  useFrame(({ clock }) => {
    const breath = Math.sin(clock.elapsedTime * (floating ? 2.6 : 2));
    if (floating) body.current.position.y = 0.5 + 0.15 * breath;
    else body.current.scale.y = 1 + 0.032 * breath;
  });
  return (
    <group ref={body}>
      <sprite center={[0.5, 0]} scale={[size, size, 1]}>
        <spriteMaterial
          map={texture}
          map-colorSpace={SRGBColorSpace}
          map-magFilter={NearestFilter}
          alphaTest={0.45}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}
