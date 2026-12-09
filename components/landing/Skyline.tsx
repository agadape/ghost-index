"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { ghostPath } from "./ghostShape";
import { money } from "./money";
import { PoweredBy } from "@/components/PoweredBy";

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

// Bars and ghosts are drawn flat onto two offscreen layers, then each layer gets its glow in a
// single shadow pass. One blur per layer instead of one per bar keeps scrolling smooth.
const LAYERS = new WeakMap<HTMLCanvasElement, [HTMLCanvasElement, HTMLCanvasElement]>();
function layersFor(canvas: HTMLCanvasElement) {
  let l = LAYERS.get(canvas);
  if (!l) {
    l = [document.createElement("canvas"), document.createElement("canvas")];
    LAYERS.set(canvas, l);
  }
  for (const c of l) {
    if (c.width !== canvas.width) c.width = canvas.width;
    if (c.height !== canvas.height) c.height = canvas.height;
  }
  return l;
}

let FONTS: [string, string] | null = null;
function fonts() {
  if (!FONTS) {
    const display = getComputedStyle(document.documentElement).getPropertyValue("--font-display-face") || "sans-serif";
    FONTS = [display, getComputedStyle(document.body).fontFamily];
  }
  return FONTS;
}

function draw(canvas: HTMLCanvasElement, bars: SkyBar[], p: number, t: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  if (canvas.width !== Math.round(W * dpr)) canvas.width = Math.round(W * dpr);
  if (canvas.height !== Math.round(H * dpr)) canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const [realLayer, ghostLayer] = layersFor(canvas);
  const rctx = realLayer.getContext("2d")!;
  const gctx = ghostLayer.getContext("2d")!;
  for (const c of [rctx, gctx]) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, realLayer.width, realLayer.height);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  let liftSum = 0;
  let liftCount = 0;

  const n = bars.length;
  const max = Math.max(...bars.map((b) => b.volume));
  const base = H * 0.9;
  const chartH = H * 0.42;
  const gap = W / n > 8 ? 3 : 1;
  const w = W / n - gap;

  const named = ease((p - 0.68) / 0.1);
  ctx.fillStyle = rgba([169, 163, 191], 0.18);
  ctx.fillRect(0, base + 1, W, 1);
  // A warm glow along the floor once only real volume is left on it.
  if (named > 0) {
    const g = ctx.createLinearGradient(0, base, 0, base + H * 0.07);
    g.addColorStop(0, rgba(REAL, 0.07 * named));
    g.addColorStop(1, rgba(REAL, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, base + 2, W, H * 0.07);
  }

  bars.forEach((b, i) => {
    const x = i * (w + gap) + gap / 2;
    const grow = ease((p - 0.02 - (i / n) * 0.14) / 0.1);
    const lift = ease((p - 0.3 - (i / n) * 0.16) / 0.18);
    const fall = ease((p - 0.66) / 0.2);
    const full = (b.volume / max) * chartH * grow;
    const real = full * (1 - b.share);
    const ghost = full - real;

    // After the ghosts leave, the outline of what each pool claimed stays behind.
    if (named > 0 && full > 2) {
      ctx.strokeStyle = rgba(GHOST, 0.22 * named);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.strokeRect(x + 0.5, base - full + 0.5, w - 1, full - real);
      ctx.setLineDash([]);
    }
    if (real > 0.3) {
      rctx.fillStyle = rgba(mix(CREAM, REAL, lift), 0.95);
      rctx.fillRect(x, base - real, w, real);
    }
    if (ghost < 0.3) return;
    liftSum += lift;
    liftCount++;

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

    gctx.save();
    gctx.translate(sway, 0);
    gctx.fillStyle = rgba(c, alpha);
    ghostPath(gctx, gx, top, gw, gh, lift);
    gctx.fill();
    if (lift > 0.6 && gw >= 10) {
      gctx.fillStyle = rgba([14, 11, 26], ((lift - 0.6) / 0.4) * alpha);
      const ey = top + gw * 0.48;
      const er = Math.max(1.2, gw * 0.085);
      for (const ex of [0.34, 0.66]) {
        gctx.beginPath();
        gctx.ellipse(gx + gw * ex, ey, er, er * 1.45, 0, 0, Math.PI * 2);
        gctx.fill();
      }
    }
    gctx.restore();
  });

  // Composite the two layers, each with its glow, in device pixels like the per-bar shadows were.
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (named > 0) {
    ctx.shadowColor = rgba(REAL, 0.7);
    ctx.shadowBlur = 24 * named;
  }
  ctx.drawImage(realLayer, 0, 0);
  const lift = liftCount ? liftSum / liftCount : 0;
  if (liftCount) {
    ctx.shadowColor = rgba(GHOST, 0.8);
    ctx.shadowBlur = 20 * lift;
    ctx.drawImage(ghostLayer, 0, 0);
  }
  ctx.restore();

  // Name the pools that still have real volume standing, biggest first, each with a leader line.
  if (named > 0) {
    const [display, body] = fonts();
    const big = W < 640 ? 18 : 26;
    const small = W < 640 ? 11 : 14;
    const standing = bars
      .map((b, i) => ({ b, i, realUsd: b.volume * (1 - b.share) }))
      .filter((r) => r.b.name && (r.b.volume / max) * chartH * (1 - r.b.share) > 3)
      .sort((a, b) => b.realUsd - a.realUsd)
      .slice(0, W < 640 ? 3 : 5);
    ctx.textAlign = "center";
    standing.forEach(({ b, i, realUsd }, k) => {
      const full = (b.volume / max) * chartH;
      const real = full * (1 - b.share);
      const bx = i * (w + gap) + gap / 2 + w / 2;
      const label = `${b.name} · ${Math.round((1 - b.share) * 100)}% real`;
      ctx.font = `500 ${small}px ${body}`;
      const labelW = ctx.measureText(label).width;
      ctx.font = `500 ${big}px ${display}`;
      const half = Math.max(ctx.measureText(money(realUsd)).width, labelW) / 2 + 6;
      const cx = Math.min(W - half, Math.max(half, bx));
      const ly = base - full - 30 - (k % 2) * (big + small + 14);
      const a = named * (1 - k * 0.08);
      ctx.strokeStyle = rgba(REAL, 0.45 * a);
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(bx, base - real - 4);
      ctx.lineTo(bx, ly + 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = rgba(REAL, a);
      ctx.fillText(money(realUsd), cx, ly - small - 6);
      ctx.font = `500 ${small}px ${body}`;
      ctx.fillStyle = rgba([244, 239, 230], 0.85 * a);
      ctx.fillText(label, cx, ly);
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

  // The loop below already redraws every frame; scroll only draws when it isn't running.
  const looping = useRef(false);
  useMotionValueEvent(p, "change", (v) => {
    if (!looping.current && canvas.current) draw(canvas.current, bars, v, performance.now() / 1000);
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
      looping.current = on;
      cancelAnimationFrame(raf);
      if (e.isIntersecting) loop();
    });
    io.observe(el);
    return () => {
      on = false;
      looping.current = false;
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
          <motion.p style={{ color: numberColor, opacity: numberOpacity }} className="font-display font-medium tracking-[-0.05em] text-[4.5rem] leading-none tabular-nums sm:text-[8rem]">
            {shownText}
          </motion.p>
          <PoweredBy className="pointer-events-auto mt-2" />
          <div className="relative mt-6 h-40 max-w-2xl">
            <Caption p={p} range={[0.02, 0.08, 0.22, 0.28]}>
              <p className="font-display font-medium tracking-[-0.04em] text-3xl leading-tight text-cream sm:text-5xl">Every bar is a pool.</p>
              <p className="mt-3 text-base text-mist sm:text-lg">Its height is the volume it reported today.</p>
            </Caption>
            <Caption p={p} range={[0.3, 0.36, 0.56, 0.62]}>
              <p className="font-display font-medium tracking-[-0.04em] text-3xl leading-tight text-cream sm:text-5xl">
                Now take out the trades that <span className="font-serif font-normal italic tracking-normal text-[1.08em] text-ghost">went in a circle.</span>
              </p>
              <p className="mt-3 text-base text-mist sm:text-lg">A wallet buys, sells it back, and ends where it started.</p>
            </Caption>
            <Caption p={p} range={[0.64, 0.7, 0.995, 1]}>
              <p className="font-display font-medium tracking-[-0.04em] text-3xl leading-tight text-cream sm:text-5xl">
                What stays on the ground <span className="font-serif font-normal italic tracking-normal text-[1.08em] text-real">is real.</span>
              </p>
              <p className="mt-3 text-base text-mist sm:text-lg">{money(real)} out of {money(total)}.</p>
            </Caption>
          </div>
        </div>
      </div>
    </section>
  );
}
