import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  CanvasTexture,
  RepeatWrapping,
  Group,
  PointLight,
  Points,
  Mesh,
} from "three";

// Multi-scale, tileable mineral grain. Shared between rooms.
function surface(halo: boolean) {
  const canvas = document.createElement("canvas");
  const n = (canvas.width = canvas.height = halo ? 128 : 512);
  const ctx = canvas.getContext("2d")!;
  if (halo) {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [stop, a] of [
      [0, 1],
      [0.16, 0.55],
      [0.46, 0.15],
      [1, 0],
    ])
      gradient.addColorStop(stop, "rgba(255,255,255," + a + ")");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, n, n);
  } else {
    let seed = 936;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ctx.fillStyle = "#bfbfbf";
    ctx.fillRect(0, 0, n, n);
    for (let s = 8; s <= 512; s *= 2) {
      const layer = document.createElement("canvas");
      layer.width = layer.height = s;
      const c = layer.getContext("2d")!;
      const pixels = c.createImageData(s, s);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const v = random() * 255;
        pixels.data.fill(v, i, i + 3);
        pixels.data[i + 3] = 255;
      }
      c.putImageData(pixels, 0, 0);
      ctx.globalAlpha = 0.17;
      ctx.drawImage(layer, 0, 0, n, n);
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}
export const rock = surface(false);
const halo = surface(true);
export function Glow({ color, size }: { color: string; size: number }) {
  return (
    <sprite scale={[size, size, 1]}>
      <spriteMaterial
        transparent
        depthWrite={false}
        map={halo}
        blending={AdditiveBlending}
        color={color}
        opacity={0.8}
      />
    </sprite>
  );
}
export function Torch({ phase }: { phase: number }) {
  const fire = useRef<Group>(null!),
    light = useRef<PointLight>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    const f =
      Math.sin(9 * t) * 0.1 + Math.sin(15 * t) * 0.08 + Math.sin(5 * t) * 0.1;
    fire.current.scale.y = 1 + f;
    fire.current.rotation.z = 0.12 * Math.sin(7 * t);
    light.current.intensity = 36 * (1 + f * 0.55);
  });
  return (
    <>
      <mesh position-y={-0.23}>
        <cylinderGeometry args={[0.38, 0.2, 0.28, 8]} />
        <meshStandardMaterial color="#b57235" metalness={0.5} />
      </mesh>
      <group ref={fire}>
        {[-1, 0, 1].map((i) => (
          <mesh
            key={i}
            position={[i * 0.14, 0.08 - Math.abs(i) * 0.1, 0]}
            rotation-z={-i * 0.28}
            scale={[0.17, i === 0 ? 0.54 : 0.34, 0.18]}
          >
            <octahedronGeometry />
            <meshBasicMaterial color={i === 0 ? "#fff8ab" : "#ff951c"} />
          </mesh>
        ))}
        <Glow size={3.4} color="#ff8714" />
      </group>
      <pointLight ref={light} distance={7} color="#ff9739" />
    </>
  );
}
export function Dust({ hot }: { hot: boolean }) {
  const ref = useRef<Points>(null!);
  const coords = useMemo(
    () =>
      Float32Array.from(
        { length: 540 },
        (_, i) => Math.random() * [18, 5, 11][i % 3] - [9, 0, 5.5][i % 3],
      ),
    [],
  );
  useFrame(({ clock }, dt) => {
    ref.current.position.x = 0.32 * Math.sin(clock.elapsedTime * 0.43);
    const a = ref.current.geometry.attributes.position;
    for (let i = 0; i < a.count; i++)
      a.setY(
        i,
        (a.getY(i) + dt * (hot ? 0.7 : 0.12) * (1 + (i % 4) * 0.3)) % 5,
      );
    a.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[coords, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={halo}
        transparent
        depthWrite={false}
        size={0.125}
        opacity={0.8}
        blending={AdditiveBlending}
        color={hot ? "#ff712a" : "#ffdfa0"}
      />
    </points>
  );
}
export function Gem({ color }: { color: string }) {
  const gem = useRef<Mesh>(null!);
  useFrame(({ clock }) => {
    gem.current.rotation.y = clock.elapsedTime;
    gem.current.position.y = 2.17 + 0.1 * Math.sin(clock.elapsedTime * 2);
  });
  return (
    <group position-x={-3}>
      <mesh ref={gem} scale={[0.31, 0.48, 0.31]}>
        <octahedronGeometry />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.52}
          flatShading
        />
      </mesh>
      <group position-y={2.17}>
        <Glow size={2.7} color={color} />
      </group>
    </group>
  );
}

// Vertical ribbons use the same moving grain field as the lava pool.
export function Flow({ lava = false }: { lava?: boolean }) {
  const uniforms = useMemo(
    () => ({ t: { value: 0 }, hot: { value: lava } }),
    [lava],
  );
  useFrame((_, dt) => {
    uniforms.t.value += dt;
  });
  return (
    <mesh rotation-x={lava ? -Math.PI / 2 : 0} position-y={lava ? -1.22 : 2.8}>
      <planeGeometry args={lava ? [18, 13] : [2, 6]} />
      <shaderMaterial
        uniforms={uniforms}
        transparent={!lava}
        depthWrite={lava}
        vertexShader={`
 varying vec2 v;
 void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
 `}
        fragmentShader={`
 varying vec2 v;
 uniform float t;

 uniform bool hot;
 float hash(vec2 p) {
   vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
   q+=dot(q,q.yzx+19.19);
   return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p) {
   vec2 id=floor(p), f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hash(id),hash(id+vec2(1,0)),f.x),
              mix(hash(id+vec2(0,1)),hash(id+vec2(1)),f.x),f.y);
 }
 void main(){
   if(hot){
     vec2 p=v*vec2(13.,10.);
     float a=noise(p+vec2(t*.15,0.));
     float b=noise(p*2.7+a*1.8-t*.1);
     float c=noise(p*8.+b);
     float heat=a*.45+b*.38+c*.17;
     float fissure=1.-smoothstep(.008,.065,abs(heat-.49));
     vec3 crust=mix(vec3(.19,.018,.026),vec3(.91,.16,.02),smoothstep(.23,.8,heat));
     gl_FragColor=vec4(mix(crust,vec3(1.,.64,.09),fissure),1.);
   }else{
     vec2 p=v*vec2(26.,5.);
     p.y+=t*4.;
     float w=noise(p)*.5+noise(p*vec2(2.,.36))*.5;
     float edge=smoothstep(.0,.16,min(v.x,1.-v.x));
     vec3 water=mix(vec3(.07,.31,.52),vec3(.68,1.,.98),smoothstep(.26,.88,w));
     gl_FragColor=vec4(water,edge*(.48+.44*w));
   }
 }
 `}
      />
    </mesh>
  );
}
