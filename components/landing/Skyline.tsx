"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { money } from "./money";

export interface SkyBar {
  name?: string;
  volume: number;
  share: number;
}

const CREAM = [233, 227, 214];
const GHOST = [201, 191, 255];
const REAL = [255, 181, 71];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const mix = (a: number[], b: number[], k: number) => a.map((x, i) => Math.round(x + (b[i] - x) * k));
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
// Stable per-bar randomness so every visit looks the same.
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

// A column that becomes a ghost: the top rounds into a head and the bottom edge turns scalloped.
function ghostPath(ctx: CanvasRenderingContext2D, x: number, top: number, w: number, h: number, k: number) {
  const r = Math.min(w / 2, h / 2) * k;
  const bottom = top + h;
  ctx.beginPath();
  ctx.moveTo(x, bottom);
  ctx.lineTo(x, top + r);
  if (r > 0.5) ctx.arc(x + w / 2, top + r, w / 2, Math.PI, 0);
  else ctx.lineTo(x + w, top);
  ctx.lineTo(x + w, bottom);
  const waves = 3;
  const amp = Math.min(h * 0.18, w * 0.28) * k;
  for (let j = waves; j > 0; j--) {
    const x0 = x + (w * j) / waves;
    const x1 = x + (w * (j - 1)) / waves;
    ctx.quadraticCurveTo((x0 + x1) / 2, bottom - amp * 2, x1, bottom);
  }
  ctx.closePath();
}

function draw(canvas: HTMLCanvasElement, bars: SkyBar[], p: number, t: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  if (canvas.width !== Math.round(W * dpr)) canvas.width = Math.round(W * dpr);
  if (canvas.height !== Math.round(H * dpr)) canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const n = bars.length;
  const max = Math.max(...bars.map((b) => b.volume));
  const base = H * 0.9;
  const chartH = H * 0.42;
  const gap = W / n > 8 ? 3 : 1;
  const w = W / n - gap;

  ctx.fillStyle = rgba([169, 163, 191], 0.18);
  ctx.fillRect(0, base + 1, W, 1);

  bars.forEach((b, i) => {
    const x = i * (w + gap) + gap / 2;
    const grow = ease((p - 0.02 - (i / n) * 0.14) / 0.1);
    const lift = ease((p - 0.3 - (i / n) * 0.16) / 0.18);
    const fall = ease((p - 0.66) / 0.2);
    const full = (b.volume / max) * chartH * grow;
    const real = full * (1 - b.share);
    const ghost = full - real;

    if (real > 0.3) {
      ctx.fillStyle = rgba(mix(CREAM, REAL, lift), 0.95);
      ctx.fillRect(x, base - real, w, real);
    }
    if (ghost < 0.3) return;

    // While lifting, the column condenses into a small ghost: wider, shorter, with a round head.
    const gw = w + (Math.max(w * 1.6, 16) - w) * lift;
    const gx = x + w / 2 - gw / 2;
    const gh = ghost + (gw * 1.4 - ghost) * lift;
    const dist = H * (0.16 + rand(i) * 0.3);
    const sway = Math.sin(t * 0.9 + i * 1.7) * 6 * lift;
    const bob = Math.sin(t * 1.3 + i) * 5 * lift;
    const top = base - real - ghost + (ghost - gh) * lift - dist * lift + bob - fall * H * 0.3;
    const alpha = (1 - lift * 0.35) * (1 - fall * 0.8);
    const c = mix(CREAM, GHOST, lift);

    ctx.save();
    ctx.translate(sway, 0);
    ctx.shadowColor = rgba(GHOST, 0.8);
    ctx.shadowBlur = 20 * lift;
    ctx.fillStyle = rgba(c, alpha);
    ghostPath(ctx, gx, top, gw, gh, lift);
    ctx.fill();
    ctx.shadowBlur = 0;
    if (lift > 0.6 && gw >= 10) {
      ctx.fillStyle = rgba([14, 11, 26], ((lift - 0.6) / 0.4) * alpha);
      const ey = top + gw * 0.48;
      const er = Math.max(1.2, gw * 0.085);
      for (const ex of [0.34, 0.66]) {
        ctx.beginPath();
        ctx.ellipse(gx + gw * ex, ey, er, er * 1.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  });

  // Once the ghosts have gone, name the pools that still have real volume standing.
  const named = ease((p - 0.7) / 0.08);
  if (named > 0) {
    ctx.font = `500 12px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = "center";
    bars.forEach((b, i) => {
      const real = (b.volume / max) * chartH * (1 - b.share);
      if (real < 10 || !b.name) return;
      const half = Math.max(ctx.measureText(b.name).width, ctx.measureText("100% real").width) / 2 + 2;
      const cx = Math.min(W - half, Math.max(half, i * (w + gap) + gap / 2 + w / 2));
      ctx.fillStyle = rgba(REAL, 0.95 * named);
      ctx.fillText(`${Math.round((1 - b.share) * 100)}% real`, cx, base - real - 24);
      ctx.fillStyle = rgba([169, 163, 191], 0.9 * named);
      ctx.fillText(b.name, cx, base - real - 9);
    });
  }
}

function Caption({ p, range, children }: { p: MotionValue<number>; range: [number, number, number, number]; children: React.ReactNode }) {
  const opacity = useTransform(p, range, [0, 1, 1, 0]);
  const y = useTransform(p, [range[0], range[1]], [24, 0]);
  const filter = useTransform(p, [range[0], range[1], range[2], range[3]], ["blur(8px)", "blur(0px)", "blur(0px)", "blur(8px)"]);
  return (
    <motion.div style={{ opacity, y, filter }} className="absolute inset-x-0 top-0">
      {children}
    </motion.div>
  );
}

// The how-it-works, told with today's data: every pool rises as a bar, then its circular volume floats away.
export function Skyline({ bars, total, real }: { bars: SkyBar[]; total: number; real: number }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress: p } = useScroll({ target: section, offset: ["start start", "end end"] });
  const shown = useTransform(p, [0.3, 0.58], [total, real]);
  const shownText = useTransform(shown, (v) => money(v));
  const numberColor = useTransform(p, [0.3, 0.6], ["#f4efe6", "#ffb547"]);
  const numberOpacity = useTransform(p, [0, 0.05, 0.9, 1], [0, 1, 1, 0.6]);

  useMotionValueEvent(p, "change", (v) => {
    if (canvas.current) draw(canvas.current, bars, v, performance.now() / 1000);
  });

  // Keep the floating ghosts gently moving while the section is on screen.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let raf = 0;
    let on = false;
    const loop = () => {
      if (canvas.current) draw(canvas.current, bars, p.get(), performance.now() / 1000);
      if (on) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      cancelAnimationFrame(raf);
      if (e.isIntersecting) loop();
    });
    io.observe(el);
    return () => {
      on = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [bars, p]);

  return (
    <section ref={section} className="relative h-[460vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas
          ref={canvas}
          className="absolute inset-x-4 bottom-0 top-0 h-full w-[calc(100%-2rem)] sm:inset-x-10 sm:w-[calc(100%-5rem)]"
          role="img"
          aria-label={`${bars.length} pools as bars. After removing circular trades, ${money(total)} of volume shrinks to ${money(real)}.`}
        />
        <div className="pointer-events-none absolute -left-40 -top-40 h-[70svh] w-[70vw] bg-[radial-gradient(closest-side,rgba(14,11,26,0.85),transparent)]" />
        <div className="relative mx-auto max-w-7xl px-6 pt-[12svh] sm:px-10">
          <motion.p style={{ color: numberColor, opacity: numberOpacity }} className="font-serif text-[4.5rem] leading-none tracking-tight tabular-nums sm:text-[8rem]">
            {shownText}
          </motion.p>
          <div className="relative mt-6 h-40 max-w-xl">
            <Caption p={p} range={[0.02, 0.08, 0.22, 0.28]}>
              <p className="font-serif text-3xl leading-tight text-cream sm:text-5xl">Every bar is a pool.</p>
              <p className="mt-3 text-base text-mist sm:text-lg">Its height is the volume it reported today.</p>
            </Caption>
            <Caption p={p} range={[0.3, 0.36, 0.56, 0.62]}>
              <p className="font-serif text-3xl leading-tight text-cream sm:text-5xl">
                Now take out the trades that <span className="italic text-ghost">went in a circle.</span>
              </p>
              <p className="mt-3 text-base text-mist sm:text-lg">A wallet buys, sells it back, and ends where it started.</p>
            </Caption>
            <Caption p={p} range={[0.64, 0.7, 0.995, 1]}>
              <p className="font-serif text-3xl leading-tight text-cream sm:text-5xl">
                What stays on the ground <span className="italic text-real">is real.</span>
              </p>
              <p className="mt-3 text-base text-mist sm:text-lg">{money(real)} out of {money(total)}.</p>
            </Caption>
          </div>
        </div>
      </div>
    </section>
  );
}
