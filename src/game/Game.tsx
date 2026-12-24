import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { profile } from "@/data/portfolio";
import { bindControls } from "./controls";
import { Boss, Ducks } from "./Ducks";
import { Editor } from "./Editor";
import { Effects } from "./Effects";
import { Hud, Toast } from "./Hud";
import { Inspector } from "./Inspector";
import { bootLogs } from "./jokes";
import { Player } from "./Player";
import { game, useGame } from "./store";
import { Level } from "./Level";

function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** Signs are painted to canvas textures, so the fonts must exist before the scene mounts. */
function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const done = () => alive && setReady(true);
    void Promise.allSettled([
      document.fonts.load('80px "Dela Gothic One"'),
      document.fonts.load('600 40px "Inter"'),
      document.fonts.load('500 40px "Inter"'),
    ]).then(done);
    const timer = setTimeout(done, 2500);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);
  return ready;
}

function Overlay() {
  const phase = useGame((s) => s.phase);
  const open = useGame((s) => s.open);
  return (
    <>
      {phase === "playing" ? !open && <Hud /> : <Editor />}
      {open && <Inspector />}
      <Toast />
    </>
  );
}

export function Game() {
  const fonts = useFontsReady();
  const [webgl] = useState(hasWebGL);

  useEffect(() => {
    if (!game.get().logs.length) bootLogs.forEach(([level, text]) => game.log(level, text));
    return bindControls();
  }, []);

  if (!webgl)
    return (
      <div className="game-fallback">
        <h1>{profile.name}</h1>
        <p>
          This portfolio is a 3D game, and this browser can't run WebGL. The ducks send their
          regrets.
        </p>
        <a className="in-btn in-primary" href={`${import.meta.env.BASE_URL}cv`}>
          Read the plain CV
        </a>
      </div>
    );

  return (
    <div className="game-root" id="game-view">
      {fonts && (
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ fov: 60, near: 0.05, far: 320, position: [15, 11.5, 22] }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.92,
          }}
        >
          <hemisphereLight args={["#dcecff", "#b5a892", 0.95]} />
          {/* Soft fill so nobody is a silhouette when seen from the north */}
          <directionalLight position={[-14, 10, -24]} intensity={0.75} color="#cfe2ff" />
          <directionalLight
            position={[18, 30, 22]}
            intensity={1.75}
            color="#fff2dc"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-38}
            shadow-camera-right={38}
            shadow-camera-top={38}
            shadow-camera-bottom={-38}
            shadow-camera-far={90}
            shadow-bias={-0.0004}
            shadow-normalBias={0.04}
          />
          <Environment resolution={64} environmentIntensity={0.35}>
            <Lightformer
              intensity={2}
              position={[0, 8, 0]}
              rotation-x={Math.PI / 2}
              scale={[30, 30, 1]}
              color="#dcecff"
            />
            <Lightformer
              intensity={3}
              position={[12, 6, 12]}
              scale={[8, 8, 1]}
              color="#fff2dc"
              onUpdate={(m) => m.lookAt(0, 0, 0)}
            />
          </Environment>
          <Suspense fallback={null}>
            <Level />
            <Ducks />
            <Boss />
            <Effects />
          </Suspense>
          <Player />
        </Canvas>
      )}
      <Overlay />
    </div>
  );
}
