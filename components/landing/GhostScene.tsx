"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, useGLTF } from "@react-three/drei";
import * as THREE from "three";

// A ghost made of points. Most points are faint (circular volume); a few are solid (organic volume),
// in the same proportion as today's index.
function ghostPoints(count: number) {
  const pts: number[] = [];
  while (pts.length < count * 3) {
    const theta = Math.random() * Math.PI * 2;
    const y = -1.15 + Math.random() * 2.35;
    let r: number;
    if (y > 0.2) {
      const dy = y - 0.2;
      if (dy > 1) continue;
      r = Math.sqrt(1 - dy * dy);
    } else {
      r = 1 + (0.2 - y) * 0.08;
    }
    const surface = Math.random() < 0.78;
    const rr = surface ? r : r * Math.cbrt(Math.random());
    let yy = y;
    if (y < -0.85) yy = -0.85 + Math.sin(theta * 6) * 0.18 - Math.random() * 0.15;
    // Leave two holes for the eyes on the front face.
    const x = rr * Math.cos(theta);
    const z = rr * Math.sin(theta);
    const inEye = z > 0.55 && Math.abs(yy - 0.45) < 0.2 && (Math.abs(x - 0.32) < 0.13 || Math.abs(x + 0.32) < 0.13);
    if (inEye && surface) continue;
    pts.push(x, yy, z);
  }
  return new Float32Array(pts);
}

// A soft round sprite so points render as glowing dots instead of squares.
function useDotTexture() {
  return useMemo(() => {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,255,255,0.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }, []);
}

function ProceduralGhost({ organicShare }: { organicShare: number }) {
  const group = useRef<THREE.Group>(null);
  const faint = useRef<THREE.Points>(null);
  const dot = useDotTexture();
  const { faintPositions, solidPositions } = useMemo(() => {
    const all = ghostPoints(5200);
    const n = all.length / 3;
    const solidCount = Math.max(12, Math.round(n * organicShare));
    return { faintPositions: all.slice(0, (n - solidCount) * 3), solidPositions: all.slice((n - solidCount) * 3) };
  }, [organicShare]);
  const base = useMemo(() => faintPositions.slice(), [faintPositions]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = -0.12 + Math.sin(t * 0.9) * 0.1;
      group.current.rotation.y = Math.sin(t * 0.35) * 0.35 + state.pointer.x * 0.4;
      group.current.rotation.x = -state.pointer.y * 0.08;
    }
    const attr = faint.current?.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (attr) {
      const arr = attr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const w = Math.sin(t * 1.6 + i * 0.013) * 0.025;
        arr[i] = base[i] + w;
        arr[i + 1] = base[i + 1] + Math.cos(t * 1.3 + i * 0.017) * 0.02;
        arr[i + 2] = base[i + 2] + w;
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      <points ref={faint}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[faintPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial map={dot} size={0.035} color="#dffcf0" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[solidPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial map={dot} size={0.09} color="#5ef0b4" transparent opacity={1} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <mesh position={[0.32, 0.45, 0.93]} scale={[0.11, 0.17, 0.04]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial color="#05070a" />
      </mesh>
      <mesh position={[-0.32, 0.45, 0.93]} scale={[0.11, 0.17, 0.04]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial color="#05070a" />
      </mesh>
    </group>
  );
}

// Optional: a GLB avatar (for example from Meshy) rendered with a spectral material.
function GlbGhost({ url }: { url: string }) {
  const group = useRef<THREE.Group>(null);
  const { scene } = useGLTF(url);
  const model = useMemo(() => {
    const s = scene.clone(true);
    s.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        (o as THREE.Mesh).material = new THREE.MeshStandardMaterial({ color: "#e8fff6", emissive: "#3fe0a6", emissiveIntensity: 0.25, transparent: true, opacity: 0.85, roughness: 0.4 });
      }
    });
    const box = new THREE.Box3().setFromObject(s);
    const size = box.getSize(new THREE.Vector3()).length();
    s.scale.setScalar(2.6 / size);
    s.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(2.6 / size));
    return s;
  }, [scene]);
  useFrame((state) => {
    if (!group.current) return;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.12;
    group.current.rotation.y = state.pointer.x * 0.5;
  });
  return (
    <group ref={group}>
      <primitive object={model} />
    </group>
  );
}

// Pull the camera back on narrow screens so the whole ghost fits.
function FitCamera() {
  const size = useThree((s) => s.size);
  const z = size.width / size.height < 1 ? 5.6 : 4.8;
  return <PerspectiveCamera makeDefault fov={40} position={[0, 0.15, z]} />;
}

export default function GhostScene({ organicShare, glbUrl }: { organicShare: number; glbUrl?: string }) {
  return (
    <Canvas camera={{ position: [0, 0.15, 4.2], fov: 40 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <FitCamera />
      <ambientLight intensity={0.6} />
      <spotLight position={[0, 6, 2]} angle={0.35} penumbra={0.8} intensity={60} color="#c8ffe9" />
      {glbUrl ? <GlbGhost url={glbUrl} /> : <ProceduralGhost organicShare={organicShare} />}
    </Canvas>
  );
}
