"use client";

import { useEffect, useRef } from "react";
import { ghostPath } from "./ghostShape";

interface Drifter {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
  alpha: number;
}
interface Mote {
  x: number;
  y: number;
  r: number;
  warm: boolean;
  phase: number;
}

// Seeded so the scene is the same on every visit and never runs Math.random during render.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const rnd = seeded(7);
const DRIFTERS: Drifter[] = Array.from({ length: 10 }, () => ({
  x: rnd(),
  y: rnd(),
  size: 14 + rnd() * 34,
  speed: 0.006 + rnd() * 0.012,
  phase: rnd() * Math.PI * 2,
  alpha: 0.05 + rnd() * 0.09,
}));
const MOTES: Mote[] = Array.from({ length: 70 }, () => ({
  x: rnd(),
  y: rnd(),
  r: 0.6 + rnd() * 1.4,
  warm: rnd() > 0.55,
  phase: rnd() * Math.PI * 2,
}));

// Each drifting ghost, glow included, is drawn once into a small sprite; frames just stamp it.
const SPRITES = new Map<number, HTMLCanvasElement>();
const PAD = 20;
function sprite(d: Drifter, dpr: number) {
  const key = DRIFTERS.indexOf(d) * 10 + dpr;
  let c = SPRITES.get(key);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = Math.ceil((d.size + PAD * 2) * dpr);
  c.height = Math.ceil((d.size * 1.35 + PAD * 2) * dpr);
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();
  ctx.shadowColor = "rgba(201,191,255,0.6)";
  ctx.shadowBlur = 16; // shadowBlur ignores the transform, so this matches the old device-pixel glow
  ctx.fillStyle = "rgb(201,191,255)";
  ghostPath(ctx, PAD, PAD, d.size, d.size * 1.35, 1);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "rgba(14,11,26,1)";
  for (const ex of [0.34, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(PAD + d.size * ex, PAD + d.size * 0.48, d.size * 0.075, d.size * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  SPRITES.set(key, c);
  return c;
}

function paint(canvas: HTMLCanvasElement, t: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  if (canvas.width !== Math.round(W * dpr)) canvas.width = Math.round(W * dpr);
  if (canvas.height !== Math.round(H * dpr)) canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // Two slow pools of coloured light, like the room has more lamps somewhere off-screen.
  const glows: [number, number, number, string][] = [
    [0.18 + Math.sin(t * 0.05) * 0.08, 0.3 + Math.cos(t * 0.04) * 0.08, 0.55, "139,124,246"],
    [0.82 + Math.cos(t * 0.045) * 0.06, 0.72 + Math.sin(t * 0.05) * 0.06, 0.45, "255,181,71"],
  ];
  glows.forEach(([gx, gy, gr, c], k) => {
    const g = ctx.createRadialGradient(gx * W, gy * H, 0, gx * W, gy * H, gr * Math.max(W, H));
    g.addColorStop(0, `rgba(${c},${k === 0 ? 0.11 : 0.06})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  });

  for (const m of MOTES) {
    const y = (((m.y - t * 0.004 * m.r) % 1) + 1) % 1;
    const x = m.x + Math.sin(t * 0.2 + m.phase) * 0.01;
    const a = 0.25 + 0.25 * Math.sin(t * 0.8 + m.phase);
    ctx.fillStyle = m.warm ? `rgba(255,201,135,${a})` : `rgba(201,191,255,${a})`;
    ctx.beginPath();
    ctx.arc(x * W, y * H, m.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const d of DRIFTERS) {
    const y = (((d.y - t * d.speed) % 1.2) + 1.2) % 1.2 - 0.1;
    const x = d.x * W + Math.sin(t * 0.3 + d.phase) * 24;
    const top = y * H + Math.sin(t * 0.9 + d.phase) * 6;
    ctx.globalAlpha = d.alpha;
    ctx.drawImage(sprite(d, dpr), x - PAD, top - PAD, d.size + PAD * 2, d.size * 1.35 + PAD * 2);
  }
  ctx.globalAlpha = 1;
}

// A faint living room behind the lower sections: drifting ghosts, dust and slow coloured light.
export function Ambient({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let on = false;
    let last = 0;
    // Everything here drifts slowly, so ~30 fps looks the same and costs half.
    const loop = (now = performance.now()) => {
      if (now - last > 30 && canvas.current) {
        paint(canvas.current, now / 1000);
        last = now;
      }
      if (on && !still) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (on) loop();
    });
    io.observe(el);
    return () => {
      on = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="relative">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="sticky top-0 h-[100svh]">
          <canvas ref={canvas} className="h-full w-full" />
        </div>
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
