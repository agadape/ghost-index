"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { INTRO } from "./intro";

// The lamp switches on in the first ~1.4 s with a short flicker, then stays steady.
function lampLevel(t: number) {
  if (t < 0.35) return 0;
  if (t < 0.5) return 0.9;
  if (t < 0.62) return 0.15;
  if (t < 0.8) return 1;
  if (t < 0.9) return 0.45;
  return Math.min(1, 0.6 + (t - 0.9) * 0.8);
}

// Scene time from page load. R3F's own clock restarts whenever rendering pauses (hero off screen),
// which would replay the lamp's switch-on; this one keeps going.
const T0 = typeof performance === "undefined" ? 0 : performance.now();
const now = () => (performance.now() - T0) / 1000;

// The sheet's hem ripples like cloth; the time uniform is shared with the material's shader.
const CLOTH = { uTime: { value: 0 } };
function clothShader(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uTime = CLOTH.uTime;
  shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>
uniform float uTime;`).replace(
    "#include <begin_vertex>",
    `#include <begin_vertex>
    float k = clamp((0.25 - position.y) / 1.1, 0.0, 1.0);
    float ang = atan(position.z, position.x);
    float wave = sin(ang * 5.0 + uTime * 2.1) * 0.55 + sin(ang * 3.0 - uTime * 1.3) * 0.45;
    transformed.xz += normalize(position.xz + 0.0001) * wave * 0.075 * k * k;
    transformed.y += sin(ang * 4.0 + uTime * 1.7) * 0.045 * k * k;`,
  );
}

// A smooth ghost: a lathe profile (dome head, straight body) with a scalloped hem.
function useGhostGeometry() {
  return useMemo(() => {
    const profile: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * (Math.PI / 2);
      profile.push(new THREE.Vector2(Math.sin(a) * 0.82, 0.62 + Math.cos(a) * 0.82));
    }
    // Body: short and flaring out toward the hem, like a sheet settling.
    for (let i = 1; i <= 20; i++) {
      const k = i / 20;
      profile.push(new THREE.Vector2(0.82 + Math.pow(k, 2.2) * 0.3, 0.62 - k * 1.05));
    }
    const geo = new THREE.LatheGeometry(profile.reverse(), 128);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (y < -0.1) {
        const angle = Math.atan2(z, x);
        const k = Math.min(1, (-0.1 - y) / 0.33);
        pos.setY(i, y + (Math.cos(angle * 6) * 0.5 + 0.5) * 0.16 * k * k);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
}

const beamVertex = /* glsl */ `
  varying float vY;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vY = position.y;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const beamFragment = /* glsl */ `
  uniform float uLevel;
  uniform float uTime;
  varying float vY;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    float along = clamp((vY + 2.4) / 4.8, 0.0, 1.0);
    float edge = pow(abs(dot(vNormalW, vViewDir)), 1.6);
    float shimmer = 0.92 + 0.08 * sin(uTime * 1.3 + vY * 3.0);
    float a = edge * mix(0.02, 0.32, along) * uLevel * shimmer;
    gl_FragColor = vec4(vec3(1.0, 0.8, 0.52), a);
  }
`;

// Dust motes drifting up through the beam; made once when the module loads.
const DUST_POSITIONS = (() => {
  const p = new Float32Array(260 * 3);
  for (let i = 0; i < 260; i++) {
    const y = -1.4 + Math.random() * 3.6;
    const r = Math.random() * (0.25 + ((2.2 - y) / 3.6) * 1.1);
    const a = Math.random() * Math.PI * 2;
    p.set([Math.cos(a) * r, y, Math.sin(a) * r * 0.6], i * 3);
  }
  return p;
})();

// Smaller ghosts far back in the dark, only half visible, so the room feels occupied.
const FAR: [number, number, number, number][] = [
  [1.9, 2.3, -2.4, 0.28],
  [3.3, 0.7, -1.6, 0.34],
  [-3.6, 2.6, -2.8, 0.24],
  [3.0, -0.6, -2.2, 0.26],
  [-4.6, 1.0, -1.8, 0.3],
  [-0.9, 3.0, -3.4, 0.2],
];

function FarGhosts({ geo }: { geo: THREE.BufferGeometry }) {
  const meshes = useRef<THREE.Mesh[]>([]);
  useFrame(() => {
    const t = now();
    meshes.current.forEach((m, i) => {
      const [x, y] = FAR[i];
      m.position.x = x + Math.sin(t * 0.22 + i * 2.1) * 0.35;
      m.position.y = y + Math.sin(t * 0.7 + i) * 0.16;
      m.rotation.y = Math.sin(t * 0.3 + i) * 0.5;
    });
  });
  return (
    <>
      {FAR.map(([x, y, z, s], i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) meshes.current[i] = m;
          }}
          geometry={geo}
          position={[x, y, z]}
          scale={s}
        >
          <meshBasicMaterial color="#c9bfff" transparent opacity={0.1} depthWrite={false} fog={false} />
        </mesh>
      ))}
    </>
  );
}

function Scene({ leave }: { leave?: MotionValue<number> }) {
  const ghost = useRef<THREE.Group>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const bulb = useRef<THREE.MeshBasicMaterial>(null);
  const floorGlow = useRef<THREE.MeshBasicMaterial>(null);
  const dust = useRef<THREE.Points>(null);
  const geo = useGhostGeometry();
  const target = useMemo(() => new THREE.Object3D(), []);
  const beam = useRef<THREE.ShaderMaterial>(null);
  const beamUniforms = useMemo(() => ({ uLevel: { value: 0 }, uTime: { value: 0 } }), []);
  const dot = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }, []);

  useFrame((_, delta) => {
    const t = now();
    // As the hero scrolls away the ghost drifts up out of the light and the lamp dims.
    const p = leave?.get() ?? 0;
    const level = lampLevel(t - INTRO) * (1 - p * 0.55);
    CLOTH.uTime.value = t;
    if (spot.current) spot.current.intensity = 70 * level;
    if (rim.current) rim.current.intensity = 9 * level;
    if (fill.current) fill.current.intensity = 1.3 * level;
    if (bulb.current) bulb.current.color.setRGB(0.2 + 3.2 * level, 0.18 + 2.7 * level, 0.15 + 2.1 * level);
    if (floorGlow.current) floorGlow.current.opacity = 0.28 * level;
    if (beam.current) {
      beam.current.uniforms.uLevel.value = level;
      beam.current.uniforms.uTime.value = t;
    }
    if (ghost.current) {
      ghost.current.position.y = -0.02 + Math.sin(t * 1.1) * 0.08 + p * p * 2.6;
      ghost.current.scale.setScalar(1 - p * 0.18);
      ghost.current.rotation.y = Math.sin(t * 0.4) * 0.18;
      ghost.current.rotation.z = Math.sin(t * 0.8) * 0.025;
    }
    if (dust.current) {
      const arr = (dust.current.geometry.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
      // Clamped so a long pause (hero off screen) doesn't make the dust jump on return.
      const d = Math.min(delta, 0.1);
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += d * (0.05 + (i % 7) * 0.006);
        arr[i] += Math.sin(t * 0.5 + i) * d * 0.02;
        if (arr[i + 1] > 2.2) arr[i + 1] = -1.4;
      }
      dust.current.geometry.getAttribute("position").needsUpdate = true;
      (dust.current.material as THREE.PointsMaterial).opacity = 0.55 * level;
    }
  });

  return (
    <>
      <color attach="background" args={["#0e0b1a"]} />
      <fog attach="fog" args={["#0e0b1a", 6, 13]} />
      {/* A faint violet haze behind everything, so the room has depth instead of flat black. */}
      <mesh position={[0, 1, -4]} scale={[16, 11, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={dot} color="#3b2f7a" transparent opacity={0.55} depthWrite={false} fog={false} />
      </mesh>
      <ambientLight intensity={0.1} color="#8b7cf6" />
      <primitive object={target} position={[0, -0.6, 0]} />
      <spotLight
        ref={spot}
        position={[0, 2.6, 0.2]}
        target={target}
        angle={0.5}
        penumbra={0.65}
        decay={1.4}
        distance={9}
        color="#ffd29a"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-radius={6}
      />
      {/* Soft warm fill from the viewer's side, as if the lamp light bounced off the floor. */}
      <directionalLight ref={fill} position={[-1, 1.2, 6]} color="#ffcf94" intensity={0} />
      <pointLight ref={rim} position={[0, 0.9, -1.7]} color="#8b7cf6" distance={4.5} />

      <mesh position={[0, 4.6, 0.2]}>
        <cylinderGeometry args={[0.012, 0.012, 3.8, 8]} />
        <meshStandardMaterial color="#1b1726" roughness={0.8} />
      </mesh>

      <mesh position={[0, 2.72, 0.2]}>
        <cylinderGeometry args={[0.42, 0.5, 0.12, 48]} />
        <meshStandardMaterial color="#1d1828" roughness={0.55} metalness={0.5} />
      </mesh>
      <mesh position={[0, 2.655, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.44, 48]} />
        <meshBasicMaterial ref={bulb} color="#ffe2b8" toneMapped={false} />
      </mesh>

      <mesh position={[0, 0.25, 0.2]}>
        <cylinderGeometry args={[0.44, 1.9, 4.8, 64, 1, true]} />
        <shaderMaterial
          ref={beam}
          vertexShader={beamVertex}
          fragmentShader={beamFragment}
          uniforms={beamUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      <FarGhosts geo={geo} />

      <group ref={ghost}>
        <mesh geometry={geo} castShadow>
          <meshPhysicalMaterial onBeforeCompile={clothShader} color="#f1edff" roughness={0.45} sheen={1} sheenColor="#c9bfff" sheenRoughness={0.45} clearcoat={0.3} clearcoatRoughness={0.4} emissive="#8b7cf6" emissiveIntensity={0.07} />
        </mesh>
        {[-0.27, 0.27].map((x) => (
          <mesh key={x} position={[x, 0.78, 0.77]} rotation={[-0.15, x * 0.9, 0]} scale={[0.1, 0.15, 0.06]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial color="#0a0714" roughness={0.2} />
          </mesh>
        ))}
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <shadowMaterial opacity={0.55} color="#05030c" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.095, 0.2]}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial ref={floorGlow} map={dot} color="#ffc987" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <points ref={dust}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[DUST_POSITIONS, 3]} />
        </bufferGeometry>
        <pointsMaterial map={dot} size={0.035} color="#ffe9c9" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
}

// Wide screens put the lamp and ghost on the right so the headline has the left; phones stack them.
function FitCamera() {
  const size = useThree((s) => s.size);
  const narrow = size.width / size.height < 1;
  return narrow ? (
    <PerspectiveCamera makeDefault fov={42} position={[0, -1, 10.5]} rotation={[-0.03, 0, 0]} />
  ) : (
    <PerspectiveCamera makeDefault fov={32} position={[-2.1, 0.6, 9.2]} rotation={[-0.03, 0, 0]} />
  );
}

export default function GhostScene({ leave }: { leave?: MotionValue<number> }) {
  // Stop rendering once the hero is scrolled out of view; the rest of the page gets the GPU.
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full">
      {/* The composer renders without MSAA, so antialiasing the outer canvas would only cost time. */}
      <Canvas shadows frameloop={visible ? "always" : "never"} dpr={[1, 1.5]} gl={{ antialias: false, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}>
        <FitCamera />
        <Scene leave={leave} />
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={1.1} />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
