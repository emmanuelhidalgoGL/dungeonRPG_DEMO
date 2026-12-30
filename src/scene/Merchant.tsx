import { useLoader } from "@react-three/fiber";
import { NearestFilter, SRGBColorSpace, TextureLoader } from "three";
import { merchant } from "../domain/game";
export function Merchant() {
  const map = useLoader(
    TextureLoader,
    import.meta.env.BASE_URL + "sprites/merchant.svg",
  );
  map.colorSpace = SRGBColorSpace;
  map.magFilter = map.minFilter = NearestFilter;
  return (
    <group position={[merchant.x, 0.05, merchant.z]}>
      <mesh rotation-x={-Math.PI / 2} scale={[1.14, 0.62, 1]}>
        <circleGeometry />
        <meshBasicMaterial color="#120917" transparent opacity={0.66} />
      </mesh>
      <sprite center={[0.5, 0]} scale={[1.8, 2.06, 1]}>
        <spriteMaterial map={map} alphaTest={0.5} toneMapped={false} />
      </sprite>
      <pointLight
        position={[0, 1.2, 0.55]}
        intensity={5}
        color="#ffae53"
        distance={3.5}
      />
      <mesh position={[0, 2.37, 0]}>
        <octahedronGeometry args={[0.14]} />
        <meshBasicMaterial color="#ffdc83" />
      </mesh>
    </group>
  );
}
