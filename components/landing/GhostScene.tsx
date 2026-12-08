"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

// The lamp switches on in the first ~1.4 s with a short flicker, then stays steady.
function lampLevel(t: number) {
  if (t < 0.35) return 0;
  if (t < 0.5) return 0.9;
  if (t < 0.62) return 0.15;
  if (t < 0.8) return 1;
  if (t < 0.9) return 0.45;
  return Math.min(1, 0.6 + (t - 0.9) * 0.8);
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
    gl_FragColor = vec4(vec3(0.75, 1.0, 0.88), a);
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

function Scene() {
  const ghost = useRef<THREE.Group>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const rim = useRef<THREE.PointLight>(null);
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

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const level = lampLevel(t);
    if (spot.current) spot.current.intensity = 70 * level;
    if (rim.current) rim.current.intensity = 6 * level;
    if (bulb.current) bulb.current.color.setScalar(0.25 + 0.75 * level);
    if (floorGlow.current) floorGlow.current.opacity = 0.28 * level;
    if (beam.current) {
      beam.current.uniforms.uLevel.value = level;
      beam.current.uniforms.uTime.value = t;
    }
    if (ghost.current) {
      ghost.current.position.y = -0.02 + Math.sin(t * 1.1) * 0.08;
      ghost.current.rotation.y = Math.sin(t * 0.4) * 0.18;
      ghost.current.rotation.z = Math.sin(t * 0.8) * 0.025;
    }
    if (dust.current) {
      const arr = (dust.current.geometry.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += delta * (0.05 + (i % 7) * 0.006);
        arr[i] += Math.sin(t * 0.5 + i) * delta * 0.02;
        if (arr[i + 1] > 2.2) arr[i + 1] = -1.4;
      }
      dust.current.geometry.getAttribute("position").needsUpdate = true;
      (dust.current.material as THREE.PointsMaterial).opacity = 0.55 * level;
    }
  });

  return (
    <>
      <fog attach="fog" args={["#05070a", 5, 11]} />
      <ambientLight intensity={0.08} />
      <primitive object={target} position={[0, -0.6, 0]} />
      <spotLight
        ref={spot}
        position={[0, 2.6, 0.2]}
        target={target}
        angle={0.5}
        penumbra={0.65}
        decay={1.4}
        distance={9}
        color="#d9fff0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-radius={6}
      />
      <pointLight ref={rim} position={[0, 0.8, -1.6]} color="#5ef0b4" distance={4} />

      <mesh position={[0, 2.72, 0.2]}>
        <cylinderGeometry args={[0.42, 0.5, 0.12, 48]} />
        <meshStandardMaterial color="#1a1f24" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 2.655, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.44, 48]} />
        <meshBasicMaterial ref={bulb} color="#ffffff" />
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

      <group ref={ghost}>
        <mesh geometry={geo} castShadow>
          <meshPhysicalMaterial color="#eefcf6" roughness={0.42} sheen={1} sheenColor="#b8ffe0" sheenRoughness={0.5} clearcoat={0.35} clearcoatRoughness={0.4} emissive="#3fd6a0" emissiveIntensity={0.05} />
        </mesh>
        {[-0.27, 0.27].map((x) => (
          <mesh key={x} position={[x, 0.78, 0.77]} rotation={[-0.15, x * 0.9, 0]} scale={[0.1, 0.15, 0.06]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial color="#06090c" roughness={0.2} />
          </mesh>
        ))}
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#070a0d" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.095, 0.2]}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial ref={floorGlow} map={dot} color="#9ff0cf" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <points ref={dust}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[DUST_POSITIONS, 3]} />
        </bufferGeometry>
        <pointsMaterial map={dot} size={0.035} color="#e6fff5" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
}

function FitCamera() {
  const size = useThree((s) => s.size);
  const narrow = size.width / size.height < 1;
  return <PerspectiveCamera makeDefault fov={narrow ? 42 : 32} position={[0, 0.8, narrow ? 9.6 : 8.4]} rotation={[-0.03, 0, 0]} />;
}

export default function GhostScene() {
  return (
    <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}>
      <FitCamera />
      <Scene />
    </Canvas>
  );
}
