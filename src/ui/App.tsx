import { Component, Suspense, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Cavern } from "../scene/Cavern";
import { Sprite } from "../scene/Sprite";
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

export function App() {
  const [lost, fail] = useState(false);
  if (lost) return <Failure />;
  return (
    <main>
      <Suspense fallback={<article>Lighting the cavern…</article>}>
        <Canvas
          shadows
          camera={{ position: [0, 12, 16], fov: 36, near: 0.1, far: 90 }}
          fallback={<Failure />}
          onCreated={({ gl, camera }) => {
            camera.lookAt(0, 0, 0);
            gl.domElement.addEventListener("webglcontextlost", () =>
              fail(true),
            );
          }}
        >
          <Cavern room="R01" low={false} />
          <group position-y={0.04}>
            <Sprite kind="hero" pose={{ moving: false, facing: "south" }} />
          </group>
        </Canvas>
      </Suspense>
      <div className="shade" />
      <header>
        <small>EMBERDEEP</small>
        <h1>Entrance Hall</h1>
      </header>
    </main>
  );
}
